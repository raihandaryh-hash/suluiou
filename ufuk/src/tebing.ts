// Tebing cadas: dinding tegak di kanan, jurang di kiri, ufuk di depan. Parit maju ke arah ufuk setiap kali dipahat.
import * as T from "three";
import { KECIL, U, UMUM } from "./alam";
import { tanamPohon } from "./lembah";
const fr = (x: number) => x - Math.floor(x), h3 = (a: number, b: number) => fr(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
const vn = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); x -= i; y -= j; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); return (h3(i, j) * (1 - x) + h3(i + 1, j) * x) * (1 - y) + (h3(i, j + 1) * (1 - x) + h3(i + 1, j + 1) * x) * y; };
export const PANJANG_T = 330, LEBAR_T = 2.7;
/** Muka dinding pada ketinggian parit: delapan bukit yang menonjol. */
export const muka = (z: number) => { const s = -z; return 3.2 - 4.4 * Math.max(0, Math.sin((s - 46) / 36 * Math.PI * 2 * .5) ** 2 * (s > 46 ? 1 : 0)) + 1.0 * Math.sin(s * .11) - s * .028; };
export const PAHAT = { ujung: { value: 0 }, air: { value: -99 }, curug: { value: 1 } };
export function tebing(rumput: T.Texture, pohon: T.Texture, batu: T.Texture) {
  const g = new T.Group(), D = KECIL ? 1.7 : 1.15, nz = Math.ceil((PANJANG_T + 40) / D), Y: Array<[number, number]> = []; // [y, dalam]
  for (let y = 62; y > 2.7; y -= D * (y > 26 ? 2 : 1.05)) Y.push([y, 0]); Y.push([2.72, 0], [2.60, 1], [1.7, 1.12], [.8, 1.12], [.02, 1], [0, 0]); for (let y = -1; y > -96; y -= D * (y < -24 ? 2.4 : 1.05)) Y.push([y, 0]);
  const p: number[] = [], c: number[] = [], ix: number[] = [], ny = Y.length;
  for (let j = 0; j <= nz; j++) { const z = 34 - j * D; for (let i = 0; i < ny; i++) { const [y, dl] = Y[i], dk = Math.min(1, Math.abs(y - 1.3) / 5); let x = muka(z) + (y > 0 ? y * .10 : y * .13) * dk; x += ((vn(z * .10 + 5, y * .10) - .5) * 8.5 + (vn(z * .24, y * .15 + 9) - .5) * 3.6 + (vn(z * .62, y * .30) - .5) * .8) * dk + (vn(z * 1.3, y * 1.6 + 3) - .5) * .35; if (y < 0) x -= Math.min(1.1, -y * .5) * (1 - dk) ; p.push(x, y + (dl || y === 2.72 ? 0 : (vn(z * .7, y) - .5) * .6 * dk), z + (vn(y * .6 + 2, z * .6) - .5) * .5 * dk); c.push(dl); } }
  for (let j = 0; j < nz; j++) for (let i = 0; i < ny - 1; i++) { const a = j * ny + i, b = a + ny; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const m = new T.BufferGeometry(); m.setAttribute("position", new T.Float32BufferAttribute(p, 3)); m.setAttribute("ceruk", new T.Float32BufferAttribute(c, 1)); m.setIndex(ix); m.computeVertexNormals();
  const o = new T.Mesh(m, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, ...PAHAT, rumput: { value: rumput }, batu: { value: batu } }, vertexShader: `attribute float ceruk;uniform float ujung;varying vec3 w,v,nh;varying float ck,d,dl;
void main(){vec3 q=position;float t=smoothstep(ujung+.6,ujung-.9,-q.z)*smoothstep(-7.,-5.5,-q.z);ck=ceruk*t;dl=t;q.x+=ceruk*t*${LEBAR_T.toFixed(2)};w=q;nh=normal;vec4 e=modelViewMatrix*vec4(q,1.);v=e.xyz;d=-e.z;gl_Position=projectionMatrix*e;}`,
    fragmentShader: `varying vec3 w,v,nh;varying float ck,d,dl;uniform sampler2D rumput,batu;uniform float ujung,air;${UMUM}
void main(){vec3 N=normalize(cross(dFdx(w),dFdy(w)));if(dot(N,cameraPosition-w)<0.)N=-N;
 vec3 M=normalize(nh);if(dot(M,cameraPosition-w)<0.)M=-M;float n1=vn(w.zy*vec2(.13,.09)),n2=vn(w.zy*vec2(2.2,.7)),n3=vn(vec2(w.z*5.,w.y*1.3));
 vec3 bl=pow(abs(M),vec3(4.));bl/=bl.x+bl.y+bl.z;vec3 c=texture2D(batu,vec2(w.z,w.y)/13.).rgb*bl.x+texture2D(batu,vec2(w.z,w.x)/13.).rgb*bl.y+texture2D(batu,vec2(w.x,w.y)/13.).rgb*bl.z;
 vec3 bs=texture2D(batu,vec2(w.z,w.y)/47.+.37).rgb;c=mix(c,c*bs*1.62,.72);c*=mix(vec3(.86,.88,.94),vec3(1.20,1.10,.96),n1);
 float lum=smoothstep(.46,.78,M.y+(n2-.5)*.25)*(1.-step(.2,ck))+smoothstep(.60,.80,vn(w.zy*vec2(.12,.08)+4.)+(n2-.5)*.22)*.8*smoothstep(3.6,8.,abs(w.y-1.3));vec3 rm=texture2D(rumput,w.zy*.15).rgb*(.58+.40*n2)*vec3(1.06,.96,.90);c=mix(c,rm,clamp(lum,0.,.82));
 // bekas pahat baru: batu terang, goresan
 float baru=step(.004,ck);float gr=smoothstep(.35,.65,vn(vec2(w.z*4.+w.y*3.,w.y*4.-w.z*2.)));vec3 tb=texture2D(batu,vec2(w.z,w.y*1.3)/5.).rgb*vec3(1.30,1.24,1.12)+vec3(.05,.045,.03);tb=mix(tb,vec3(.96,.91,.81),gr*.18);c=mix(c,tb,baru);
 float lantai=baru*smoothstep(.35,.7,N.y);float dlm=(w.x)*1.;float pr=0.;if(lantai>.5){c=texture2D(batu,vec2(w.z,w.x)/4.).rgb*vec3(1.18,1.10,.98);}
 float s=dot(normalize(mix(M,N,.25)),normalize(vec3(-.74,.52,.42)));c*=.66+.56*smoothstep(-.1,.85,s);c*=mix(1.,.72,baru*(1.-lantai)*smoothstep(.2,1.,ck));
 float uj=smoothstep(1.6,.0,abs(-w.z-ujung))*step(-.5,w.y)*step(w.y,3.);c+=vec3(.10,.09,.06)*uj;
 c*=mix(vec3(1.),vec3(.78,.92,.82),fajar);vec3 e=kabuti(warnai(c,w,max(0.,dot(M,normalize(vec3(-.8,.3,-.5))))*.55),w,d*.62);float bw=smoothstep(-14.,-78.,w.y);e=mix(e,mix(mix(vec3(.74,.85,.90),vec3(.84,.66,.62),fajar),vec3(.10,.16,.34),malam),bw*.80);gl_FragColor=vec4(e,1.);}` })); o.frustumCulled = false; g.add(o);
  // air di parit
  const pa: number[] = [], ua: number[] = [], ia: number[] = []; let n = 0; for (let z = 6; z > -PANJANG_T; z -= 1) { const x = muka(z); pa.push(x + 1.35, .16, z, x + LEBAR_T - .05, .16, z); ua.push(0, z, 1, z); if (n) ia.push(n - 2, n - 1, n, n, n - 1, n + 1); n += 2; }
  const ma = new T.BufferGeometry(); ma.setAttribute("position", new T.Float32BufferAttribute(pa, 3)); ma.setAttribute("uv", new T.Float32BufferAttribute(ua, 2)); ma.setIndex(ia);
  const ar = new T.Mesh(ma, new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { ...U, ...PAHAT }, vertexShader: "varying vec3 w;varying vec2 u;varying float d;void main(){w=position;u=uv;vec4 e=modelViewMatrix*vec4(position,1.);d=-e.z;gl_Position=projectionMatrix*e;}", fragmentShader: `varying vec3 w;varying vec2 u;varying float d;uniform float ujung,air;${UMUM}
void main(){float s=-w.z;if(s>min(ujung-.8,air+(vn(w.xz*3.)-.5)*2.))discard;float a=vn(vec2(u.x*5.,w.z*1.1+waktu*5.)),b=vn(vec2(u.x*13.,w.z*2.+waktu*7.5));vec3 c=mix(vec3(.26,.52,.68),vec3(.72,.88,.96),a*.7+.15);c+=smoothstep(.60,.82,a*.55+b*.55)*.5+smoothstep(4.,0.,air-s)*.45;gl_FragColor=vec4(kabuti(warnai(c,w,.4),w,d*.62),.95);}` })); ar.frustumCulled = false; g.add(ar);
  // curug di awal
  const cg = new T.PlaneGeometry(5.4, 92, 1, 40); const pc = cg.attributes.position as T.BufferAttribute; for (let i = 0; i < pc.count; i++) { const y = pc.getY(i) + 14 - 46 + 30, u = pc.getX(i), z = 1.6 + u; pc.setXYZ(i, muka(z) + (y > 0 ? y * .10 : y * .13) * Math.min(1, Math.abs(y - 1.3) / 5) - 1.5 - Math.abs(y) * .012, y, z); }
  const cu = new T.Mesh(cg, new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, uniforms: { ...U, ...PAHAT }, vertexShader: "varying vec3 w;varying vec2 u;varying float d;void main(){w=position;u=uv;vec4 e=modelViewMatrix*vec4(position,1.);d=-e.z;gl_Position=projectionMatrix*e;}", fragmentShader: `varying vec3 w;varying vec2 u;varying float d;${UMUM}
void main(){float x=u.x-.5+(vn(vec2(w.y*.18,2.))-.5)*.22;float lb=.17+.10*vn(vec2(w.y*.3,7.));float k=smoothstep(lb,lb*.45,abs(x+(vn(vec2(x*14.,w.y*.5+waktu*3.))-.5)*.10));float a=vn(vec2(x*34.,w.y*.34+waktu*4.4)),b=vn(vec2(x*80.,w.y*.8+waktu*7.));vec3 c=mix(vec3(.62,.80,.92),vec3(1.),smoothstep(.25,.75,a*.65+b*.45));gl_FragColor=vec4(kabuti(warnai(c,w,.5),w,d*.62),k*(.55+.45*a)*smoothstep(-40.,-20.,w.y));}` })); cu.renderOrder = 3; cu.frustumCulled = false; g.add(cu);
  // rimbun di tebing dan di dasar jurang
  const Q: Parameters<typeof tanamPohon>[1] = [], r = (() => { let s = 5; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
  for (let i = 0; i < (KECIL ? 110 : 170); i++) { const z = 20 - r() * 340, y = 15 + r() * 40; Q.push({ x: muka(z) + y * .10 + 1.5 + r() * 5, y: y - 5, z, s: 7 + r() * 8, sel: r() < .72 ? 3 : 1, b: r() < .5, rona: .8 + r() * .28 }); }
  for (let i = 0; i < (KECIL ? 220 : 380); i++) { const z = 10 - r() * 420, x = muka(z) - 6 - r() ** 1.3 * 130; Q.push({ x, y: -62 - r() * 10 - Math.max(0, -x - 20) * .10, z, s: 14 + r() * 11, sel: r() < .8 ? 3 : 1, b: r() < .5, rona: .78 + r() * .3 }); }
  Q.sort((a, b) => a.z - b.z); g.add(tanamPohon(pohon, Q, .62)); return g;
}
/** Serpihan batu yang terlempar tiap ketukan. */
export function serpih() {
  const n = 46, g = new T.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([-.4 - h3(i, 1) * 2.4, .6 + h3(i, 2) * 3.4, (h3(i, 3) - .35) * 3.0], i * 3); s[i] = h3(i, 4); } g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("sd", new T.BufferAttribute(s, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, t: { value: 9 }, px: { value: 700 } }, vertexShader: `attribute float sd;uniform float t,px;varying float a,k;void main(){float q=t*(1.+sd*.4);vec3 v=position*q*2.;v.y-=q*q*6.4;k=step(.62,sd);if(k>.5){v=position*vec3(.5,.35,.5)*(1.-exp(-q*3.));}a=k>.5?max(0.,.34-q*.40):step(q,1.3);vec4 e=modelViewMatrix*vec4(v,1.);gl_PointSize=px*(k>.5?.5+q*.9:.045+.07*sd)/-e.z;gl_Position=projectionMatrix*e;}`, fragmentShader: "varying float a,k;void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;if(k>.5){gl_FragColor=vec4(vec3(.93,.88,.79),smoothstep(1.,.0,r)*a);}else{if(abs(p.x)+abs(p.y)*.8>.42||a<.5)discard;gl_FragColor=vec4(mix(vec3(.45,.39,.34),vec3(.93,.88,.78),step(p.y,-p.x*.4)),1.);}}" });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 4; return o;
}

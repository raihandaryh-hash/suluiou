// Alam: pelat ufuk, padang, bunga, tokoh. Semua warna dilukis di ruang sRGB, jadi tidak ada konversi warna di sini.
import * as T from "three";
export const KECIL = Math.min(innerWidth, innerHeight) < 620 || (navigator.hardwareConcurrency || 4) <= 4 && matchMedia("(pointer:coarse)").matches;
const A = "a/", muat = new T.TextureLoader();
export const tekstur = (f: string, ulang = false, mip = true) => new Promise<T.Texture>((ok, gagal) => muat.load(A + f, (t) => { t.colorSpace = T.NoColorSpace; if (ulang) t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = KECIL ? 2 : 8; t.flipY = true; ok(t); }, undefined, () => gagal(new Error(f))));
const fr = (x: number) => x - Math.floor(x), h2 = (a: number, b: number) => fr(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
const vn = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); x -= i; y -= j; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); return (h2(i, j) * (1 - x) + h2(i + 1, j) * x) * (1 - y) + (h2(i, j + 1) * (1 - x) + h2(i + 1, j + 1) * x) * y; };
const ss = (a: number, b: number, x: number) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const TEBING = -176;
export const jalanX = (z: number) => (11 * Math.sin(z * .029 + .3) + 5 * Math.sin(z * .067)) * ss(-3, -46, z) + 1.5 * Math.sin(z * .16) * ss(24, 8, z) * ss(-30, 0, z) + .6;
export function tinggi(x: number, z: number) {
  const j = Math.abs(x - jalanX(z)), kiri = ss(-18, -62, x), kanan = ss(22, 70, x);
  let y = -Math.max(0, -z - 6) * .092 - ss(-6, -40, z) * .6 + (vn(x * .035 + 9, z * .035) - .5) * 4.2 * ss(3, 22, j) + (vn(x * .12, z * .12) - .5) * .7 * ss(1, 8, j);
  y += kiri * 7.5 + kanan * 4.6 + ss(-150, TEBING, z) * 3.2 * (1 - ss(10, 44, Math.abs(x - 4)) * .55); // punuk di ujung tebing
  y -= ss(TEBING - 4, TEBING - 16, z) * 42 + ss(26, 60, z) * 3; return y - ss(1.7, .2, j) * .10;
}
export const U = { waktu: { value: 0 }, fajar: { value: 0 }, gel: { value: -1 }, pusat: { value: new T.Vector3(4, 0, -168) }, lampu: { value: Array.from({ length: 5 }, () => new T.Vector4(0, -999, 0, 0)) }, kabut: { value: new T.Vector2(70, 420) }, malam: { value: 0 }, kering: { value: 0 }, banjir: { value: -99 }, tumbuh: { value: -99 }, masak: { value: 0 } };
export const UMUM = /* glsl */`
uniform float waktu,fajar,gel,malam,kering,banjir,tumbuh,masak;uniform vec3 pusat;uniform vec4 lampu[5];
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float pagi(vec3 w){float d=distance(w.xz,pusat.xz);return fajar*smoothstep(gel-26.,gel,d);}
vec3 warnai(vec3 c,vec3 w,float tgh){float f=pagi(w);float aw=smoothstep(.42,.72,vn(w.xz*.021+vec2(waktu*.018,waktu*.006)));c*=mix(1.05,.80,aw*(1.-f));
 vec3 g=c*vec3(.50,.47,.70);g+=vec3(.95,.50,.24)*dot(c,vec3(.3,.6,.1))*(.16+.42*tgh);vec3 n=mix(c,g,f);
 for(int i=0;i<5;i++){float d=distance(w,lampu[i].xyz);n+=c*vec3(1.35,.80,.34)*lampu[i].w*exp(-d*d*.045)*(.35+.65*f);}
 float r=distance(w.xz,pusat.xz);n+=vec3(1.,.72,.34)*.55*fajar*exp(-pow((r-gel+13.)*.075,2.))*step(0.,gel);n=mix(n,(c*.55+dot(c,vec3(.3,.6,.1))*.45)*vec3(.30,.40,.72),malam*.84);return n;}
vec3 kabuti(vec3 c,vec3 w,float d){float k=1.-exp(-pow(max(0.,d-30.)*.0052,1.5));return mix(c,mix(vec3(.80,.885,.94),vec3(.80,.62,.64),pagi(w))*mix(vec3(1.),vec3(.22,.32,.58),malam)*mix(vec3(1.),vec3(1.06,1.,.88),kering*(1.-malam)),k*.62);}`;
const V0 = "0.0,1.0,0.0";
export function langit(siang: T.Texture, fajar: T.Texture, topeng: T.Texture, cerah = 0) {
  const r = 900, a = 50 * Math.PI / 180, v0 = -.32, v1 = 1.12, nx = 72, g = new T.BufferGeometry(), p: number[] = [], uv: number[] = [], ix: number[] = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i <= nx; i++) { const q = -a + 2 * a * i / nx; p.push(Math.sin(q) * r, [-1.8, v0, v1][j] * r, -Math.cos(q) * r); uv.push(i / nx, [(-1.8 - v0) / (v1 - v0), 0, 1][j]); }
  for (let j = 0; j < 2; j++) for (let i = 0; i < nx; i++) { const b = j * (nx + 1) + i; ix.push(b, b + 1, b + nx + 1, b + 1, b + nx + 2, b + nx + 1); }
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new T.ShaderMaterial({ side: T.DoubleSide, depthWrite: false, depthTest: false, uniforms: { ...U, siang: { value: siang }, subuh: { value: fajar }, topeng: { value: topeng }, buka: { value: 0 }, cerah: { value: cerah } },
    vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 u;uniform sampler2D siang,subuh,topeng;uniform float buka,cerah;${UMUM}
void main(){vec2 q=u;vec3 m=texture2D(topeng,u).rgb;float darat=m.r,air=m.g,uf=.2222;
 float dek=max(0.,uf-u.y);float yy=log(dek+.004)*34.,sx=1./(dek*7.+.05);
 vec2 r=vec2(vn(vec2(u.x*26.*sx*.5,yy-waktu*.42))-.5,vn(vec2(u.x*17.*sx*.5+9.,yy*.7+waktu*.33))-.5);
 q+=air*r*vec2(.0022,.0052)*smoothstep(0.,.10,dek);
 float lg=(1.-darat)*(1.-air)*smoothstep(uf+.03,uf+.12,u.y);
 vec2 al=vec2(vn(u*vec2(9.,7.)+vec2(waktu*.020,-waktu*.026))-.5,vn(u*vec2(8.,8.)+vec2(3.-waktu*.016,waktu*.022))-.5);
 q+=lg*al*vec2(.0070,.0100);
 vec3 a=texture2D(siang,q).rgb,b=texture2D(subuh,q).rgb;
 float f=fajar*(1.-smoothstep(-.25,.25,buka*1.7-distance(u,vec2(.50,uf))*1.05-.25));
 vec3 c=mix(a,b,f);float tepi=smoothstep(.28,0.,abs(buka*1.7-distance(u,vec2(.50,uf))*1.05-.25))*fajar*step(.001,buka)*step(buka,.999);c+=vec3(.55,.36,.16)*tepi*.55;
 float kl=air*pow(vn(vec2(u.x*90.*sx*.5,yy*2.6+waktu*.8)),15.)*smoothstep(.0,.03,dek)*smoothstep(.45,.7,vn(vec2(u.x*22.,yy*.3)));c+=mix(vec3(.9),vec3(1.,.7,.45),f)*kl*.55;
 float ker=kering*step(.35,m.r)*(1.-step(.5,m.g))*smoothstep(uf+.10,uf-.02,u.y);float lm=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(lm)*vec3(1.42,1.16,.78)+vec3(.05,.03,.0),ker*.62);c=mix(c,c*vec3(1.03,.99,.90)+vec3(.05,.035,.0),kering*.5*(1.-malam));
 c=mix(c,mix(vec3(.38,.53,.44),vec3(.42,.36,.42),fajar)*(.9+.2*vn(u*vec2(60.,40.))),smoothstep(.01,-.16,u.y)*.92);c*=mix(1.,1.16,fajar*step(.5,cerah));if(malam>.001){vec3 nn=(c*.5+dot(c,vec3(.3,.6,.1))*.5)*vec3(.27,.38,.74)+vec3(.014,.026,.07);vec2 sp=vec2(u.x*340.,u.y*280.);vec2 si=floor(sp);float sh=hs(si);vec2 sf=fract(sp)-.5-(vec2(hs(si+3.),hs(si+7.))-.5)*.6;float st=step(.955,sh)*smoothstep(.20,.02,length(sf))*(.55+.45*sin(waktu*(1.+sh*3.)+sh*90.))*lg*smoothstep(.62,.35,dot(b,vec3(.33))+max(0.,b.r-b.b)*1.5);nn+=st*vec3(1.,.97,.88);c=mix(c,nn,malam);}
 gl_FragColor=vec4(c,1.);}` });
  const o = new T.Mesh(g, m); o.renderOrder = -10; o.frustumCulled = false; return o;
}
export function padang(rumput: T.Texture, jalan: T.Texture) {
  const W = 190, D = 262, nx = KECIL ? 110 : 170, nz = KECIL ? 150 : 230, g = new T.PlaneGeometry(W, D, nx, nz), p = g.attributes.position as T.BufferAttribute, j = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = -p.getY(i) - 85; p.setXYZ(i, x, tinggi(x, z), z); j[i] = Math.abs(x - jalanX(z)); }
  g.setAttribute("jj", new T.BufferAttribute(j, 1)); g.computeVertexNormals();
  return new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...U, rumput: { value: rumput }, jalan: { value: jalan } },
    vertexShader: "varying vec3 w,n;varying float j,d;attribute float jj;void main(){w=position;n=normal;j=jj;vec4 e=modelViewMatrix*vec4(position,1.);d=-e.z;gl_Position=projectionMatrix*e;}",
    fragmentShader: `varying vec3 w,n;varying float j,d;uniform sampler2D rumput,jalan;${UMUM}
void main(){vec3 N=normalize(n);vec3 a=texture2D(rumput,w.xz*.16).rgb,a2=texture2D(rumput,w.xz*.043+.3).rgb;vec3 c=mix(a,a2,.45);float b=vn(w.xz*.055),b2=vn(w.xz*.19+7.);
 c*=mix(vec3(.80,.90,.78),vec3(1.16,1.10,.88),b);c=mix(c,c*vec3(1.18,1.05,.70),smoothstep(.55,.85,b2)*.5);
 float jl=smoothstep(1.35,.78,j+(vn(w.xz*.8)-.5)*1.0);vec3 t=texture2D(jalan,w.xz*.21).rgb;c=mix(c,c*vec3(.62,.62,.52),smoothstep(2.1,1.0,j)*(1.-jl)*.45);c=mix(c,t,jl);
 float tb=smoothstep(.86,.62,N.y);c=mix(c,vec3(.86,.85,.83)*(.7+.5*vn(vec2(w.x*2.2,w.y*.5))),tb);
 float cahaya=dot(N,normalize(vec3(-.62,.66,.30)));c*=.70+.42*cahaya;gl_FragColor=vec4(kabuti(warnai(c,w,max(0.,dot(N,normalize(vec3(-.8,.25,-.5))))),w,d),1.);}` }));
}
/* Sekelompok gambar tegak: satu gambar per benda, satu panggilan lukis. */
export interface Isi { x: number; z: number; s: number; sel: number; b?: boolean; rona?: number; y?: number }
export function tanam(tek: T.Texture, isi: Isi[], kol: number, bar: number, rasio = 1, goyang = 1, dekatBuang = 1) {
  const q = new T.InstancedBufferGeometry(); q.setIndex([0, 1, 2, 2, 1, 3]); q.setAttribute("position", new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.5, 1, 0, .5, 1, 0], 3));
  const a = new Float32Array(isi.length * 4), c = new Float32Array(isi.length * 4);
  isi.forEach((o, i) => { a.set([o.x, o.y ?? tinggi(o.x, o.z), o.z, o.s], i * 4); c.set([o.sel % kol, bar - 1 - Math.floor(o.sel / kol), o.b ? -1 : 1, o.rona ?? 1], i * 4); });
  q.setAttribute("letak", new T.InstancedBufferAttribute(a, 4)); q.setAttribute("sel", new T.InstancedBufferAttribute(c, 4)); q.instanceCount = isi.length;
  const m = new T.ShaderMaterial({ side: T.DoubleSide, alphaToCoverage: true, uniforms: { ...U, tek: { value: tek }, kr: { value: new T.Vector2(1 / kol, 1 / bar) }, orang: { value: new T.Vector3() } },
    vertexShader: `attribute vec4 letak,sel;uniform vec2 kr;uniform vec3 orang;varying vec2 u,k;varying vec3 w;varying float d,ro,at;${UMUM}
void main(){vec3 o=letak.xyz;float s=letak.w;at=position.y;vec2 g=vec2(vn(o.xz*.045+vec2(-waktu*.42,waktu*.10)),vn(o.xz*.22+vec2(-waktu*1.3,0.)));float an=(.10+.62*g.x*g.x)*${goyang.toFixed(2)};float lt=(an*.55+sin(waktu*2.1+o.x*1.7+o.z)*.05*${goyang.toFixed(2)}*(.4+g.y))*position.y*position.y;
 vec2 dl=o.xz-orang.xz;float ds=length(dl);lt+=${goyang.toFixed(2)}*sign(dl.x+.001)*smoothstep(1.5,.1,ds)*.55*position.y;
 vec3 p=o;p.x+=(position.x*${rasio.toFixed(3)}+lt)*s;p.y+=position.y*s*(1.-abs(lt)*.22)-.05*s;w=p;w.y=o.y+position.y*s;
 u=vec2((sel.x+.5+position.x*sel.z*.985)*kr.x,(sel.y+.004+position.y*.99)*kr.y);ro=sel.w;vec4 e=modelViewMatrix*vec4(p,1.);d=-e.z;gl_Position=projectionMatrix*e;}`,
    fragmentShader: `uniform sampler2D tek;varying vec2 u;varying vec3 w;varying float d,ro,at;${UMUM}
void main(){vec4 t=texture2D(tek,u);float a=t.a*(1.+clamp(d*.018,0.,1.6));float dekat=smoothstep(${dekatBuang.toFixed(1)},${(dekatBuang * 2.6).toFixed(1)},d);a*=dekat;if(a<.32)discard;vec3 c=t.rgb*ro*mix(.72,1.06,smoothstep(0.,.55,at));c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(1.30,1.10,.70)+.03,kering*.34);gl_FragColor=vec4(kabuti(warnai(c,w,at*.55),w,d),smoothstep(.32,.62,a));}` });
  const o = new T.Mesh(q, m); o.frustumCulled = false; return o;
}
export function bunga(tek: T.Texture) {
  const n = KECIL ? 9500 : 19000, L: Isi[] = [], r = (() => { let s = 1234567; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })(); let k = 0;
  while (L.length < n && k++ < n * 6) {
    const z = 24 - r() * 204, lebar = 58, x = jalanX(z) * .5 + (r() + r() + r() - 1.5) / 1.5 * lebar, j = Math.abs(x - jalanX(z)); if (j < .95 + r() * .7) continue;
    const rumpun = vn(x * .11 + 3, z * .11), jenis = vn(x * .075 + 40, z * .075 + 8), u = r(); let sel: number, s: number;
    const mekar = ss(.36, .64, vn(x * .052 + 21, z * .052 + 5)) * .62 + ss(7, 2, j) * .16 + .05; if (u > mekar && u < .987) { sel = rumpun > .62 && r() < .28 ? 8 : 6 + Math.floor(r() * 4); s = (.72 + r() * .85) * (.62 + .38 * ss(1.2, 5, j)); } else if (u < .985) { const q = fr(jenis * 3.1 + r() * .42); sel = q < .22 ? 0 : q < .40 ? 1 : q < .58 ? 2 : q < .74 ? 3 : q < .90 ? 4 : 5; s = .78 + r() * .52; } else { if (j < 3) continue; sel = 10 + Math.floor(r() * 2); s = .7 + r() * 1.25; }
    if (Math.hypot(x - 4, z + 168) < 5) continue; L.push({ x, z, s, sel, b: r() < .5, rona: (sel > 5 && sel < 10 ? .80 : .92) + r() * .24 });
  }
  // bingkai depan: bunga besar di dekat mata, membuka tengahnya
  for (let i = 0; i < (KECIL ? 130 : 260); i++) { const x = jalanX(10) + (r() < .5 ? -1 : 1) * (1.0 + Math.pow(r(), 1.5) * 13), z = 20.6 - r() * 11; L.push({ x, z, s: .56 + r() * .70, sel: [0, 1, 2, 3, 4, 0, 1, 0, 4, 6][Math.floor(r() * 10)], b: r() < .5, rona: 1.03 }); }
  L.sort((a, b) => b.z - a.z); return tanam(tek, L, 4, 3);
}
/* Satu tokoh atau benda dengan sel sendiri. */
export class Sosok {
  o: T.Mesh; m: T.ShaderMaterial;
  constructor(tek: T.Texture, kol: number, bar: number, lebar: number, tg: number, public sel = 0, goyang = 0) {
    this.m = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { ...U, tek: { value: tek }, kr: { value: new T.Vector2(1 / kol, 1 / bar) }, sel: { value: new T.Vector2() }, balik: { value: 1 }, putar: { value: 0 }, nyala: { value: 1 } },
      vertexShader: `uniform vec2 kr,sel;uniform float balik,putar;varying vec2 u;varying vec3 w;varying float d,at;${UMUM}
void main(){at=uv.y;vec2 q=(uv-.5)*vec2(balik,1.)*.99+.5;u=(sel+q)*kr;vec3 p=position;float cs=cos(putar),sn=sin(putar);if(putar!=0.)p.xy=mat2(cs,sn,-sn,cs)*p.xy;p.x+=${goyang.toFixed(3)}*uv.y*uv.y*(sin(waktu*1.1)+.6*sin(waktu*2.3));vec4 a=modelMatrix*vec4(p,1.);w=a.xyz;vec4 e=viewMatrix*a;d=-e.z;gl_Position=projectionMatrix*e;}`,
      fragmentShader: `uniform sampler2D tek;uniform float nyala;varying vec2 u;varying vec3 w;varying float d,at;${UMUM}
void main(){vec4 t=texture2D(tek,u);if(t.a<.02)discard;gl_FragColor=vec4(kabuti(warnai(t.rgb*nyala,w,.10+.22*at),w,d),t.a);}` });
    this.o = new T.Mesh(new T.PlaneGeometry(lebar, tg).translate(0, tg / 2, 0), this.m); this.o.frustumCulled = false; this.pakai(sel); this.k = kol; this.b = bar; this.pakai(sel);
  }
  k = 1; b = 1; pakai(s: number) { this.sel = s; this.m.uniforms.sel.value.set(s % this.k, this.b - 1 - Math.floor(s / this.k)); }
  taruh(x: number, z: number, y = 0) { this.o.position.set(x, tinggi(x, z) + y, z); return this; }
}
const NYALA = `varying vec2 u;uniform float kuat,sd,jenis;${UMUM}
void main(){vec2 p=(u-.5)*2.;float r=length(p);vec4 c;
 if(jenis<.5){float g=exp(-r*r*6.)*.72+exp(-r*r*70.)*1.0;g*=smoothstep(1.,.55,r);float k=.86+.14*sin(waktu*7.+sd*9.)*sin(waktu*4.3+sd);c=vec4(mix(vec3(1.,.52,.14),vec3(1.,.90,.62),smoothstep(.4,1.5,g)),1.)*g*k;}
 else{vec2 q=vec2(p.x,u.y);float n=vn(vec2(q.x*3.2+sd,q.y*3.-waktu*2.9))*.6+vn(vec2(q.x*7.+sd,q.y*6.-waktu*5.1))*.4;float lb=(.62-.52*q.y)*smoothstep(0.,.10,q.y);float f=smoothstep(lb,lb-.42,abs(q.x+(n-.5)*.75*q.y))*smoothstep(1.02,.35,q.y+(n-.5)*.7);vec3 w=mix(vec3(.98,.33,.07),vec3(1.,.77,.24),smoothstep(.1,.6,f));w=mix(w,vec3(1.,.98,.86),smoothstep(.62,1.,f)*(1.-q.y));c=vec4(w*f,f*.75);}
 gl_FragColor=c*kuat;}`;
export function nyala(jenis: 0 | 1, s: number, sd = 0) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation, side: T.DoubleSide, uniforms: { ...U, kuat: { value: 1 }, sd: { value: sd }, jenis: { value: jenis } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: jenis ? NYALA : NYALA.replace("gl_FragColor=c*kuat;", "gl_FragColor=vec4(c.rgb*kuat,0.);") });
  const o = new T.Mesh(new T.PlaneGeometry(s, s * (jenis ? 1.35 : 1)), m); o.renderOrder = 5; return o;
}
/* Serbuk dan percik bara yang melayang di sekitar pejalan. */
export function serbuk() {
  const n = KECIL ? 90 : 190, g = new T.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([h2(i, 1) * 60 - 30, h2(i, 2) * 13, h2(i, 3) * 60 - 34], i * 3); s[i] = h2(i, 4); }
  g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("sd", new T.BufferAttribute(s, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, inti: { value: new T.Vector3() }, px: { value: 1 } }, vertexShader: `attribute float sd;uniform vec3 inti;uniform float px;varying float a,k;${UMUM}
void main(){vec3 p=position;p.x+=waktu*(.7+sd*.9);p.y+=sin(waktu*.5+sd*40.)*1.1;p.z+=sin(waktu*.33+sd*20.)*1.4;p.x=mod(p.x-inti.x+30.,60.)-30.+inti.x;p.z=mod(p.z-inti.z+34.,60.)-34.+inti.z;p.y+=inti.y;vec4 e=modelViewMatrix*vec4(p,1.);k=pagi(p);a=(.35+.65*sin(waktu*1.3+sd*50.)*sin(waktu*1.3+sd*50.))*smoothstep(1.5,5.,-e.z);gl_PointSize=px*(.05+.06*sd)/-e.z;gl_Position=projectionMatrix*e;}`,
    fragmentShader: "varying float a,k;void main(){float r=length(gl_PointCoord-.5)*2.;float f=smoothstep(1.,.2,r);gl_FragColor=vec4(mix(vec3(1.),vec3(1.,.66,.28),k),f*a*mix(.75,1.,k));}" });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; return o;
}
/* Kawanan burung jauh: memberi ukuran pada langit. */
export function burung() {
  const n = 13, g = new T.BufferGeometry(), p: number[] = [], b: number[] = []; for (let i = 0; i < n; i++) { const x = Math.abs(i - 6) * -4.5 + h2(i, 9) * 3, y = h2(i, 5) * 5 + Math.abs(i - 6) * .4, z = (i - 6) * 5.5; for (const [u, v, w] of [[0, 0, 0], [-.5, .5, 1], [.35, .12, 0], [0, 0, 0], [.35, .12, 0], [-.5, .5, -1]]) { p.push(x + u * 1.5, y, z + w * 3.0); b.push(v ? Math.abs(w) : 0, i); } }
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("bb", new T.Float32BufferAttribute(b, 2));
  const m = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { ...U }, vertexShader: `attribute vec2 bb;${UMUM}void main(){vec3 p=position;float s=waktu*5.2+bb.y*1.7;p.y+=bb.x*sin(s)*1.7*(.55+.45*sin(waktu*.4+bb.y));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: `${UMUM}void main(){gl_FragColor=vec4(mix(vec3(.16,.22,.34),vec3(.20,.12,.24),fajar),.88);}` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -5; return o;
}

// Lembah Pasirkadu: sawah berundak yang dibangun dari garis kontur, jadi tepinya tajam dan ringan. Airnya memantulkan langit yang sama.
import * as T from "three";
import { KECIL, U, UMUM } from "./alam";
const fr = (x: number) => x - Math.floor(x), h2 = (a: number, b: number) => fr(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
const vn = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); x -= i; y -= j; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); return (h2(i, j) * (1 - x) + h2(i + 1, j) * x) * (1 - y) + (h2(i, j + 1) * (1 - x) + h2(i + 1, j + 1) * x) * y; };
const ss = (a: number, b: number, x: number) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const UNDAK = 1.25, AWAL_L = 12, UJUNG_L = -150, LR = .165;
export const setapak = (z: number) => 7.5 * Math.sin(z * .034 + .5) * ss(4, -26, z) + 2.2 * Math.sin(z * .085) * ss(0, -30, z);
/** Lereng mulus; undaknya dipotong dari sini. */
export function lereng(x: number, z: number) {
  const px = setapak(z), dx = x - px * .8, a = Math.abs(dx), k = ss(5, 26, a);
  let y = (z - AWAL_L) * LR + Math.max(0, a - 7) ** 1.55 * .040 * (dx < 0 ? 1 : .80);
  y += (vn(x * .055 + 3, z * .055 + 9) - .5) * 5.2 * k + (vn(x * .14, z * .14 + 4) - .5) * 1.3 * k; return y + ss(6, 26, z) * .5;
}
export const jalur = (x: number, z: number) => Math.abs(x - setapak(z));
export function tinggiL(x: number, z: number) { const y = lereng(x, z), u = Math.floor(y / UNDAK) * UNDAK, s = lereng(setapak(z), z) + .10; return u + (s - u) * ss(1.7, 1.15, jalur(x, z)); }
/** Kapan air sampai: menurut jauh di sepanjang jalan, lalu menyebar ke samping. */
const alir = (x: number, k: number) => AWAL_L - (k * UNDAK / LR + AWAL_L) + Math.abs(x) * .30;
const petak = (x: number, k: number) => Math.floor(x / 10.5 + fr(k * .37) + Math.sin(k * 2.1) * .4);
const CERMIN = /* glsl */`uniform sampler2D siang,subuh;uniform float putarL;
vec3 cermin(vec3 r){float a=atan(r.x,-r.z)+putarL;float v=(r.y/max(length(r.xz),.05)+.32)/1.44;vec2 q=vec2(clamp(a/1.7453+.5,.002,.998),clamp(v,.235,.995));vec3 c=mix(texture2D(siang,q).rgb,texture2D(subuh,q).rgb*1.12,fajar);c=mix(c,(c*.5+dot(c,vec3(.3,.6,.1))*.5)*vec3(.20,.30,.62)+vec3(.012,.022,.06),malam);return c;}`;
export interface Lembah { g: T.Group; cermin: { siang: { value: T.Texture }; subuh: { value: T.Texture }; putarL: { value: number } } }
export function lembah(siang: T.Texture, senja: T.Texture, rumput: T.Texture, jalan: T.Texture, padi: T.Texture, pohon: T.Texture): Lembah {
  const g = new T.Group(), cm = { siang: { value: siang }, subuh: { value: senja }, putarL: { value: 0 } }, G = KECIL ? 1.9 : 1.35, X0 = -72, X1 = 72, Z0 = 24, Z1 = -172, nx = Math.ceil((X1 - X0) / G), nz = Math.ceil((Z0 - Z1) / G);
  const P: number[] = [], A: number[] = [], N: number[] = [], H = new Float32Array((nx + 1) * (nz + 1)); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) H[j * (nx + 1) + i] = lereng(X0 + i * G, Z0 - j * G);
  type Ti = [number, number, number]; const tg = (x: number, z: number) => { const e = .5; return Math.hypot((lereng(x + e, z) - lereng(x - e, z)) / (2 * e), (lereng(x, z + e) - lereng(x, z - e)) / (2 * e)); };
  const potong = (L: Ti[], b: number, atas: boolean) => { const o: Ti[] = []; for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length], a = atas ? p[2] - b : b - p[2], c = atas ? q[2] - b : b - q[2]; if (a >= 0) o.push(p); if (a >= 0 !== c >= 0) { const t = a / (a - c); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, b]); } } return o; };
  const seg = (a: Ti, b: Ti, c: Ti) => {
    const lo = Math.min(a[2], b[2], c[2]), hi = Math.max(a[2], b[2], c[2]), k0 = Math.floor(lo / UNDAK), k1 = Math.floor(hi / UNDAK);
    for (let k = k0; k <= k1; k++) { let L: Ti[] = [a, b, c]; if (k0 !== k1) { L = potong(L, k * UNDAK, true); if (L.length) L = potong(L, (k + 1) * UNDAK, false); } if (L.length < 3) continue; const y = k * UNDAK;
      const kr = L.map((p) => tg(p[0], p[1])); for (let i = 1; i < L.length - 1; i++) for (const q of [0, i, i + 1]) { const p = L[q]; P.push(p[0], y, p[1]); N.push(0, 1, 0); A.push(k, p[2] / UNDAK - k, kr[q], 0); } }
    for (let k = k0 + 1; k <= k1; k++) { const b0 = k * UNDAK, C: Array<[number, number]> = []; for (const [p, q] of [[a, b], [b, c], [c, a]] as Array<[Ti, Ti]>) if ((p[2] >= b0) !== (q[2] >= b0)) { const t = (b0 - p[2]) / (q[2] - p[2]); C.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } if (C.length < 2) continue;
      const [p, q] = C, e = .4, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; let gx = -(lereng(mx + e, mz) - lereng(mx - e, mz)), gz = -(lereng(mx, mz + e) - lereng(mx, mz - e)); const l = Math.hypot(gx, gz) || 1; gx /= l; gz /= l; const ya = b0 + .16, yb = b0 - UNDAK, kk = 1; void kk;
      for (const [u, y] of [[p, yb], [q, yb], [p, ya], [p, ya], [q, yb], [q, ya]] as Array<[[number, number], number]>) { P.push(u[0], y, u[1]); N.push(gx, .25, gz); A.push(k, (y - yb) / (ya - yb), 1, 1); }
      // pematang: bibir setebal telapak kaki
      const w = .34; for (const [u, d] of [[p, 0], [q, 0], [p, w], [p, w], [q, 0], [q, w]] as Array<[[number, number], number]>) { P.push(u[0] - gx * d, ya, u[1] - gz * d); N.push(gx * .2, 1, gz * .2); A.push(k, d / w, 1, 2); } } };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = (a: number, b: number): Ti => [X0 + (i + a) * G, Z0 - (j + b) * G, H[(j + b) * (nx + 1) + i + a]]; const a = q(0, 0), b = q(1, 0), c = q(0, 1), d = q(1, 1); seg(a, b, c); seg(b, d, c); }
  const m = new T.BufferGeometry(); m.setAttribute("position", new T.Float32BufferAttribute(P, 3)); m.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); m.setAttribute("ap", new T.Float32BufferAttribute(A, 4));
  const o = new T.Mesh(m, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, ...cm, rumput: { value: rumput }, jalan: { value: jalan } }, vertexShader: "attribute vec4 ap;varying vec4 a;varying vec3 w,n;varying float d;void main(){a=ap;w=position;n=normal;vec4 e=modelViewMatrix*vec4(position,1.);d=-e.z;gl_Position=projectionMatrix*e;}",
    fragmentShader: `varying vec4 a;varying vec3 w,n;varying float d;uniform sampler2D rumput,jalan;${UMUM}${CERMIN}
void main(){float k=floor(a.x+.5);vec3 rm=texture2D(rumput,w.xz*.17).rgb;vec3 c;float px=w.x/10.5+fract(k*.37)+sin(k*2.1)*.4;float id=floor(px),fx=fract(px);float hp=hs(vec2(id,k));
 float al=-k*${(UNDAK / LR).toFixed(4)}+abs((id+.5-fract(k*.37)-sin(k*2.1)*.4)*10.5)*.30+hp*3.;float n1=vn(w.xz*.9),n2=vn(w.xz*3.1);
 float basah=smoothstep(al-1.,al+5.,banjir+(n1-.5)*5.+(a.y-.5)*-4.);
 float hj=smoothstep(al+4.,al+26.,tumbuh+(n1-.5)*4.);float tepiH=min(fx,1.-fx)*10.5;
 vec3 kr=mix(rm,dot(rm,vec3(.3,.6,.1))*vec3(1.55,1.28,.80),kering*.80);
 if(a.w<.5){float grd=max(a.z,.03);float bibir=a.y*${UNDAK.toFixed(2)}/grd,kakiD=(1.-a.y)*${UNDAK.toFixed(2)}/grd;
  vec2 q=w.xz*1.35;vec2 qi=floor(q);float m1=9.,m2=9.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 g=vec2(float(i),float(j));vec2 r=g+vec2(hs(qi+g),hs(qi+g+7.7))-fract(q);float l=dot(r,r);if(l<m1){m2=m1;m1=l;}else if(l<m2)m2=l;}
  float ret=smoothstep(.16,.02,sqrt(m2)-sqrt(m1))*smoothstep(75.,18.,d);
  vec3 tn=mix(vec3(.64,.54,.42),vec3(.80,.71,.57),n1*.7+hp*.3)*(.90+.2*n2);tn=mix(tn,vec3(.36,.28,.22),ret*.72);tn=mix(tn,tn*vec3(1.06,.98,.82),smoothstep(.4,.8,vn(w.xz*.21)));
  tn=mix(tn,mix(vec3(.40,.31,.23),vec3(.50,.40,.29),n1),smoothstep(al-5.,al,banjir+(n1-.5)*5.));
  vec3 V=normalize(w-cameraPosition);vec2 rp=vec2(vn(w.xz*1.7+vec2(waktu*.5,-waktu*.35))-.5,vn(w.xz*1.7+vec2(-waktu*.4,waktu*.45)+20.)-.5);float hl=smoothstep(60.,12.,d);vec3 r=reflect(V,normalize(vec3(rp.x*.05*hl,1.,rp.y*.05*hl)));
  float fre=.34+.66*pow(1.-max(0.,-V.y),3.);vec3 air=mix(mix(vec3(.34,.30,.22),vec3(.30,.36,.30),n1),cermin(r)*vec3(.95,1.,1.07),clamp(fre*1.05,0.,1.));
  air=mix(air,vec3(.42,.36,.27),smoothstep(.55,.12,min(bibir,min(kakiD,tepiH-.25)))*.55);air+=vec3(.9,.95,1.)*smoothstep(.035,.0,abs(min(bibir-.42,min(kakiD-.18,tepiH-.42))-.02+.02*sin(waktu+n1*9.)))*.12*hl;
  float muka=smoothstep(.02,.16,basah)*smoothstep(.62,.30,basah);c=mix(tn,air,smoothstep(.10,.42,basah));c=mix(c,vec3(.92,.94,.95),muka*.42);
  vec3 dau=mix(vec3(.33,.52,.20),vec3(.58,.72,.30),n1*.6+hp*.4);dau=mix(dau,vec3(.86,.70,.30)*(.85+.3*n1),masak);dau*=.84+.3*vn(vec2(w.x*5.,w.z*1.5));c=mix(c,dau,hj*smoothstep(14.,46.,d)*.92+hj*.22);
  // pematang pembagi petak
  float pm=smoothstep(.34,.22,tepiH);vec3 gp=kr*(1.02+.12*n2);c=mix(c,vec3(.10,.10,.14),smoothstep(.52,.30,tepiH)*(1.-pm)*.35);c=mix(c,gp,pm);
  c*=mix(.70,1.,smoothstep(0.,.9,kakiD));
 }else if(a.w<1.5){float gr=vn(vec2(w.x*2.6+w.z*2.6,w.y*7.));c=kr*mix(.60,1.02,a.y)*(.80+.4*gr);c=mix(c,vec3(.52,.40,.28)*(.7+.5*gr),smoothstep(.55,.75,vn(w.xz*.7+w.y))*.55);c=mix(c,c*.55,smoothstep(.22,0.,a.y));}
 else c=kr*(1.10+.16*n2);
 float sn=dot(normalize(n),normalize(vec3(-.62,.62,.46)));c*=a.w>.5&&a.w<1.5?.70+.36*max(0.,sn):.98;
 float bb=smoothstep(.10,.42,basah)*(a.w<.5?1.:0.)*(1.-hj*.8);vec3 q2=mix(warnai(c,w,.35),mix(c,c*vec3(.92,.95,1.),.0),bb*.85);gl_FragColor=vec4(kabuti(q2,w,d*.75),1.);}` })); o.frustumCulled = false; g.add(o);
  // jalan setapak dan parit di sampingnya
  const pita = (ge: number, w: number, dy: number, turun: number) => { const p: number[] = [], ix: number[] = [], uv: number[] = []; let n = 0; for (let z = 24; z >= Z1; z -= .8) { const x = setapak(z) + ge, y = lereng(setapak(z), z) + dy, dx = (setapak(z - .5) - setapak(z + .5)), l = Math.hypot(dx, 1), nx = 1 / l, nz = dx / l; const R: Array<[number, number, number]> = turun ? [[-w - .5, -turun, 0], [-w, 0, .2], [w, 0, .8], [w + .5, -turun, 1]] : [[-w, 0, 0], [w, 0, 1]]; for (const [q, h, u] of R) { p.push(x + nx * q, y + h, z + nz * q); uv.push(u, z); } const s = R.length; if (z < 24) for (let i = 0; i < s - 1; i++) { const a = n - s + i, b = n + i; ix.push(a, a + 1, b, b, a + 1, b + 1); } n += s; } const m = new T.BufferGeometry(); m.setAttribute("position", new T.Float32BufferAttribute(p, 3)); m.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); m.setIndex(ix); return m; };
  const jl = new T.Mesh(pita(0, .95, .12, 1.6), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, rumput: { value: rumput }, jalan: { value: jalan } }, vertexShader: "varying vec3 w;varying vec2 u;varying float d;void main(){w=position;u=uv;vec4 e=modelViewMatrix*vec4(position,1.);d=-e.z;gl_Position=projectionMatrix*e;}", fragmentShader: `varying vec3 w;varying vec2 u;varying float d;uniform sampler2D rumput,jalan;${UMUM}
void main(){vec3 r=texture2D(rumput,w.xz*.17).rgb;r=mix(r,dot(r,vec3(.3,.6,.1))*vec3(1.55,1.28,.80),kering*.80);float t=abs(u.x-.5)*2.;vec3 c=mix(texture2D(jalan,w.xz*.24).rgb*vec3(1.,.95,.88),r,smoothstep(.36,.56,t+(vn(w.xz*1.6)-.5)*.28));c*=mix(1.,.62,smoothstep(.62,1.,t));gl_FragColor=vec4(kabuti(warnai(c,w,.3),w,d*.75),1.);}` })); jl.frustumCulled = false; g.add(jl);
  const pr = new T.Mesh(pita(-1.72, .40, .06, .9), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, ...cm }, vertexShader: "varying vec3 w;varying vec2 u;varying float d;void main(){w=position;u=uv;vec4 e=modelViewMatrix*vec4(position,1.);d=-e.z;gl_Position=projectionMatrix*e;}", fragmentShader: `varying vec3 w;varying vec2 u;varying float d;${UMUM}${CERMIN}
void main(){float t=abs(u.x-.5)*2.;float ada=smoothstep(-2.,1.,banjir-(${AWAL_L}.-w.z)+vn(w.xz*2.)*2.);vec3 bt=mix(vec3(.54,.47,.39),vec3(.74,.68,.58),vn(w.xz*2.4))*(.8+.35*vn(w.xz*7.));
 float gl=vn(vec2(u.x*9.,w.z*1.4+waktu*4.2)),g2=vn(vec2(u.x*22.,w.z*2.4+waktu*6.));vec3 V=normalize(w-cameraPosition);vec3 air=mix(vec3(.20,.42,.56),cermin(reflect(V,normalize(vec3((gl-.5)*.05,1.,(g2-.5)*.05)))),.62);air+=smoothstep(.62,.80,gl*.6+g2*.5)*.55;
 vec3 c=mix(mix(bt*.62,bt,smoothstep(.2,.6,t)),mix(bt,air,smoothstep(.62,.50,t)),ada);gl_FragColor=vec4(kabuti(warnai(c,w,.3),w,d*.75),1.);}` })); pr.frustumCulled = false; g.add(pr);
  // padi: jerami, lalu semai, lalu hijau, lalu bulir
  const L: number[] = [], S: number[] = [], n = KECIL ? 8200 : 17500, r = (() => { let s = 77; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })(); let k = 0;
  while (L.length / 4 < n && k++ < n * 7) { const z = 18 - r() ** 1.25 * 160, x = setapak(z) + (r() + r() - 1) * (30 + (18 - z) * .16), y = lereng(x, z), kk = Math.floor(y / UNDAK), f = y / UNDAK - kk, gr = Math.max(.03, tg(x, z)); if (jalur(x, z) < 2.5 || f * UNDAK / gr < .55 || (1 - f) * UNDAK / gr < .3) continue; const px = x / 10.5 + fr(kk * .37) + Math.sin(kk * 2.1) * .4, fx = fr(px); if (Math.min(fx, 1 - fx) * 10.5 < .6) continue; L.push(x, kk * UNDAK, z, .82 + r() * .42); S.push(alir(x, kk) - AWAL_L + 0, r(), r() < .5 ? -1 : 1, .88 + r() * .26); }
  const ur = Array.from({ length: L.length / 4 }, (_, i) => i).sort((a, b) => L[a * 4 + 2] - L[b * 4 + 2]).reverse(), q = new T.InstancedBufferGeometry(); q.setIndex([0, 1, 2, 2, 1, 3]); q.setAttribute("position", new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.5, 1, 0, .5, 1, 0], 3));
  q.setAttribute("letak", new T.InstancedBufferAttribute(new Float32Array(ur.flatMap((i) => L.slice(i * 4, i * 4 + 4))), 4)); q.setAttribute("sf", new T.InstancedBufferAttribute(new Float32Array(ur.flatMap((i) => S.slice(i * 4, i * 4 + 4))), 4)); q.instanceCount = ur.length;
  const pd = new T.Mesh(q, new T.ShaderMaterial({ side: T.DoubleSide, alphaToCoverage: true, uniforms: { ...U, tek: { value: padi }, orang: { value: new T.Vector3() } }, vertexShader: `attribute vec4 letak,sf;uniform vec3 orang;varying vec2 u;varying vec3 w;varying float d,ro,at,hj;${UMUM}
void main(){vec3 o=letak.xyz;float g=smoothstep(sf.x+6.+sf.y*4.,sf.x+44.+sf.y*6.,tumbuh);hj=step(.004,g);at=position.y;float basah=smoothstep(sf.x+2.,sf.x+7.,banjir);
 float sel=hj<.5?(sf.y<.055?4.:3.):(g<.42?1.:(masak>sf.y*.9+.05?2.:(sf.y<.5?0.:6.)));float s=letak.w*(hj<.5?(sf.y<.055?1.15:.72)*(1.-basah):mix(.34,1.22,smoothstep(0.,1.,g)));
 float gl=vn(o.xz*.05+vec2(-waktu*.55,waktu*.16));float an=(.06+.52*gl*gl)*hj;float lt=(an*.5+sin(waktu*2.3+o.x*1.7+o.z)*.035)*position.y*position.y;vec2 dl=o.xz-orang.xz;lt+=sign(dl.x+.001)*smoothstep(1.4,.1,length(dl))*.5*position.y;
 vec3 p=o;p.x+=(position.x*1.12*(.7+.3*min(1.,s*1.4))/max(.3,1.)+lt)*s;p.y+=position.y*s-.03;w=p;vec2 c=vec2(mod(sel,4.),1.-floor(sel/4.));u=(c+vec2(.5+position.x*sf.z*.98,.006+position.y*.985))*vec2(.25,.5);ro=sf.w*(.90+.26*gl*hj);vec4 e=modelViewMatrix*vec4(p,1.);d=-e.z;gl_Position=projectionMatrix*e;}`,
    fragmentShader: `uniform sampler2D tek;varying vec2 u;varying vec3 w;varying float d,ro,at,hj;${UMUM}
void main(){vec4 t=texture2D(tek,u);float a=t.a*(1.+clamp(d*.022,0.,1.8))*smoothstep(1.,2.6,d);if(a<.32)discard;vec3 c=t.rgb*ro*mix(.70,1.08,smoothstep(0.,.6,at));gl_FragColor=vec4(kabuti(warnai(c,w,at*.5),w,d*.75),smoothstep(.32,.62,a));}` })); pd.frustumCulled = false; g.add(pd); (g as T.Group & { padi?: T.Mesh }).padi = pd;
  // pohon di lereng dan di ujung lembah
  const Q: Array<{ x: number; z: number; s: number; sel: number; b: boolean; rona: number }> = [], np = KECIL ? 420 : 720; for (let i = 0; i < np * 6 && Q.length < np; i++) { const z = 14 - r() * 178, sd = r() < .5 ? -1 : 1, x = setapak(z) + sd * (30 + (14 - z) * .13 + r() ** 1.4 * 34), v = r(); if (Math.abs(x) > 71) continue; const sel = v < .60 ? 3 : v < .80 ? 1 : v < .92 ? 0 : 2; Q.push({ x, z, s: [15, 11, 6.5, 15][sel] * (.75 + r() * .55), sel, b: r() < .5, rona: .84 + r() * .26 }); }
  for (let i = 0; i < 70; i++) { const x = (r() * 2 - 1) * 60, z = -150 - r() * 16; if (Math.abs(x - setapak(z)) < 9) continue; const sel = r() < .5 ? 1 : r() < .5 ? 0 : 3; Q.push({ x, z, s: [15, 10, 6, 13][sel] * (.7 + r() * .4), sel, b: r() < .5, rona: .9 + r() * .2 }); }
  for (const [x, z, sel, s] of [[-17, -39, 0, 15], [-20.5, -37, 2, 6], [-9, -49, 2, 5.4], [18.5, -58, 0, 14], [22, -56, 1, 10], [-22, -45, 1, 11], [15, -78, 2, 6]] as number[][]) Q.push({ x, z, s, sel, b: x < 0, rona: 1.02 });
  Q.sort((a, b) => a.z - b.z); void petak; g.add(tanamPohon(pohon, Q)); return { g, cermin: cm };
}
export function tanamPohon(tek: T.Texture, Q: Array<{ x: number; z: number; y?: number; s: number; sel: number; b: boolean; rona: number }>, kabut = .75) {
  const q = new T.InstancedBufferGeometry(); q.setIndex([0, 1, 2, 2, 1, 3]); q.setAttribute("position", new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.5, 1, 0, .5, 1, 0], 3)); const a = new Float32Array(Q.length * 4), c = new Float32Array(Q.length * 4); Q.forEach((o, i) => { a.set([o.x, (o.y ?? Math.floor(lereng(o.x, o.z) / UNDAK) * UNDAK) - .2, o.z, o.s], i * 4); c.set([o.sel, o.b ? -1 : 1, o.rona, fr(i * .618)], i * 4); });
  q.setAttribute("letak", new T.InstancedBufferAttribute(a, 4)); q.setAttribute("sf", new T.InstancedBufferAttribute(c, 4)); q.instanceCount = Q.length;
  const o = new T.Mesh(q, new T.ShaderMaterial({ side: T.DoubleSide, alphaToCoverage: true, uniforms: { ...U, tek: { value: tek } }, vertexShader: `attribute vec4 letak,sf;varying vec2 u;varying vec3 w;varying float d,ro,at;${UMUM}
void main(){at=position.y;float s=letak.w;vec3 p=letak.xyz;p.x+=(position.x*.711+(sin(waktu*.8+letak.x)+.5*sin(waktu*1.9+letak.z))*.012*at*at)*s;p.y+=at*s;w=p;w.y=letak.y+at*4.;u=vec2((sf.x+.5+position.x*sf.y*.985)*.25,.004+at*.99);ro=sf.z;vec4 e=modelViewMatrix*vec4(p,1.);d=-e.z;gl_Position=projectionMatrix*e;}`, fragmentShader: `uniform sampler2D tek;varying vec2 u;varying vec3 w;varying float d,ro,at;${UMUM}
void main(){vec4 t=texture2D(tek,u);float a=t.a*(1.+clamp(d*.010,0.,1.2))*smoothstep(3.,8.,d);if(a<.34)discard;vec3 c=t.rgb*ro*mix(.66,1.06,smoothstep(0.,.7,at));c=mix(c,dot(c,vec3(.3,.6,.1))*vec3(1.42,1.20,.76)+.02,kering*.42);gl_FragColor=vec4(kabuti(warnai(c,w,at*.6),w,d*${kabut.toFixed(2)}),smoothstep(.34,.62,a));}` })); o.frustumCulled = false; return o;
}

// Bumi di sekeliling kampung: sawah berundak, dusun tetangga, pohon, gunung, rumput yang bergoyang, asap dapur, dan kunang-kunang.
// Hampir semuanya satu panggilan gambar per jenis, supaya HP murah tetap lancar.
import * as THREE from "three";
import { bahan, GLSL, U } from "./cahaya";
import { pelana, taruh, TINTA, Tukang } from "./tukang";

export type Titik = Array<[number, number]>;
const HULU: Titik = [[-84, 6], [-60, 17], [-44, 11], [-30, 13], [-20.5, 5.6], [-13.9, 6.6]], HILIR: Titik = [[6.9, 13.7], [9.6, 19], [6.5, 28], [13, 40], [8, 56], [16, 84]];
const TIMUR: Titik = [[13.9, 0.4], [21, 1.6], [31, -4], [46, -2], [80, -12]], BARAT: Titik = [[-13.3, -1.1], [-21, -4.2], [-33, -3], [-48, -10], [-80, -8]], UTARA: Titik = [[-1, -13.3], [-2.4, -21], [4, -34], [-1, -50], [6, -82]];
export const LUAR = { sungai: [HULU, HILIR], jalan: [TIMUR, BARAT], setapak: [UTARA] };
const titikan = (T: Titik[]) => T.flatMap((t) => new THREE.CatmullRomCurve3(t.map(([x, z]) => new THREE.Vector3(x, 0, z))).getPoints(70).map((p) => [p.x, p.z] as [number, number]));
const ALUR = titikan([HULU, HILIR, TIMUR, BARAT, UTARA]), halus = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const kaliDekat = (x: number, z: number) => { let d = 1e9; for (const [a, b] of ALUR) { const q = (a - x) ** 2 + (b - z) ** 2; if (q < d) d = q; } return Math.sqrt(d); };
const acakan = (benih: number) => { let h = benih >>> 0; return () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; }; };
/** Tinggi tanah di luar kampung: datar di dekatnya, berbukit makin jauh, dan rata di sepanjang sungai dan jalan. */
export function tinggi(x: number, z: number) { const r = Math.hypot(x, z); if (r < 16.5) return 0; const g = (Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.09 - 0.6) + Math.sin(x * 0.05 - z * 0.07) + 1.35) / 2.6; return Math.max(0, g) * halus(16.5, 62, r) * 7.5 * halus(1.8, 9, kaliDekat(x, z)); }

const LANTAI = /* glsl */ `varying vec3 vW,vN;
vec3 petak(vec2 p,float y){
 float k=y*2.8+derau(p*.085+3.)*6.+derau(p*.21)*.9,f=floor(k),m=fract(k),lk=fwidth(k);
 vec2 a=vec2(cos(f*1.7),sin(f*1.7));float g=dot(p,a)*.21+acak(vec2(f,2.))*9.,h=floor(g),q=fract(g),lg=fwidth(g),i=acak(vec2(f,h));
 vec3 c=mix(uR1,uR2,i);c=mix(c,vec3(.78,.62,.13),step(.74,i)*.75);float basah=step(i,.13);c=mix(c,mix(vec3(.17,.48,.54),uLangit,.16+.3*derau(p*.5+uT*.1)),basah);
 float baris=sin(dot(p,vec2(-a.y,a.x))*9.);c*=1.+(1.-basah)*baris*.07*(1.-smoothstep(.15,.5,fwidth(dot(p,a)*9.)));
 float tepi=max(max(1.-smoothstep(.02,.07+lk*1.6,m),1.-smoothstep(lk*.4,.02+lk*1.8,1.-m)),1.-smoothstep(lg*.3,.03+lg*1.4,min(q,1.-q)));c=mix(c,uR3*.78,tepi*.85);c*=mix(1.1,1.,smoothstep(0.,.3+lk,m));
 return c;}
vec3 blok(vec2 p){vec2 g=p/6.4,f=fract(g),i=floor(g);float l=min(min(f.x,1.-f.x),min(f.y,1.-f.y));vec3 c=mix(vec3(.52,.55,.52),mix(vec3(.62,.6,.55),uR1,step(.7,acak(i))),step(.13,l));return c*(.95+.1*derau(p));}
void main(){vec2 p=vW.xz;float r=length(p),s=smoothstep(14.6,17.5,r+derau(p*.5)*2.4-1.2);vec3 c;if(s<.01)c=rumput(p);else{c=uKota>.5?blok(p):petak(p,vW.y);if(s<.99)c=mix(rumput(p),c,s);}
vec3 n=normalize(vN);float t=dot(n,uArah),b=max(1.-smoothstep(.3,.62,t),jatuh(vW,n));b=max(b*(r<18.?1.:.55),awanLewat(p)*.55);
c=(uRupa>.5&&uRupa<1.5||uRupa>4.5)&&r>16.?mix(warnai(c,b,vW,n,3.),pow(vec3(.60,.33,.15),vec3(2.2)),smoothstep(.5,.2,c.g)*.5):warnai(c,b,vW,n,uRupa>1.5&&uRupa<3.5?0.:3.);c+=c*uLangit*.1*b;c=bukakan(kabuti(c*uGelap,vW),vW);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
const ALAM = "varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}";
export const gelang = (rangka: THREE.BufferGeometry) => { rangka.computeVertexNormals(); return rangka; };
/** Tanahnya sendiri, satu lembar dari halaman rumah sampai kaki gunung. */
export function bumi() {
  const g = new THREE.RingGeometry(0.01, 118, 84, 46).rotateX(-Math.PI / 2), p = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), q = r < 1 ? 1 : (118 * (r / 118) ** 1.45) / r; p.setXYZ(i, x * q, 0, z * q); p.setY(i, tinggi(x * q, z * q) - 0.004); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: ALAM, fragmentShader: GLSL + LANTAI })); m.renderOrder = -2; return m;
}
/** Air mengalir: tepinya berbuih, tengahnya lebih dalam, dan malam memantulkan langit. */
export const airMengalir = () => new THREE.ShaderMaterial({ uniforms: U, vertexShader: "varying vec2 v;varying vec3 vW;void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: `varying vec2 v;varying vec3 vW;${GLSL}
void main(){float x=v.x*24.,d=abs(v.y-.5)*2.,g=derau(vec2(x*.9-uT*.55,v.y*5.))*.5+derau(vec2(x*2.1-uT*.9,v.y*11.+uT*.1))*.5;
vec3 c=mix(vec3(.06,.36,.46),vec3(.16,.58,.60),smoothstep(.15,.95,d+g*.25));c=mix(c,uLangit,.16+.2*smoothstep(.45,.7,g));
float alir=smoothstep(.70,.73,derau(vec2(x*.8-uT*.8,v.y*15.)))*step(d,.86),buih=smoothstep(.0,.05,d-(.86+.1*sin(x*2.3+uT*.8)*derau(vec2(x*1.7,uT*.3))));
float kilau=smoothstep(.80,.84,derau(vec2(x*7.-uT*1.4,v.y*34.+uT)))*(1.-awanLewat(vW.xz)*2.);c=mix(c,vec3(.86,.97,.95),max(max(alir*.42,buih*.8),kilau*.55));
float b=max(jatuh(vW,vec3(0.,1.,0.)),awanLewat(vW.xz)*.5);float hd=hidupDi(vW);if(uRupa>.5&&hd<0.){float gl=max(max(alir,buih),kilau);if(uRupa<1.5||uRupa>4.5)c=mix(pow(vec3(.17,.29,.47),vec3(2.2)),pow(vec3(.93,.90,.80),vec3(2.2)),gl*.8);else if(uRupa>3.5)c=mix(pow(vec3(.05,.36,.40),vec3(2.2)),pow(vec3(.97,.93,.84),vec3(2.2)),gl);}c=mix(c,c*uTeduh,b*.9);gl_FragColor=vec4(bukakan(kabuti(c*uGelap,vW),vW),1.);
#include <colorspace_fragment>
}` });
/** Rumput dan bunga liar. Warnanya diambil dari tanah di bawahnya, jadi selalu menyatu. */
export function rumputan(tempat: Titik, hemat: boolean) {
  const f: number[] = [], u: number[] = []; for (const [x, z, r, h] of [[0, 0, 0.2, 0.3], [0.1, 0.05, 1.4, 0.24], [-0.09, 0.07, 2.6, 0.2], [0.02, -0.1, 0.9, 0.17]].slice(0, hemat ? 3 : 4)) { const c = Math.cos(r) * 0.042, s = Math.sin(r) * 0.042; f.push(x - c, 0, z - s, x + c, 0, z + s, x + s * 1.3, h, z - c * 1.3); u.push(0, 0, 1); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(f, 3)); g.setAttribute("ujung", new THREE.Float32BufferAttribute(u, 1)); const a = acakan(91), L: number[] = []; for (const [x, z] of tempat) L.push(x, z, a() * 6.28, 0.7 + a() * 0.75); g.setAttribute("letak", new THREE.InstancedBufferAttribute(new Float32Array(L), 4)); g.instanceCount = tempat.length;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `attribute float ujung;attribute vec4 letak;varying float vU;varying vec3 vW;uniform float uT;void main(){float c=cos(letak.z),s=sin(letak.z);vec3 q=position*letak.w;q.xz=mat2(c,s,-s,c)*q.xz;float a=sin(uT*1.6+letak.x*.55+letak.y*.4)*.5+sin(uT*2.9+letak.x*1.7)*.22;q.x+=a*ujung*.13;q.z+=a*ujung*.05;vU=ujung;vW=vec3(letak.x,0.,letak.y);gl_Position=projectionMatrix*viewMatrix*vec4(q+vW,1.);}`, fragmentShader: `varying float vU;varying vec3 vW;${GLSL}
void main(){vec3 c=rumput(vW.xz)*mix(.84,1.3,vU);float b=max(jatuh(vW,vec3(0.,1.,0.)),awanLewat(vW.xz)*.55);c=warnai(c,b,vW,vec3(0.,1.,0.),(uRupa>3.5&&uRupa<4.5)?0.:3.);if((uRupa>.5&&uRupa<1.5||uRupa>4.5))c=mix(c,pow(vec3(.60,.33,.15),vec3(2.2)),vU*.8*step(hidupDi(vW),0.));gl_FragColor=vec4(bukakan(c*uGelap,vW),1.);
#include <colorspace_fragment>
}` })); m.frustumCulled = false; return m;
}
export function bungaan(tempat: Titik) {
  const t = new Tukang(); t.tambah(new THREE.IcosahedronGeometry(0.075, 0), 0xffffff, taruh(0, 0.2, 0), 0, true, 0).tambah(new THREE.ConeGeometry(0.02, 0.2, 3), 0x6fae4e, taruh(0, 0.1, 0), 0, false, 0); const { badan } = t.jadi(), m = new THREE.InstancedMesh(badan, bahan({ vertexColors: true }), tempat.length), a = acakan(17), W = [0xffffff, 0xffd45c, 0xf49ac1, 0xff8f5a].map((x) => new THREE.Color(x));
  tempat.forEach(([x, z], i) => { m.setMatrixAt(i, taruh(x, 0, z, a() * 6, 0.8 + a() * 0.7)); m.setColorAt(i, W[Math.floor(derauKasar(x, z) * 3.99)]); }); m.frustumCulled = false; return m;
}
const derauKasar = (x: number, z: number) => { const s = Math.sin(Math.floor(x / 1.6) * 12.9 + Math.floor(z / 1.6) * 78.2) * 43758.5; return s - Math.floor(s); };
/** Tajuk berdaun: helai kecil mengikuti lengkung tajuk, bergoyang bersama angin. */
export function daunan(P: Array<{ x: number; y: number; z: number; r: number; w: number }>, rapat: number) {
  const n = P.reduce((s, p) => s + Math.round(rapat * p.r * p.r), 0), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0, 0, 0, -0.32, 0.06, 0.5, 0, 0, -0.5, 0, 0, 0.5, 0, 0, 0, 0.32, 0.06], 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  const m = new THREE.InstancedMesh(g, bahan({ side: THREE.DoubleSide }, { goyang: 0.045 }), n), a = acakan(5), d = new THREE.Vector3(), q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1), M = new THREE.Matrix4(), S = new THREE.Vector3(), c = new THREE.Color(), pt = new THREE.Quaternion(); let i = 0;
  for (const p of P) for (let k = 0, j = Math.round(rapat * p.r * p.r); k < j && i < n; k++, i++) { const y = 1 - 1.75 * a(), s = Math.sqrt(1 - Math.min(1, y * y)), t = a() * 6.283; d.set(Math.cos(t) * s, y, Math.sin(t) * s); q.setFromUnitVectors(z, S.copy(d).add(new THREE.Vector3((a() - 0.5) * 0.7, (a() - 0.5) * 0.7, (a() - 0.5) * 0.7)).normalize()).multiply(pt.setFromAxisAngle(z, a() * 6.28)); m.setMatrixAt(i, M.compose(d.multiplyScalar(p.r * (0.98 + a() * 0.12)).add(S.set(p.x, p.y, p.z)), q, new THREE.Vector3().setScalar(0.24 + a() * 0.16))); c.setHex(p.w).offsetHSL((a() - 0.5) * 0.03, 0.02, (y * 0.5 + a() - 0.5) * 0.07); m.setColorAt(i, c); }
  m.frustumCulled = false; return m;
}
/** Pohon, dusun tetangga atau blok kota, dan gunung di kejauhan. */
export function kejauhan(kota: boolean, hemat: boolean) {
  const G = new THREE.Group(), a = acakan(2026), pasang = (t: Tukang, M: THREE.Matrix4[], W: number[] | null, garis = true) => { const { badan, garis: gr } = t.jadi(), m = new THREE.InstancedMesh(badan, bahan({ vertexColors: true }, { jauh: true }), M.length), c = new THREE.Color(); M.forEach((x, i) => { m.setMatrixAt(i, x); if (W) m.setColorAt(i, c.setHex(W[i])); }); m.frustumCulled = false; G.add(m); if (garis) { const l = new THREE.InstancedMesh(gr, bahan({ color: TINTA, side: THREE.BackSide }, { garis: true }), M.length); l.instanceMatrix = m.instanceMatrix; l.frustumCulled = false; G.add(l); } else gr.dispose(); };
  const rumahan: THREE.Matrix4[] = [], pohon: THREE.Matrix4[] = [], teduh: THREE.Matrix4[] = [], WP: number[] = [], isi: Titik = [], sela = (x: number, z: number, j: number) => isi.every(([p, q]) => Math.hypot(p - x, q - z) > j), HIJAU = [0xffffff, 0xe6f2d0, 0xd2ead8, 0xf6f3c4];
  const tanam = (x: number, z: number, s: number) => { const y = tinggi(x, z); pohon.push(taruh(x, y - 0.05, z, a() * 6, s)); WP.push(HIJAU[Math.floor(a() * 4)]); teduh.push(taruh(x - U.uArah.value.x * s, y + 0.03, z - U.uArah.value.z * s, 0, s)); isi.push([x, z]); };
  if (kota) {
    const gedung: THREE.Matrix4[] = [], WG: number[] = [], CAT = [0xf6d5c4, 0xcfe6da, 0xf8e8b8, 0xd9d0ee, 0xf3f0e4, 0xc3dcee];
    for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const x0 = i * 6.4 + 3.2, z0 = j * 6.4 + 3.2; for (const [p, q] of [[-1.25, -1.25], [1.25, -1.25], [-1.25, 1.25], [1.25, 1.25]]) { const x = x0 + p, z = z0 + q, r = Math.hypot(x, z); if (r < 20.5 || r > 62 || kaliDekat(x, z) < 3 || a() < 0.12) continue; const h = 0.8 + a() * a() * (r > 30 ? 6 : 2.4); if (a() < 0.14) { tanam(x, z, 0.9); continue; } gedung.push(new THREE.Matrix4().makeScale(1.8 + a() * 0.5, h, 1.8 + a() * 0.5).setPosition(x, tinggi(x, z) - 0.1, z)); WG.push(CAT[Math.floor(a() * 6)]); } }
    const t = new Tukang(); t.tambah(new THREE.BoxGeometry(1, 1, 1), 0xffffff, taruh(0, 0.5, 0), 0, false, 0, 7); pasang(t, gedung, WG, false);
  } else {
    const t = new Tukang(); t.kotak(1.7, 0.95, 1.3, 0xf6ead2, 0, 0, 0).tambah(pelana(2.15, 0.72, 1.85, 0.1), 0xc9603c, taruh(0, 0.92, 0), 0.05).kotak(0.34, 0.6, 0.05, 0x7a4a34, 0.3, 0, 0.66, 0, 0).kotak(0.4, 0.32, 0.05, 0x55799e, -0.4, 0.36, 0.66, 0, 0);
    for (const [x, z, n] of [[-25, -17, 9], [22, -20, 8], [27, 12, 9], [-27, 24, 8], [18, 34, 7], [-6, 33, 6], [-40, -20, 9], [41, -16, 8], [9, -40, 8], [-46, 6, 8], [48, 20, 8]]) for (let i = 0, k = 0; i < n && k < 60; k++) { const u = x + (a() - 0.5) * 11, v = z + (a() - 0.5) * 8; if (Math.hypot(u, v) < 19 || kaliDekat(u, v) < 2.6 || !sela(u, v, 2.4)) continue; i++; isi.push([u, v]); rumahan.push(taruh(u, tinggi(u, v) - 0.05, v, (a() - 0.5) * 0.9, 1)); if (a() < 0.75) { const p = u + 1.5 + a(), q = v - 1 - a(); if (Math.hypot(p, q) > 18 && kaliDekat(p, q) > 2) tanam(p, q, 0.75 + a() * 0.5); } }
    pasang(t, rumahan, null);
  }
  for (let i = 0, k = 0; i < (hemat ? 70 : 170) && k < 1500; k++) { const r = 17.5 + a() ** 0.8 * 48, s = a() * 6.283, x = Math.cos(s) * r, z = Math.sin(s) * r; if (derauKasar(x / 4.5, z / 4.5) < 0.62 || kaliDekat(x, z) < 1.9 || !sela(x, z, 1.25)) continue; i++; tanam(x, z, 0.7 + a() * 0.65); }
  const p = new Tukang(); p.tabung(0.09, 0.14, 0.8, 0x8a6547, 0, 0, 0, 5, 0.03); for (const [x, y, z, r, w] of [[0, 1.35, 0, 0.82, 0x4f9d55], [0.45, 1.1, 0.2, 0.52, 0x66b45c], [0, 1.85, 0, 0.5, 0x79c266]] as const) p.tambah(new THREE.IcosahedronGeometry(r, hemat && r < 0.8 ? 0 : 1), w, taruh(x, y, z), hemat && r < 0.8 ? 0 : 0.05, true, 0.14); pasang(p, pohon, WP);
  const bt = new THREE.InstancedMesh(new THREE.CircleGeometry(1.05, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x24406b, transparent: true, opacity: 0.2, depthWrite: false }), teduh.length); teduh.forEach((x, i) => bt.setMatrixAt(i, x)); bt.frustumCulled = false; bt.renderOrder = -1; G.add(bt);
  if (!kota) { const g = new Tukang(); for (const [x, z, r, h] of [[-30, -112, 52, 40], [38, -122, 44, 29], [-104, -52, 40, 24], [108, -40, 42, 26]]) { const q = new THREE.ConeGeometry(r, h, 26, 7), v = q.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < v.count; i++) { const u = (v.getY(i) + h / 2) / h, s = Math.atan2(v.getZ(i), v.getX(i)), k = (u ** 1.5 * 0.42 + (1 - u) * 0.12) * -1 + 1 + Math.sin(s * 9) * 0.05 * (1 - u); v.setX(i, v.getX(i) * k); v.setZ(i, v.getZ(i) * k); if (u > 0.97) v.setY(i, h / 2 - 1.6); } g.tambah(q, 0x5f86a8, taruh(x, h / 2 - 2, z), 0, true, 0); } const { badan, garis } = g.jadi(); garis.dispose(); const m = new THREE.Mesh(badan, new THREE.ShaderMaterial({ uniforms: U, vertexShader: ALAM, fragmentShader: `varying vec3 vW,vN;${GLSL}void main(){float t=smoothstep(-.1,.7,dot(normalize(vN),uArah));vec3 c=mix(vec3(.13,.25,.42),vec3(.30,.47,.52),t);c=mix(uKabut,c*mix(1.,.45,uMalam),smoothstep(-2.,22.,vW.y)*.62);gl_FragColor=vec4(bukakan(c,vW),1.);\n#include <colorspace_fragment>\n}` })); G.add(m); }
  return G;
}
/** Asap dapur di pagi hari, dan angin yang kadang lewat sebagai guratan putih. */
export class Udara {
  readonly g = new THREE.Group(); private asap: THREE.Points; private angin: THREE.Mesh[] = []; private kunang: THREE.Points;
  constructor(tungku: Array<[number, number, number]>, tx: THREE.Texture, hemat: boolean) {
    const as = new THREE.BufferGeometry(), nA = tungku.length * 9; as.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(nA * 3), 3)); as.setAttribute("umur", new THREE.Float32BufferAttribute(Float32Array.from({ length: nA }, (_, i) => (i % 9) / 9), 1));
    this.asap = new THREE.Points(as, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.uT, m: { value: tx }, g: U.uGelap }, vertexShader: "uniform float t;attribute float umur;varying float a;void main(){float u=fract(t*.1+umur);vec3 q=position+vec3(u*u*1.9+sin(t+umur*18.)*.12*u,u*3.1,-u*.5);a=smoothstep(0.,.12,u)*(1.-u)*.5;vec4 w=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*w;gl_PointSize=min(90.,(500.+u*1500.)/-w.z);}", fragmentShader: "uniform sampler2D m;uniform vec3 g;varying float a;void main(){gl_FragColor=vec4(mix(g,vec3(1.),.3),a*texture2D(m,gl_PointCoord).a);}" }));
    const ap = as.getAttribute("position"); tungku.forEach(([x, y, z], i) => { for (let k = 0; k < 9; k++) ap.setXYZ(i * 9 + k, x, y, z); }); this.asap.frustumCulled = false; this.asap.renderOrder = 2; this.g.add(this.asap);
    for (let i = 0; i < 4; i++) { const n = 34, f: number[] = [], u: number[] = [], id: number[] = [], z0 = -9 + i * 6.2, y0 = 4.4 + (i % 2) * 1.6; for (let k = 0; k <= n; k++) { const t = k / n, x = -13 + t * 25, z = z0 + Math.sin(t * 5 + i) * 1.3, y = y0 + Math.sin(t * 7 + i * 2) * 0.5 + (i === 1 ? Math.max(0, 1 - Math.abs(t - 0.6) * 9) * 1.3 : 0); f.push(x, y, z, x, y, z); u.push(t, -1, t, 1); if (k < n) id.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(f, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(id); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { p: { value: 0 } }, vertexShader: "varying float a;uniform float p;void main(){float d=abs(uv.x-(p*1.6-.3));a=1.-smoothstep(.0,.26,d);vec3 q=position;q.z+=uv.y*.05*a;q.y+=uv.y*.03*a;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}", fragmentShader: "varying float a;void main(){gl_FragColor=vec4(1.,1.,1.,a*.8);}" })); m.frustumCulled = false; m.renderOrder = 3; this.angin.push(m); this.g.add(m); }
    const a = acakan(33), v: number[] = []; for (let i = 0; i < (hemat ? 46 : 90); i++) { const r = 3 + a() * 11, s = a() * 6.28; v.push(Math.cos(s) * r, 0.5 + a() * 1.6, Math.sin(s) * r); } const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    this.kunang = new THREE.Points(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: U.uT, m: { value: tx } }, vertexShader: "uniform float t;varying float a;void main(){vec3 q=position;q.x+=sin(t*.4+q.z*3.)*.7;q.y+=sin(t*.7+q.x*2.)*.3;q.z+=cos(t*.35+q.y*5.)*.7;a=smoothstep(.1,.9,sin(t*1.6+position.x*9.+position.z*5.)*.5+.5);vec4 w=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*w;gl_PointSize=min(26.,420./-w.z);}", fragmentShader: "uniform sampler2D m;varying float a;void main(){gl_FragColor=vec4(vec3(.85,1.,.42)*a,1.)*texture2D(m,gl_PointCoord).a;}" })); this.kunang.frustumCulled = false; this.g.add(this.kunang);
  }
  gerak(ms: number, diam: boolean, malam: boolean) {
    this.kunang.visible = malam; const t = diam ? 4 : ms / 1000; 
    this.angin.forEach((m, i) => { const u = (t / 9 + i * 0.27) % 1, p = u * 2.6; m.visible = !diam && !malam && p < 1; (m.material as THREE.ShaderMaterial).uniforms.p.value = p; });
  }
}

// Cahaya kampung: satu matahari untuk semua benda. Bayangannya direkam sekali ke peta kedalaman, lalu hanya dibaca saat menggambar, jadi tetap ringan di HP.
// Warna bayangan ungu kebiruan dan serat bahan (genteng, ijuk, papan, seng) dihitung di sini. Rujukan rasa: folio-2025 Bruno Simon.
import * as THREE from "three";

const warna = (h: number) => ({ value: new THREE.Color(h) });
export const U = {
  uT: { value: 0 }, uBuka: { value: 999 }, uPusat: { value: new THREE.Vector2() }, uArah: { value: new THREE.Vector3(0.45, 0.8, 0.35).normalize() }, uTeduh: warna(0xffffff), uGelap: warna(0xffffff), uKabut: warna(0xffffff), uKertas: warna(0xffffff), uLangit: warna(0xffffff),
  uMalam: { value: 0 }, uPeta: { value: null as THREE.Texture | null }, uMb: { value: new THREE.Matrix4() }, uTitik: { value: 1 / 2048 }, uR1: warna(0x8fc255), uR2: warna(0xb4d569), uR3: warna(0x6fae4e), uKota: { value: 0 }, /** 0 lengkap, 1 bayangan sekali baca, 2 tanpa bayangan awan. */ uHemat: { value: 0 }, uRupa: { value: 0 }, uGaris: warna(0x22304a), /** Tempat yang warnanya sudah hidup: x, z, jari-jari. */ uHidup: { value: Array.from({ length: 16 }, () => new THREE.Vector3()) },
};
type Jam = { arah: [number, number, number]; teduh: number; kabut: number; kertas: number; langit: number };
/** Matahari rendah di pagi dan sore supaya bayangannya panjang; bulan di malam hari. */
export const JAM: Record<"pagi" | "siang" | "sore" | "malam", Jam> = {
  pagi: { arah: [-0.78, 0.72, 0.3], teduh: 0xa3aee6, kabut: 0xffe2cd, kertas: 0xfff4e2, langit: 0xffe9d8 },
  siang: { arah: [0.52, 0.9, 0.28], teduh: 0x9fb0e6, kabut: 0xcdeaf4, kertas: 0xfaf3e3, langit: 0xd6f0fb },
  sore: { arah: [0.86, 0.6, 0.24], teduh: 0xb79ad2, kabut: 0xffc9a0, kertas: 0xffe9d0, langit: 0xffd9b0 },
  malam: { arah: [-0.5, 0.85, 0.25], teduh: 0x9aa0dd, kabut: 0x2c3f78, kertas: 0x3a4a7e, langit: 0x8fa6ea },
};
/** Dipakai bersama oleh semua bahan: derau, bayangan, warna rumput, kabut, dan tinta yang belum berwarna. */
export const GLSL = /* glsl */ `
uniform vec3 uGaris;uniform vec3 uHidup[16];uniform float uRupa,uHemat,uT,uBuka,uTitik,uMalam,uKota;uniform vec2 uPusat;uniform vec3 uArah,uTeduh,uGelap,uKabut,uKertas,uLangit,uR1,uR2,uR3;uniform highp sampler2D uPeta;uniform mat4 uMb;
float acak(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float derau(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(acak(i),acak(i+vec2(1.,0.)),f.x),mix(acak(i+vec2(0.,1.)),acak(i+vec2(1.)),f.x),f.y);}
float awanLewat(vec2 p){if(uMalam>.5||uHemat>1.5)return 0.;vec2 q=p*.052+vec2(uT*.022,uT*.009);return smoothstep(.53,.66,derau(q)*.68+derau(q*2.7+4.)*.32)*(1.-uMalam);}
float jatuh(vec3 w,vec3 n){vec3 c=(uMb*vec4(w+n*.05,1.)).xyz*.5+.5;if(c.x<.002||c.y<.002||c.x>.998||c.y>.998)return 0.;float z=c.z-.0012,s=0.;if(uHemat>.5)return step(texture2D(uPeta,c.xy).r,z);
 for(int i=0;i<4;i++){vec2 d=vec2(i<2?-.7:.7,(i==0||i==2)?-.7:.7)*uTitik;s+=step(texture2D(uPeta,c.xy+d).r,z);}return s*.25;}
vec3 rumput(vec2 p){float a=derau(p*.42),b=derau(p*1.9+7.);vec3 c=mix(uR1,uR2,smoothstep(.42,.6,a+b*.16));return mix(c,uR3,smoothstep(.6,.72,derau(p*.31+19.)+b*.12)*.75);}
/** Cara mewarnai seluruh dunia: 0 sekarang, 1 batik tulis, 2 sungging lukisan kaca, 3 cat air, 4 cetak saring. */
vec3 sr(float r,float g,float b){return pow(vec3(r,g,b),vec3(2.2));}
/** Lebih dari nol: tempat ini sudah ditolong, warnanya kembali. */
float hidupDi(vec3 w){float h=-9.;if(uRupa>.5&&uRupa<1.5||uRupa>4.5){float g=derau(w.xz*1.7)*.7;for(int i=0;i<16;i++){if(uHidup[i].z>.01)h=max(h,uHidup[i].z-distance(w.xz,uHidup[i].xy)-g);}}return h;}
vec3 warnai(vec3 c,float b,vec3 w,vec3 n,float p){
 vec3 asli=mix(c*1.04,c*uTeduh,b);if(uRupa<.5)return asli;
 float hidup=hidupDi(w);if(hidup>.1)return asli;
 vec3 s=normalize(cross(vec3(0.,1.,0.),n)+vec3(1e-4,0.,0.));vec2 q=abs(n.y)>.75?w.xz:vec2(dot(w,s),w.y/max(.3,length(n.xz)));float lb=max(fwidth(q.x),fwidth(q.y)),dekat=1.-smoothstep(.03,.085,lb);
 float L=pow(dot(c,vec3(.3,.59,.11)),.4545),hijau=step(c.r*1.03,max(c.g,c.b)),pudar=step(max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)),.22*max(c.r,max(c.g,c.b)));
 if(uRupa<1.5||uRupa>4.5){bool pesisir=uRupa>4.5;
  vec3 mori=sr(.965,.915,.80),sogaM=sr(.80,.56,.30),soga=sr(.60,.33,.15),sogaT=sr(.29,.14,.08),nilaM=sr(.50,.63,.72),nila=sr(.17,.29,.47),nilaT=sr(.08,.13,.25);
  vec3 d,t;if(p>2.5&&p<3.5){d=mori;t=sogaM;}else if(pudar>.5&&L>.55){d=mori;t=nila;}else if(hijau>.5){d=mix(nila,nilaM,smoothstep(.45,.85,L));t=nilaT;}else{d=mix(soga,sogaM,smoothstep(.5,.86,L));t=sogaT;}
  if(pesisir&&!(p>2.5&&p<3.5)&&!(pudar>.5&&L>.55)){
   if(hijau>.5){if(c.b>c.g*.8){d=mix(sr(.10,.33,.50),sr(.42,.67,.76),smoothstep(.45,.85,L));t=nilaT;}else{d=mix(sr(.13,.42,.34),sr(.50,.68,.40),smoothstep(.45,.85,L));t=sr(.05,.22,.20);}}
   else if(c.g>c.r*.42){d=mix(sr(.80,.55,.28),sr(.95,.76,.36),smoothstep(.6,.85,L));t=soga;}
   else if(L>.72){d=sr(.91,.62,.56);t=sr(.62,.16,.16);}
   else{d=mix(sr(.58,.13,.13),sr(.80,.24,.18),smoothstep(.3,.62,L));t=sr(.28,.05,.09);}}
  vec2 g=q/.13;g.x+=mod(floor(g.y),2.)*.5;float r=length(fract(g)-.5),cecek=1.-smoothstep(.2,.2+lb*9.,r),sawut=1.-smoothstep(.16,.16+lb*10.,abs(fract((q.x+q.y)/.115)-.5));
  float isen=p>2.5&&p<3.5?cecek:max(cecek*step(b,.6),sawut*step(.6,b));float k=mix(b*.34,isen*(.12+.75*b),dekat);
  if(p>2.5&&p<3.5)k=max(k,b*.42);
  return mix(mix(d,t,k),sr(.98,.74,.20),smoothstep(-.12,-.08,hidup));}
 if(uRupa<2.5){
  float u=clamp(.62+.3*dot(n,uArah)-b*.62+(derau(q*.62+n.xz*9.)-.5)*.62,0.,.999)*6.,f=floor(u),m=fract(u),l=fwidth(u);
  vec3 tua=pow(c,vec3(1.45))*vec3(.42,.46,.62),muda=mix(c,vec3(1.),.62);c=pow(c,vec3(1.12));vec3 h=f<3.?mix(tua,c,f/3.):mix(c,muda,(f-3.)/2.4);
  return mix(mix(h,vec3(1.,.97,.86),.55),h,smoothstep(.03,.06+l*1.4,m));}
 if(uRupa<3.5){
  float a=derau(q*.8),e=derau(q*2.7+5.),g=acak(floor(gl_FragCoord.xy*.7));vec3 a1=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.74);a1=mix(a1,vec3(1.,.96,.88),.16+.2*a);
  a1*=mix(vec3(1.),vec3(.60,.63,.84),smoothstep(.15,.85,b+(e-.5)*.35));float tepi=1.-smoothstep(0.,.045,abs(a*.7+e*.3-.5));return a1*(1.-tepi*.1)*(.95+.07*g);}
 vec3 kertas=sr(.97,.93,.84),merah=sr(.90,.31,.19),toska=sr(.05,.36,.40),kuning=sr(.98,.75,.22),lumut=sr(.36,.60,.33);
 vec3 d=p>2.5&&p<3.5?mix(kertas,kuning,.0):pudar>.5?(L>.5?kertas:toska):hijau>.5?(c.b>c.r*1.25?mix(toska,kertas,.35):lumut):(c.g>c.r*.45?kuning:merah);
 vec2 g=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/6.;float tt=length(fract(g)-.5),tik=1.-smoothstep(b*.5-.06,b*.5+.06,tt);if(p>2.5&&p<3.5)d=mix(d,lumut,1.-smoothstep(.16,.24,length(fract(g*.5+.25)-.5)));
 return mix(d,toska,tik*step(.05,b));}
vec3 kabuti(vec3 c,vec3 w){float r=length(w.xz);c=mix(c,uKabut,smoothstep(26.,82.,r)*.94);if(r<36.)return c;
 // Tepi dunia: awan mega mendung khas Cirebon, tujuh gradasi, lengkungnya bertemu lancip.
 float a=atan(w.z,w.x)+uT*.0016,k=(r-49.+abs(sin(a*7.+.6))*6.4+abs(sin(a*17.+1.9))*2.6*abs(sin(a*7.+.6)))/2.5;if(k<0.)return c;
 float t=min(floor(k),6.),f=fract(k),l=fwidth(k);vec3 q=mix(mix(uLangit,vec3(1.),.7*(1.-uMalam)),uLangit*mix(vec3(.30,.55,.84),vec3(.10,.13,.34),uMalam),t/6.);
 return mix(mix(vec3(1.),uLangit*.6,uMalam),q,k>7.?1.:smoothstep(.08,.09+l*1.2,f));}
vec3 bukakan(vec3 c,vec3 w){if(uBuka>900.)return c;float d=length(w.xz-uPusat)+derau(w.xz*.7)*2.2+w.y*.3,k=uBuka-d;if(k>1.2)return c;float l=dot(c,vec3(.3,.55,.15));vec3 q=uKertas*mix(.82,1.,smoothstep(.0,.45,l));return mix(mix(q,c,step(0.,k)),vec3(1.,.72,.16),(1.-smoothstep(.0,1.2,abs(k)))*.9);}
`;
const POLA = /* glsl */ `
vec3 serat(vec3 c,vec3 w,vec3 n,float p){
 if(p<.5)return c;
 vec3 s=normalize(cross(vec3(0.,1.,0.),n)+vec3(1e-4,0.,0.));float u=dot(w,s),t=max(.25,length(n.xz)),v=w.y/t,lebar=fwidth(u)+fwidth(v),jelas=1.-smoothstep(.05,.16,lebar);
 if(p<1.5){float b=floor(v/.2),g=u/.2+mod(b,2.)*.5,x=fract(g)-.5,y=fract(v/.2),e=y-(.2-.62*x*x);float gl=1.-smoothstep(0.,.16,e),beda=acak(vec2(floor(g),b));return c*mix(1.,mix(1.05,.72,gl)*(.9+.2*beda),jelas)*(.96+.1*derau(w.xz*.8));}
 if(p<2.5){float h=derau(vec2(u*17.,v*1.6)),b=fract(v*1.7+h*.3);return c*mix(1.,.8+.34*h-.16*smoothstep(.86,1.,b),jelas);}
 if(p<3.5)return n.y>.6?rumput(w.xz):c;
 if(p<4.5){float h=derau(w.xz*3.3+w.y*4.1);return c*mix(vec3(.84,.92,.98),vec3(1.14,1.09,.86),smoothstep(.35,.62,h));}
 if(p<5.5){if(abs(n.y)>.6){u=w.x;v=w.z;}float g=u/.17,k=floor(g);return c*mix(1.,(.9+.18*acak(vec2(k,3.)))*(1.-.22*smoothstep(.38,.5,abs(fract(g)-.5)))*(.95+.1*derau(vec2(u*3.,v*14.))),jelas);}
 if(p<6.5){float g=sin(u*32.);return c*mix(1.,.93+.1*g,1.-smoothstep(.03,.1,fwidth(u)));}
 if(p<7.5){float a=fract(u/.62),b=fract(w.y/.78);float j=step(.24,a)*step(a,.76)*step(.3,b)*step(b,.74)*(1.-step(.5,abs(n.y)));float nyala=step(.45,acak(floor(vec2(u/.62,w.y/.78))+floor(w.xz*.2)));return mix(c,mix(vec3(.18,.3,.44),vec3(1.,.7,.28),uMalam*nyala),j*jelas);}
 if(p<8.5)return mix(c,vec3(1.25,.82,.36),uMalam);
 return c;}
`;
const PUNCAK = "attribute float pola;varying vec3 vW,vN;varying float vP;uniform float uT;\n", TEMPAT = /* glsl */ `
vP=pola;vec4 wq=vec4(transformed,1.);vec3 nq=length(normal)<.1?vec3(0.,1.,0.):normal;
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;nq=mat3(instanceMatrix)*nq;
#endif
wq=modelMatrix*wq;vW=wq.xyz;vN=normalize(mat3(modelMatrix)*nq);
#include <project_vertex>
#ifdef GOYANG
{float g=sin(uT*1.7+vW.x*.9+vW.z*.6)*.5+sin(uT*3.1+vW.x*2.3)*.25;gl_Position=projectionMatrix*viewMatrix*vec4(vW+vec3(g,g*.25,g*.4)*GOYANG,1.);}
#endif
`;
type Opsi = { garis?: boolean; goyang?: number; jauh?: boolean };
/** Bahan dasar yang diterangi matahari kampung. Garis tinta hanya ikut kabut dan proses pewarnaan. */
export function bahan(o: THREE.MeshBasicMaterialParameters = {}, { garis = false, goyang = 0, jauh = false }: Opsi = {}) {
  const m = new THREE.MeshBasicMaterial(o), kunci = `sulu-${garis}-${goyang}-${jauh}`; if (goyang) m.defines = { GOYANG: goyang.toFixed(3) }; m.customProgramCacheKey = () => kunci;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${PUNCAK}`).replace("#include <project_vertex>", TEMPAT);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vW,vN;varying float vP;\n${GLSL}${POLA}`).replace("#include <alphatest_fragment>", garis ? "if(uRupa>2.5&&uRupa<3.5)discard;if(uRupa>.5)diffuseColor.rgb=uGaris*uGelap;diffuseColor.rgb=mix(diffuseColor.rgb,uKabut,smoothstep(20.,64.,length(vW.xz))*.9);" : `
{vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=serat(diffuseColor.rgb,vW,n,vP);float t=dot(n,uArah);
float inti=1.-smoothstep(.02,.16,t),sebagian=(1.-smoothstep(.42,.6,t))*.34,b=max(max(inti,sebagian),${jauh ? "0." : "jatuh(vW,n)"});b=max(b,awanLewat(vW.xz)*.55);
if(vP>7.5&&vP<8.5)b*=1.-uMalam;
c=warnai(c,b,vW,n,vP);if(uRupa<.5&&abs(n.y)<.5)c*=mix(.8,1.,smoothstep(0.,.55,vW.y));c+=c*uLangit*.1*max(0.,n.y)*b;
diffuseColor.rgb=bukakan(kabuti(c,vW),vW);}`);
  };
  return m;
}
/** Kamera matahari: memotret kampung dari arah cahaya, sekali tiap ada yang berubah. Benda yang berbayang ada di lapis 1. */
export class Matahari {
  private k = new THREE.OrthographicCamera(-19, 19, 19, -19, 1, 70); private t: THREE.WebGLRenderTarget; private m = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }); basi = true;
  constructor(sisi: number) { this.t = new THREE.WebGLRenderTarget(sisi, sisi, { depthTexture: new THREE.DepthTexture(sisi, sisi, THREE.UnsignedIntType) }); this.k.layers.set(1); U.uPeta.value = this.t.depthTexture; U.uTitik.value = 1 / sisi; }
  atur(w: keyof typeof JAM) { const j = JAM[w]; U.uArah.value.set(...j.arah).normalize(); U.uTeduh.value.setHex(j.teduh); U.uKabut.value.setHex(j.kabut); U.uKertas.value.setHex(j.kertas); U.uLangit.value.setHex(j.langit); U.uMalam.value = w === "malam" ? 1 : 0; this.basi = true; }
  rekam(r: THREE.WebGLRenderer, s: THREE.Scene) {
    if (!this.basi) return; this.basi = false; U.uPeta.value = null; this.k.position.copy(U.uArah.value).multiplyScalar(36); this.k.lookAt(0, 0, 0); this.k.updateMatrixWorld(); U.uMb.value.multiplyMatrices(this.k.projectionMatrix, this.k.matrixWorldInverse);
    s.overrideMaterial = this.m; r.setRenderTarget(this.t); r.clear(); r.render(s, this.k); r.setRenderTarget(null); s.overrideMaterial = null; U.uPeta.value = this.t.depthTexture;
  }
  buang() { this.t.depthTexture?.dispose(); this.t.dispose(); this.m.dispose(); }
}

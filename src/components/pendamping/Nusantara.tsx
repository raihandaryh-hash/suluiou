// Indonesia dari langit malam: satu titik satu desa atau kelurahan. Kamera bisa melayang, lalu turun ke satu kabupaten dan satu desa.
// WebGL tanpa pustaka tambahan; di peramban tanpa WebGL dipakai kanvas biasa yang hanya digambar ulang saat kamera bergerak.
import { useEffect, useRef, useState } from "react";
import { muatTitik, type Titik } from "@/lib/tempat";

export interface Sorot { kab?: string; desa?: number }
export interface Nyala { kab: string; n: number; aku?: boolean }
type Kamera = { x: number; y: number; z: number };
const BUJUR = 48, LINTANG = 19;
const V = `attribute vec2 a;attribute float p;attribute float i;uniform vec3 k;uniform vec2 l;uniform float d,t,s;uniform vec2 r;uniform float o;varying float c;varying float m;
void main(){vec2 q=(a*vec2(${BUJUR}.,${LINTANG}.)-k.xy)*k.z;gl_Position=vec4(q*2./l,0.,1.);float b=1.0+max(0.,p*6.375-2.7)*.62;float dalam=step(r.x,i)*step(i,r.y);m=step(abs(i-o),.5);
gl_PointSize=d*b*s*(1.+dalam*.25+m*1.6);c=(.34+.1*sin(t*.9+i*1.7))*(1.+dalam*1.5)+m;}`;
const F = `precision mediump float;varying float c;varying float m;uniform float redup;uniform float dingin;void main(){vec2 u=gl_PointCoord*2.-1.;float j=dot(u,u);if(j>1.)discard;float a=pow(1.-j,2.2);vec3 w=mix(mix(vec3(1.,.72,.36),vec3(.42,.56,.74),dingin),vec3(1.,.74,.26),m);gl_FragColor=vec4(w*a*c*redup,a*c*redup);}`;

function rentang(T: Titik, s?: Sorot): [number, number, number] {
  const r = s?.kab ? T.mulai[s.kab] : undefined;
  return r ? [r[0], r[1] - 1, s?.desa === undefined ? -9 : r[0] + s.desa] : [-9, -9, -9];
}
export const tengah = (T: Titik, kab: string) => {
  const r = T.mulai[kab]; if (!r) return null;
  let x = 0, y = 0, x0 = 1, x1 = 0, y0 = 1, y1 = 0;
  for (let i = r[0]; i < r[1]; i++) { const a = T.x[i] / 65535, b = T.y[i] / 65535; x += a; y += b; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
  const n = r[1] - r[0];
  return { x: (x / n) * BUJUR, y: (y / n) * LINTANG, lebar: Math.max(0.12, (x1 - x0) * BUJUR), tinggi: Math.max(0.12, (y1 - y0) * LINTANG) };
};
/** `layang`: kamera menyusuri Nusantara pelan-pelan. `nyala`: daerah yang sudah punya perbuatan. */
export function Nusantara({ sorot, nyala, layang, dingin, redup = 1, label, className, onSiap }: { sorot?: Sorot; nyala?: Nyala[]; layang?: boolean; dingin?: boolean; redup?: number; label: string; className?: string; onSiap?: () => void }) {
  const el = useRef<HTMLCanvasElement>(null), atas = useRef<HTMLCanvasElement>(null), mau = useRef({ sorot, nyala, layang, redup, dingin }), [T, setT] = useState<Titik | null>(null), siap = useRef(onSiap);
  mau.current = { sorot, nyala, layang, redup, dingin }; siap.current = onSiap;
  // Hiasan beranda dilewati bila siswa menyalakan hemat data atau jaringannya 2G; di kampung petanya tetap dimuat karena dipakai memilih desa.
  useEffect(() => { const j = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection; if (mau.current.layang && (j?.saveData || /2g/.test(j?.effectiveType ?? ""))) return; let h = true; muatTitik().then((x) => { if (h) setT(x); }, () => { /* langitnya kosong, isinya tetap terbaca */ }); return () => { h = false; }; }, []);
  useEffect(() => {
    const c = el.current, c2 = atas.current; if (!T || !c || !c2) return;
    const diam = window.matchMedia("(prefers-reduced-motion: reduce)").matches, g2 = c2.getContext("2d")!, gl = c.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
    const g = gl ? null : c.getContext("2d");
    let W = 0, H = 0, d = 1, raf = 0, u: Record<string, WebGLUniformLocation | null> = {}, lama = "", tibaDi = "";
    if (gl) {
      const buat = (j: number, s: string) => { const x = gl.createShader(j)!; gl.shaderSource(x, s); gl.compileShader(x); return x; };
      const p = gl.createProgram()!; gl.attachShader(p, buat(gl.VERTEX_SHADER, V)); gl.attachShader(p, buat(gl.FRAGMENT_SHADER, F)); gl.linkProgram(p); gl.useProgram(p);
      const isi = (nama: string, data: BufferSource, n: number, jenis: number, normal: boolean) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); const a = gl.getAttribLocation(p, nama); if (a < 0) return; gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, jenis, normal, 0, 0); };
      const xy = new Uint16Array(T.n * 2), no = new Float32Array(T.n); for (let i = 0; i < T.n; i++) { xy[i * 2] = T.x[i]; xy[i * 2 + 1] = T.y[i]; no[i] = i; }
      isi("a", xy, 2, gl.UNSIGNED_SHORT, true); isi("p", T.p as unknown as BufferSource, 1, gl.UNSIGNED_BYTE, true); isi("i", no, 1, gl.FLOAT, false);
      u = Object.fromEntries(["k", "l", "d", "t", "s", "r", "o", "redup", "dingin"].map((x) => [x, gl.getUniformLocation(p, x)])); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
    }
    const ukur = () => { d = Math.min(2, window.devicePixelRatio || 1); W = c.clientWidth; H = c.clientHeight; c.width = c2.width = W * d; c.height = c2.height = H * d; gl?.viewport(0, 0, c.width, c.height); g2.setTransform(d, 0, 0, d, 0, 0); g?.setTransform(d, 0, 0, d, 0, 0); lama = ""; };
    const utuh = (): Kamera => ({ x: 24, y: 9.4, z: Math.min(W / 47, H / 17) });
    const tuju = (ms: number): Kamera => {
      const s = mau.current.sorot, m = s?.kab ? tengah(T, s.kab) : null;
      if (m && s?.desa !== undefined) { const i = T.mulai[s.kab!][0] + s.desa; return { x: (T.x[i] / 65535) * BUJUR, y: (T.y[i] / 65535) * LINTANG, z: Math.max(1500, 3 * Math.min((W * 0.8) / m.lebar, (H * 0.8) / m.tinggi)) }; }
      if (m) return { x: m.x, y: m.y, z: Math.min((W * 0.78) / m.lebar, (H * 0.78) / m.tinggi) };
      const a = utuh(); if (!mau.current.layang || diam || W > H * 2.3) return a;
      // Layar tegak: Jawa sampai Papua tidak muat dengan jelas, jadi kamera menyusurinya bolak-balik.
      const z = H / 17.5, sisi = W / 2 / z; return { x: 24 - Math.cos(ms / 26000) * Math.max(0, 23.5 - sisi), y: 9.4, z };
    };
    let k: Kamera | null = null, tadi = 0;
    const lukis = (ms: number) => {
      const a = tuju(ms); if (!k) k = { ...a };
      const laju = diam ? 1 : 1 - Math.exp(-Math.min(60, ms - tadi || 16) / 480), jauh = Math.abs(Math.log(a.z / k.z));
      // Bergeser dulu, turun kemudian: tujuan tetap di tengah pandangan selama turun.
      const geser = 1 - (1 - laju) ** (1 + jauh * 0.9); k.x += (a.x - k.x) * geser; k.y += (a.y - k.y) * geser; k.z *= Math.exp(Math.log(a.z / k.z) * laju * (Math.hypot(a.x - k.x, a.y - k.y) * k.z > W ? 0.35 : 1));
      tadi = ms;
      const s = Math.min(9, Math.max(1.55, (k.z / 8) ** 0.42)), [r0, r1, o] = rentang(T, mau.current.sorot);
      if (gl) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(u.k, k.x, k.y, k.z); gl.uniform2f(u.l, W, H); gl.uniform1f(u.d, d); gl.uniform1f(u.t, diam ? 0 : ms / 1000); gl.uniform1f(u.s, s); gl.uniform2f(u.r, r0, r1); gl.uniform1f(u.o, o); gl.uniform1f(u.redup, mau.current.redup * Math.min(1, 0.42 + 0.2 * Math.max(0, Math.log(k.z / 8)))); gl.uniform1f(u.dingin, mau.current.dingin ? 1 : 0); gl.drawArrays(gl.POINTS, 0, T.n); }
      else if (g) { const kunci = `${k.x.toFixed(2)},${k.y.toFixed(2)},${k.z.toFixed(1)}`; if (kunci !== lama) { lama = kunci; g.clearRect(0, 0, W, H); g.fillStyle = `rgba(255,218,160,${0.55 * mau.current.redup})`; const b = Math.max(0.8, s * 0.8); for (let i = 0; i < T.n; i++) { const x = ((T.x[i] / 65535) * BUJUR - k.x) * k.z + W / 2, y = H / 2 - ((T.y[i] / 65535) * LINTANG - k.y) * k.z; if (x > 0 && x < W && y > 0 && y < H) g.fillRect(x, y, b, b); } } }
      g2.clearRect(0, 0, W, H);
      for (const q of mau.current.nyala ?? []) { const m = tengah(T, q.kab); if (!m) continue; const x = (m.x - k.x) * k.z + W / 2, y = H / 2 - (m.y - k.y) * k.z, j = (q.aku ? 30 : 15 + Math.min(16, Math.log2(1 + q.n) * 4)) * (diam ? 1 : 1 + 0.08 * Math.sin(ms / 700 + m.x)), w = g2.createRadialGradient(x, y, 0, x, y, j); w.addColorStop(0, "rgba(255,240,205,1)"); w.addColorStop(0.18, "rgba(244,185,66,.95)"); w.addColorStop(0.42, "rgba(240,180,60,.25)"); w.addColorStop(1, "rgba(240,180,60,0)"); g2.fillStyle = w; g2.fillRect(x - j, y - j, 2 * j, 2 * j); }
      const id = JSON.stringify(mau.current.sorot ?? null); if (jauh < 0.06 && Math.hypot(a.x - k.x, a.y - k.y) * k.z < 6 && tibaDi !== id) { tibaDi = id; siap.current?.(); }
      raf = requestAnimationFrame(lukis);
    };
    const mulai = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(lukis); };
    ukur(); mulai(); const ro = new ResizeObserver(ukur); ro.observe(c); document.addEventListener("visibilitychange", mulai);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener("visibilitychange", mulai); };
  }, [T]);
  return <div className={className} role="img" aria-label={label}><canvas ref={el} className="absolute inset-0 h-full w-full" /><canvas ref={atas} className="absolute inset-0 h-full w-full" /></div>;
}

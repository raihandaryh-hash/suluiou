// Memotret benda kampung 3D dari sisi jalan, sekali saja di komputer pengembang. Hasilnya gambar kecil yang bisa digambar HP apa pun.
import * as THREE from "three";
import { alas, angkot, ANGKOT, hasil, jamban, jemuran, kelapa, masjid, pisang, posRonda, posyandu, rindang, rumah, sekolah, warung, type Papan } from "@/kampung/benda";
import { balai, perahu, rumahDaerah, rupa, tanaman } from "@/kampung/daerah";
import { MENARA, menara } from "@/kampung/menara";
import { RUPA } from "@/kampung/rupa";
import { bendaHal } from "@/kampung/terlewat";
import { miring, taruh, Tukang } from "@/kampung/tukang";
import { TOKOH, type IdTokoh } from "@/kampung/adegan";
import { URUTAN_HAL } from "@/data/terlewatContent";
import type { Gaya } from "@/kampung/gaya";
void alas;
const PX = 34, SUDUT = 0.2;
const r = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setClearColor(0, 0);
const badan = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexColors: true, vertexShader: "varying vec3 vN,vC;void main(){vN=normal;vC=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: "varying vec3 vN,vC;void main(){float d=dot(normalize(vN),normalize(vec3(-.55,.75,.6)));float g=mod(gl_FragCoord.x+gl_FragCoord.y,2.);float t=d+ (g-.5)*.16;vec3 c=pow(vC,vec3(.4545));c*=t>.62?1.1:t>.18?1.:t>-.2?.8:.62;gl_FragColor=vec4(c,1.);}" });
const garis = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "void main(){gl_FragColor=vec4(.12,.10,.16,1.);}" });
interface Gambar { nama: string; w: number; h: number; ox: number; oy: number; url: string }
function potret(nama: string, T: Tukang, putar = 0, P: Papan[] = []): Gambar {
  const s = new THREE.Scene(), { badan: b, garis: g } = T.jadi(), G = new THREE.Group(); G.add(new THREE.Mesh(b, badan), new THREE.Mesh(g, garis)); G.rotation.y = putar;
  for (const p of P) { const c = new THREE.Color(p.latar), m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.h), new THREE.MeshBasicMaterial({ color: c })); m.applyMatrix4(p.m); G.add(m); }
  s.add(G); G.updateMatrixWorld(true); const A = new THREE.Vector3(0, Math.sin(SUDUT), Math.cos(SUDUT)), U = new THREE.Vector3(0, Math.cos(SUDUT), -Math.sin(SUDUT)), v = new THREE.Vector3(); let x0 = 9e9, x1 = -9e9, y0 = 9e9, y1 = -9e9;
  G.traverse((q) => { const m = q as THREE.Mesh; if (!m.isMesh) return; const a = m.geometry.getAttribute("position"); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a as THREE.BufferAttribute, i).applyMatrix4(m.matrixWorld); const x = v.x, y = v.dot(U); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } });
  const L = Math.floor(x0 * PX) - 1, R = Math.ceil(x1 * PX) + 1, B = Math.floor(y0 * PX) - 1, H = Math.ceil(y1 * PX) + 1, w = R - L, h = H - B, k = new THREE.OrthographicCamera(L / PX, R / PX, H / PX, B / PX, 0.1, 200); k.position.copy(A.multiplyScalar(80)); k.up.set(0, 1, 0); k.lookAt(0, 0, 0);
  r.setSize(w, h, false); r.render(s, k); return { nama, w, h, ox: -L, oy: H, url: r.domElement.toDataURL() };
}
type Tutup = "kerudung" | "peci" | "caping" | "rambut";
function orang(baju: number, kulit: number, tutup: Tutup, atas: number, s: number, o: { bungkuk?: number; ayun?: number; samping?: number } = {}) {
  const t = new Tukang(), b = o.ayun ?? 0;
  t.tambah(new THREE.CylinderGeometry(0.17, 0.3, 0.78, 12), baju, taruh(0, 0.41, 0), 0.035, true, 0, 0).tambah(new THREE.SphereGeometry(0.17, 12, 5, 0, 6.3, 0, 1.57), baju, taruh(0, 0.8, 0), 0.035, true, 0, 0);
  if (b) for (const q of [-1, 1]) t.tambah(new THREE.SphereGeometry(0.1, 8, 5), 0x3a2c28, taruh(q * 0.12 * b, 0.05, q * 0.02 + 0.05), 0.02, true, 0, 0);
  const y = 0.03 * Math.abs(b), k = (g: THREE.BufferGeometry, w: number, m: THREE.Matrix4, l = 0.03) => t.tambah(g, w, m, l, true, 0, 0);
  k(new THREE.SphereGeometry(0.2, 14, 10), kulit, taruh(0, 1.24 + y, 0), 0.032);
  if (tutup === "kerudung") { k(new THREE.SphereGeometry(0.255, 14, 10), atas, taruh(0, 1.25 + y, -0.03)); k(new THREE.ConeGeometry(0.31, 0.42, 12, 1, true), atas, taruh(0, 1 + y, -0.03)); const q = new THREE.SphereGeometry(0.17, 14, 9); q.scale(0.95, 1.12, 0.62); k(q, kulit, taruh(0, 1.25 + y, 0.17), 0); }
  if (tutup === "peci") k(new THREE.CylinderGeometry(0.18, 0.2, 0.17, 12), atas, taruh(0, 1.43 + y, 0), 0.028); if (tutup === "caping") k(new THREE.ConeGeometry(0.42, 0.26, 12), atas, taruh(0, 1.46 + y, 0)); if (tutup === "rambut") k(new THREE.SphereGeometry(0.225, 12, 6, 0, 6.3, 0, 1.45), atas, taruh(0, 1.26 + y, -0.03), 0.028);
  const g = new Tukang(); g.gabung(t, new THREE.Matrix4().compose(new THREE.Vector3(), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.bungkuk ?? 0, o.samping ?? 0, 0, "YXZ")), new THREE.Vector3(s, s, s))); return g;
}
const buat = (f: (T: Tukang, P: Papan[]) => void) => { const T = new Tukang(), P: Papan[] = []; f(T, P); return [T, P] as const; };
export function semua(): Gambar[] {
  const G: Gambar[] = [], B = (n: string, f: (T: Tukang, P: Papan[]) => void, putar = 0) => { const [T, P] = buat(f); G.push(potret(n, T, putar, P)); };
  B("rumahku", (T, P) => { rumah(T, { x: 0, z: 0, r: 0.22, cat: 2, atap: 0, w: 2.8 }); P.push({ teks: "", latar: "#ffc22e", huruf: "#000", w: 1.3, h: 0.3, m: taruh(0, 0, 0, 0.22).multiply(miring(0, 1.5, 2.02, -0.1, 0, 0)) }); });
  B("baca", (T, P) => { rumah(T, { x: 0, z: 0, r: 0.2, cat: 3, atap: 1 }); P.push({ teks: "", latar: "#74cfc4", huruf: "#000", w: 1.4, h: 0.3, m: taruh(0, 0, 0, 0.2).multiply(miring(0, 1.5, 2.02, -0.1, 0, 0)) }); });
  for (const [i, c, a, b] of [[0, 0, 0], [1, 2, 3, 1], [2, 4, 0], [3, 6, 2], [4, 3, 4], [5, 5, 1]] as Array<[number, number, number, number?]>) B(`rumah${i}`, (T) => rumah(T, { x: 0, z: 0, r: i % 2 ? -0.25 : 0.25, cat: c, atap: a, bilik: Boolean(b), w: b ? 2.2 : 2.6 }));
  for (const g of ["gonjong", "joglo", "julang", "panggung", "honai", "menara"] as Gaya[]) B(`rumah_${g}`, (T) => rumahDaerah(T, g, 0, 0, 0.25)); for (const g of ["biasa", "gonjong", "joglo", "julang", "panggung", "honai", "menara"] as Gaya[]) B(`balai_${g}`, (T, P) => balai(T, P, g, 0, 0, 0.15));
  B("masjid", (T, P) => masjid(T, P, 0, 0, 0.12)); B("sekolah", (T, P) => sekolah(T, P, 0, 0, 0.1)); B("warung", (T, P) => warung(T, P, 0, 0, 0.12)); B("posyandu", (T, P) => posyandu(T, P, 0, 0, 0.2)); B("ronda", (T, P) => posRonda(T, P, 0, 0, 0.3));
  B("jamban", (T) => jamban(T, 0, 0, 0.1)); B("jemuran", (T) => jemuran(T, 0, 0, 0.1)); B("kelapa", (T) => kelapa(T, 0, 0, 1, 0)); B("kelapa2", (T) => kelapa(T, 0, 0, 0.85, 2)); B("rindang", (T) => rindang(T, 0, 0, 1)); B("rindang2", (T) => rindang(T, 0, 0, 0.8, 0x3f8f6a)); B("pisang", (T) => pisang(T, 0, 0, 1)); B("perahu", (T) => T.gabung(perahu(0xe8513a), taruh(0, 0, 0, 1.2)));
  B("angkot", (T) => { const t = new Tukang(); angkot(t); T.gabung(t, taruh(0, 0, 0, 0.3).multiply(new THREE.Matrix4().makeTranslation(-ANGKOT[0], -0.03, -ANGKOT[1]))); }); B("menara", (T) => { const t = new Tukang(); menara(t); T.gabung(t, new THREE.Matrix4().makeTranslation(-MENARA[0], 0, -MENARA[1])); });
  B("penunjuk", (U) => { U.kotak(0.14, 2.1, 0.14, 0x9a6d43, 0, 0, 0); for (const [y, r2, w, k] of [[1.62, 0.35, 0xffc22e, 0.12], [1.18, -0.5, 0xffffff, -0.12], [0.76, 0.15, 0x74cfc4, 0.16]] as const) U.tambah(new THREE.BoxGeometry(1.15, 0.3, 0.09), w, taruh(k, y + 0.15, 0, r2), 0.035); });
  B("pagar", (T) => { for (let i = 0; i < 6; i++) T.kotak(0.1, 0.5, 0.06, 0xfffaf0, i * 0.24, 0, 0, 0, 0.022); T.kotak(1.35, 0.07, 0.04, 0xfffaf0, 0.6, 0.28, -0.02, 0, 0.02); }); B("ayam", (t) => { t.tambah(new THREE.SphereGeometry(0.17, 7, 5), 0xffffff, miring(0, 0.24, 0, 0, 1.4, 0, 0.85, 0.9, 1.25), 0.024, true, 0); t.tambah(new THREE.SphereGeometry(0.09, 6, 5), 0xffffff, taruh(0.17, 0.45, 0), 0.02, true, 0); t.kotak(0.1, 0.07, 0.03, 0xe03c32, 0.17, 0.5, 0, 0, 0.012); t.kotak(0.07, 0.04, 0.04, 0xf2b93b, 0.28, 0.42, 0, 0, 0.01); });
  B("bangku", (T) => { T.kotak(1.6, 0.1, 0.4, 0xc99a62, 0, 0.36, 0).kotak(0.12, 0.36, 0.3, 0x9a6d43, -0.6, 0, 0).kotak(0.12, 0.36, 0.3, 0x9a6d43, 0.6, 0, 0); }); B("jembatan", (T) => { for (let i = 0; i < 13; i++) T.kotak(0.42, 0.1, 1.3, i % 2 ? 0xc99a62 : 0xb98654, -2.6 + i * 0.43, 0.02 + Math.sin((i / 12) * Math.PI) * 0.2, 0, 0, 0.03); for (const q of [-0.62, 0.62]) for (let i = 0; i < 6; i++) T.kotak(0.08, 0.55, 0.08, 0x9a6d43, -2.5 + i * 1, 0.1 + Math.sin((i / 5) * Math.PI) * 0.2, q, 0, 0.025); });
  for (const c of RUPA) B(`rupa_${c}`, (T) => T.gabung(rupa(c), taruh(0, 0, 0, 0.15)));
  for (const w of [...Object.keys(TOKOH)] as IdTokoh[]) if (w !== "lain") for (const n of [1, 2]) G.push(potret(`hasil_${["uang", "air", "bencana", "difabel"].includes(w) ? w : "umum"}${n}`, hasil(w, n)));
  for (const h of URUTAN_HAL) B(`hal_${h}`, (T) => bendaHal(T, h)); for (let n = 0; n < 4; n++) for (let i = 0; i < 4; i++) B(`tanam${n}${i}`, (T) => tanaman(T, 0, 0, n, i));
  // Orang. Kepala terpisah dari badan, tanpa wajah.
  for (const [w, t] of Object.entries(TOKOH) as Array<[IdTokoh, (typeof TOKOH)[IdTokoh]]>) G.push(potret(`orang_${w}`, (() => { const T = orang(t.baju, [0xc98d62, 0xb87a50, 0xdca57a][w.length % 3], t.tutup, t.atas, t.s, { bungkuk: w === "lansia" ? 0.3 : 0, samping: 0.35 });
    if (w === "difabel") { const U = new Tukang(); for (const s of [-0.34, 0.34]) U.tambah(new THREE.TorusGeometry(0.33, 0.05, 6, 16), 0x35475f, taruh(s, 0.36, 0, Math.PI / 2 - 0.5), 0.02); U.kotak(0.55, 0.1, 0.5, 0xe8513a, 0, 0.34, 0).kotak(0.55, 0.62, 0.08, 0xe8513a, 0, 0.36, -0.27); U.gabung(T, taruh(0, 0.12, 0)); return U; }
    if (w === "lansia") T.kotak(0.05, 0.85, 0.05, 0x7a4a34, 0.42, 0, 0.25, 0, 0.02); if (w === "air") for (const s of [-0.42, 0.42]) T.kotak(0.24, 0.32, 0.18, 0xf2b93b, s, 0.1, 0.1, 0, 0.028); if (w === "nikah") T.tambah(new THREE.SphereGeometry(0.17, 9, 7), 0xffffff, taruh(0.14, 0.72, 0.28), 0.03, true, 0, 0).tambah(new THREE.SphereGeometry(0.1, 9, 7), 0xc98d62, taruh(0.3, 0.84, 0.3), 0.025, true, 0, 0);
    if (w === "judol" || w === "pinjol") T.kotak(0.19, 0.3, 0.04, 0x22304a, 0.12, 0.66, 0.33, 0, 0.02).kotak(0.15, 0.24, 0.02, 0xbff3ff, 0.12, 0.69, 0.37, 0, 0); if (w === "kerja") T.tambah(new THREE.CylinderGeometry(0.26, 0.2, 0.18, 9), 0xc99a62, taruh(0, 0.42, 0.34), 0.025).tambah(new THREE.SphereGeometry(0.12, 7, 5), 0xf6d27a, taruh(0, 0.54, 0.34), 0.02, true, 0, 0); if (w === "jalanan") T.tambah(new THREE.SphereGeometry(0.26, 9, 7), 0xb9a6e6, taruh(-0.36, 0.5, -0.12), 0.03, true, 0.03, 0); if (w === "bencana") T.kotak(0.05, 1.3, 0.05, 0x9a6d43, 0.38, 0, 0.1, 0, 0.02).kotak(0.3, 0.1, 0.08, 0x6b6f7d, 0.3, 1.25, 0.1, 0, 0.02); if (w === "pulang") T.kotak(0.42, 0.3, 0.16, 0x5b8fae, 0.4, 0, 0.12, 0, 0.025); return T; })()));
  ([-1, 0, 1] as const).forEach((a, i) => G.push(potret(`aku${i}`, orang(0xffc22e, 0xc98d62, "rambut", 0x22304a, 1.02, { ayun: a, samping: 0.9 })))); G.push(potret("aku3", orang(0xffc22e, 0xc98d62, "rambut", 0x22304a, 1.02, { samping: 0.2 })), potret("penjaga", orang(0xf3f0e4, 0xb87a50, "peci", 0x7a4a34, 0.95, { bungkuk: 0.22, samping: 0.3 })), potret("bayi", orang(0xf6e27a, 0xc98d62, "rambut", 0x3a2c28, 0.44)));
  const BJ = [0xe8794f, 0x2f8f83, 0x5ab0c4, 0x7a8fd6, 0xf3f0e4, 0xc77dba, 0x66b48a, 0xd94a3d], KR = [0xf6d27a, 0xffffff, 0xf0b6d8, 0x9fd6d0], TT: Tutup[] = ["kerudung", "rambut", "peci", "caping"]; for (let i = 0; i < 14; i++) { const t = TT[[0, 1, 0, 2, 1, 0, 3, 1, 0, 2, 1, 0, 1, 1][i]]; G.push(potret(`warga${i}`, orang(BJ[(i * 3) % 8], [0xc98d62, 0xb87a50, 0xdca57a, 0xa86b46][i % 4], t, t === "kerudung" ? KR[i % 4] : t === "peci" ? 0x2c3550 : t === "caping" ? 0xe3b96b : 0x2b2830, [1, 0.95, 0.98, 1, 0.62, 0.66, 1, 1.02, 0.6, 1, 0.94, 1, 0.58, 0.97][i], { samping: i % 2 ? 0.6 : -0.5 }))); }
  return [...new Map(G.map((g) => [g.nama, g])).values()];
}
(window as unknown as { SEMUA: Gambar[] }).SEMUA = semua(); document.title = "siap";

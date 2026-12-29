// Isi kampung: rumah, masjid beratap tumpang, sekolah, warung, posyandu, pos ronda, sawah, sungai, kelapa. Digambar dari bentuk dasar sendiri.
import * as THREE from "three";
import { limas, miring, papan, pelana, sengkuap, taruh, tanah, Tukang } from "./tukang";

const GENTENG = [0xd9582f, 0xb8553f, 0xe8894a, 0x3f86b8, 0x8d6a5a], CAT = [0xf6c6b0, 0xa9dcc4, 0xf8df8c, 0x74cfc4, 0xf3f0e4, 0xc9b6ea, 0xffb27a];
export interface Papan { teks: string; latar: string; huruf: string; m: THREE.Matrix4; w: number; h: number }
type Rumah = { x: number; z: number; r: number; w?: number; d?: number; cat?: number; atap?: number; bilik?: boolean };

export function rumah(T: Tukang, { x, z, r, w = 2.6, d = 2.2, cat = 0, atap = 0, bilik }: Rumah) {
  const t = new Tukang(), h = 1.35, dinding = bilik ? 0xd9b77e : CAT[cat % CAT.length];
  t.kotak(w + 0.3, 0.16, d + 0.9, 0xd8cdbb, 0, 0, 0.2); t.kotak(w, h, d, dinding, 0, 0.16, 0);
  t.tambah(sengkuap(w - 0.05, 0.85, d), dinding, taruh(0, h + 0.14, 0)); t.tambah(pelana(w + 0.55, 1.02, d + 0.75, 0.13), GENTENG[atap % GENTENG.length], taruh(0, h + 0.05, 0), 0.055);
  t.kotak(0.55, 0.95, 0.08, 0x7a4a34, -w * 0.18, 0.16, d / 2 + 0.02); for (const k of [0.24]) { t.kotak(0.62, 0.55, 0.07, 0xffffff, w * k, 0.62, d / 2 + 0.02); t.kotak(0.46, 0.4, 0.09, 0x55799e, w * k, 0.69, d / 2 + 0.03, 0, 0); }
  t.tambah(pelana(w * 0.86, 0.02, 1.1, 0.09), GENTENG[(atap + 1) % GENTENG.length], miring(0, h - 0.12, d / 2 + 0.42, 0.22, 0, 0)); for (const s of [-1, 1]) t.tabung(0.05, 0.05, h - 0.1, 0xf3f0e4, s * w * 0.38, 0.1, d / 2 + 0.78, 5);
  T.gabung(t, taruh(x, 0, z, r));
}
export function kelapa(T: Tukang, x: number, z: number, s = 1, r = 0) {
  const t = new Tukang(); let px = 0, py = 0; for (let i = 0; i < 6; i++) { t.tambah(new THREE.CylinderGeometry(0.1 - i * 0.008, 0.125 - i * 0.008, 0.72, 6), i % 2 ? 0xa98562 : 0xb8946d, miring(px + 0.04, py + 0.33, 0, 0, 0, -0.06 - i * 0.05), 0.03); px += 0.05 + i * 0.045; py += 0.62; }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, g = new THREE.ConeGeometry(0.24, 1.7, 4); g.scale(1, 1, 0.22); g.translate(0, 0.85, 0); t.tambah(g, i % 2 ? 0x4c9a4a : 0x63b155, miring(px, py, 0, 1.85 + (i % 3) * 0.12, a, 0), 0.03); }
  for (let i = 0; i < 3; i++) t.tambah(new THREE.IcosahedronGeometry(0.15, 0), 0x8fbf4d, taruh(px + Math.cos(i * 2.1) * 0.18, py - 0.12, Math.sin(i * 2.1) * 0.18), 0.025);
  T.gabung(t, taruh(x, 0, z, r, s));
}
export function rindang(T: Tukang, x: number, z: number, s = 1, warna = 0x4f9d55) { const t = new Tukang(); t.tabung(0.12, 0.18, 1.1, 0x8a6547, 0, 0, 0, 6); for (const [a, b, c, r, w] of [[0, 1.75, 0, 0.95, warna], [0.62, 1.45, 0.25, 0.62, 0x66b45c], [-0.55, 1.5, -0.2, 0.66, warna], [0.05, 2.35, -0.05, 0.6, 0x79c266]] as const) t.tambah(new THREE.IcosahedronGeometry(r, 1), w, taruh(a, b, c), 0.05, false, 0.12); T.gabung(t, taruh(x, 0, z, x, s)); }
export function pisang(T: Tukang, x: number, z: number, s = 1) { const t = new Tukang(); t.tabung(0.09, 0.13, 1, 0xa8c26a, 0, 0, 0, 6, 0.03); for (let i = 0; i < 6; i++) { const g = new THREE.SphereGeometry(0.5, 5, 3); g.scale(0.36, 1.25, 0.09); g.translate(0, 0.58, 0); t.tambah(g, i % 2 ? 0x7cc254 : 0x93d15f, miring(0, 0.95, 0, 0.75 + (i % 2) * 0.35, i * 1.05, 0), 0.03); } T.gabung(t, taruh(x, 0, z, z, s)); }
export function masjid(T: Tukang, P: Papan[], x: number, z: number, r: number) {
  const t = new Tukang(); t.kotak(4.7, 0.3, 4.7, 0xe7e2d6, 0, 0, 0); t.kotak(1.9, 0.15, 0.5, 0xd8cdbb, 0, 0, 2.6); t.kotak(3.7, 1.5, 3.7, 0xfbf8ee, 0, 0.3, 0);
  for (const [w, y, h] of [[5, 1.75, 1.15], [3.2, 2.65, 1.05], [1.7, 3.5, 1.15]]) t.tambah(limas(w, h, w), 0x2f9c8f, taruh(0, y + h / 2, 0), 0.06); t.kotak(2.2, 0.5, 2.2, 0xfbf8ee, 0, 2.35, 0); t.kotak(1.15, 0.45, 1.15, 0xfbf8ee, 0, 3.2, 0); t.tambah(new THREE.OctahedronGeometry(0.2, 0), 0xf2b93b, taruh(0, 4.85, 0), 0.03);
  for (const s of [-1.15, 0, 1.15]) t.tambah(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 12, 1, false, 0, Math.PI), 0x2c5d74, miring(s, 1.05, 1.88, Math.PI / 2, 0, Math.PI / 2, 1, 1, 1), 0).kotak(0.72, 0.75, 0.07, 0x2c5d74, s, 0.3, 1.87, 0, 0);
  t.tabung(0.34, 0.42, 4.2, 0xfbf8ee, 2.9, 0, -1.6, 8); t.tabung(0.5, 0.5, 0.18, 0x2f9c8f, 2.9, 3.4, -1.6, 8); t.tambah(new THREE.ConeGeometry(0.46, 0.95, 8), 0x2f9c8f, taruh(2.9, 4.65, -1.6)); T.gabung(t, taruh(x, 0, z, r)); void P;
}
const letak = (x: number, z: number, r: number, m: THREE.Matrix4) => taruh(x, 0, z, r).multiply(m);
export function sekolah(T: Tukang, P: Papan[], x: number, z: number, r: number) {
  const t = new Tukang(); t.kotak(6.2, 0.22, 2.9, 0xe2dccd, 0, 0, 0.2); t.kotak(5.8, 0.65, 2.1, 0xd94a3d, 0, 0.22, 0); t.kotak(5.8, 0.85, 2.1, 0xfffaf0, 0, 0.87, 0); t.tambah(sengkuap(5.7, 0.8, 2.1), 0xfffaf0, taruh(0, 1.7, 0)); t.tambah(pelana(6.5, 1, 3, 0.14), 0xc84a34, taruh(0, 1.62, 0), 0.055);
  for (let i = 0; i < 4; i++) { t.kotak(0.52, 1.05, 0.07, 0x7a4a34, -2.15 + i * 1.45, 0.22, 1.07); t.kotak(0.5, 0.45, 0.07, 0x55799e, -1.5 + i * 1.45, 0.85, 1.07, 0, 0.03); }
  t.tabung(0.04, 0.05, 3.6, 0xf3f0e4, -2.2, 0, 3.2, 5, 0.025); t.kotak(0.95, 0.3, 0.04, 0xe03c32, -1.7, 3.15, 3.2, 0, 0.03); t.kotak(0.95, 0.3, 0.04, 0xffffff, -1.7, 2.85, 3.2, 0, 0.03);
  T.gabung(t, taruh(x, 0, z, r)); P.push({ teks: "SMA HARAPAN", latar: "#fffaf0", huruf: "#c23a2e", w: 2.3, h: 0.46, m: letak(x, z, r, miring(0.3, 2.12, 1.32, -0.62, 0, 0)) });
}
export function warung(T: Tukang, P: Papan[], x: number, z: number, r: number) {
  const t = new Tukang(); t.kotak(2.5, 0.14, 2.1, 0xd8cdbb, 0, 0, 0.1); t.kotak(2.2, 1.55, 1.3, 0x4fb9ad, 0, 0.14, -0.2); t.kotak(1.75, 0.72, 0.1, 0x35475f, 0, 0.8, 0.44, 0, 0.03); t.kotak(2.05, 0.12, 0.5, 0xf6d27a, 0, 0.72, 0.62);
  for (let i = 0; i < 6; i++) t.kotak(0.42, 0.06, 1.25, i % 2 ? 0xffffff : 0xe8513a, -1.05 + i * 0.42, 1.72 - 0.0, 0.82, 0, 0.02);
  const W = [0xf2b93b, 0xe8513a, 0x6fbf57, 0x5a8fd6, 0xffffff, 0xd96cae]; for (let i = 0; i < 9; i++) t.kotak(0.13, 0.26, 0.04, W[i % 6], -0.8 + i * 0.2, 1.3, 0.55, 0, 0.018); for (let i = 0; i < 5; i++) t.tabung(0.09, 0.09, 0.26, W[(i * 2 + 1) % 6], -0.75 + i * 0.36, 0.84, 0.66, 6, 0.02);
  t.kotak(1.5, 0.1, 0.4, 0xb98654, 0, 0.42, 1.5); for (const s of [-0.6, 0.6]) t.kotak(0.1, 0.42, 0.3, 0x9a6d43, s, 0, 1.5);
  T.gabung(t, taruh(x, 0, z, r)); P.push({ teks: "WARUNG BU TINI", latar: "#f9d65c", huruf: "#22304a", w: 2.2, h: 0.46, m: letak(x, z, r, miring(0, 2.06, 0.5, -0.05, 0, 0)) });
}
export function posyandu(T: Tukang, P: Papan[], x: number, z: number, r: number) { rumah(T, { x, z, r, w: 3, d: 2.1, cat: 5, atap: 1 }); P.push({ teks: "POSYANDU", latar: "#ffffff", huruf: "#2f8f83", w: 1.7, h: 0.42, m: letak(x, z, r, miring(0.1, 1.78, 1.9, -0.1, 0, 0)) }); const t = new Tukang(); t.tabung(0.03, 0.03, 1.5, 0x9a6d43, 1.8, 0, 1.6, 5, 0.02); t.tambah(new THREE.TorusGeometry(0.17, 0.035, 5, 8), 0xe8513a, taruh(1.8, 0.95, 1.62), 0.02); T.gabung(t, taruh(x, 0, z, r)); }
export function posRonda(T: Tukang, P: Papan[], x: number, z: number, r: number) { const t = new Tukang(); t.kotak(2.1, 0.45, 1.7, 0xc99a62, 0, 0.12, 0); for (const a of [-0.9, 0.9]) for (const b of [-0.7, 0.7]) t.tabung(0.06, 0.06, 1.8, 0x9a6d43, a, 0, b, 5, 0.03); t.tambah(limas(2.8, 0.95, 2.4), 0xd9582f, taruh(0, 2.2, 0), 0.055); t.tabung(0.13, 0.13, 0.5, 0xb98654, 0.7, 1.15, 0.72, 7, 0.03); T.gabung(t, taruh(x, 0, z, r)); P.push({ teks: "POS RONDA", latar: "#ffffff", huruf: "#22304a", w: 1.35, h: 0.34, m: letak(x, z, r, miring(0, 1.63, 0.98, 0, 0, 0)) }); }
export function jamban(T: Tukang, x: number, z: number, r: number) { const t = new Tukang(); for (const a of [-0.4, 0.4]) for (const b of [-0.4, 0.4]) t.tabung(0.05, 0.05, 0.9, 0x9a6d43, a, -0.4, b, 5, 0.025); t.kotak(1.05, 0.08, 1.05, 0xb98654, 0, 0.42, 0); for (let i = 0; i < 5; i++) for (const s of [-0.48, 0.48]) t.kotak(0.17, 0.95, 0.05, i % 2 ? 0xc99a62 : 0xb98654, -0.4 + i * 0.2, 0.5, s, 0, 0.02); t.kotak(0.05, 0.95, 0.95, 0xc99a62, 0.48, 0.5, 0, 0, 0.02); t.tambah(pelana(1.4, 0.04, 1.3, 0.07), 0x8d98a3, miring(0, 1.55, 0, 0.1, 0, 0)); t.kotak(0.4, 0.06, 1.4, 0xb98654, -0.85, 0.42, 0, Math.PI / 2, 0.025); T.gabung(t, taruh(x, 0, z, r)); }
export function jemuran(T: Tukang, x: number, z: number, r: number) { const t = new Tukang(); for (const s of [-1, 1]) t.tabung(0.04, 0.05, 1.4, 0x9a6d43, s, 0, 0, 5, 0.02); t.kotak(2, 0.025, 0.025, 0x35475f, 0, 1.3, 0, 0, 0); [0xe8513a, 0xffffff, 0xf2b93b, 0x5a8fd6].forEach((w, i) => t.kotak(0.36, 0.52 - (i % 2) * 0.12, 0.04, w, -0.7 + i * 0.46, 0.8 + (i % 2) * 0.12, 0, 0, 0.025)); T.gabung(t, taruh(x, 0, z, r)); }
export function layangan(warna: number) { const t = new Tukang(), g = new THREE.OctahedronGeometry(0.62, 0); g.scale(0.85, 1.15, 0.06); t.tambah(g, warna, new THREE.Matrix4(), 0.04, false, 0); t.kotak(0.06, 0.9, 0.03, 0xffffff, 0, -1.5, 0, 0, 0.02); return t; }

/** Alas: sepetak kampung yang dipotong rapi, dengan sungai membelahnya dan sawah berundak di ujung. */
export function alas(T: Tukang, pesisir = false) {
  const tepi: Array<[number, number]> = []; for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2, r = 14.6 + Math.sin(a * 5 + 1) * 0.35 + Math.sin(a * 3) * 0.4; tepi.push([Math.cos(a) * r, Math.sin(a) * r]); }
  if (!pesisir) T.tambah(tanah(tepi.map(([x, z]) => [x * 0.985, z * 0.985]), 1.1), 0xb9794c, taruh(0, -1.65, 0), 0.07); T.tambah(tanah(tepi, 0.55), 0x9fce63, taruh(0, -0.55, 0), 0.07);
}
export const SUNGAI: Array<[number, number]> = [[-13.9, 6.6], [-10.5, 7.2], [-6, 5.6], [-1.5, 6.6], [3, 9], [6, 12], [6.9, 13.7]];
export const JALAN: Array<[number, number]> = [[-13.3, -1.1], [-8, 0.6], [-2.5, 1.2], [3, 0.4], [8, 1.4], [13.9, 0.4]], JALAN2: Array<[number, number]> = [[0.2, 0.9], [0.8, -4], [-0.4, -8.4], [-1, -13.3]];
export function pita(titik: Array<[number, number]>, lebar: number, y: number) { const k = new THREE.CatmullRomCurve3(titik.map(([x, z]) => new THREE.Vector3(x, 0, z))), n = 60, f: number[] = [], uv: number[] = [], S = Array.from({ length: n + 1 }, (_, i) => { const p = k.getPoint(i / n), t = k.getTangent(i / n), w = lebar * (0.94 + 0.12 * Math.sin(i * 1.3)) / 2; return [p.x - t.z * w, p.z + t.x * w, p.x + t.z * w, p.z - t.x * w]; }); for (let i = 0; i < n; i++) { const a = S[i], b = S[i + 1]; f.push(a[0], y, a[1], b[0], y, b[1], a[2], y, a[3], b[0], y, b[1], b[2], y, b[3], a[2], y, a[3]); uv.push(i / n, 0, (i + 1) / n, 0, i / n, 1, (i + 1) / n, 0, (i + 1) / n, 1, i / n, 1); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(f, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); return { g, k }; }
export function sawah(T: Tukang) { const W = [0xb7dc5c, 0xe9cb4e, 0xa4d158, 0xcfe06a, 0xe6c23f, 0x93c950]; [[-11.6, -7.6, 3.6, 3], [-8, -8.6, 3.2, 3.2], [-11, -4.4, 3.4, 2.6], [-7.6, -5.2, 2.9, 2.6], [-7.2, -11.6, 3.4, 2.3], [-4.2, -10.6, 2.2, 3]].forEach(([x, z, w, d], i) => { const h = 0.16 + (i % 3) * 0.13; T.kotak(w + 0.24, h, d + 0.24, 0xc29058, x, 0, z, 0.12); T.kotak(w, 0.05, d, W[i], x, h, z, 0.12, 0.02); for (let a = 0; a < Math.floor(w / 0.42); a++) for (let b = 0; b < Math.floor(d / 0.5); b++) { const px = x - w / 2 + 0.25 + a * 0.42, pz = z - d / 2 + 0.28 + b * 0.5, dx = px - x, dz = pz - z, c = Math.cos(-0.12), s = Math.sin(-0.12), g = new THREE.ConeGeometry(0.1, 0.34, 3); T.tambah(g, i % 2 ? 0xf3dd74 : 0x77b843, taruh(x + dx * c - dz * s, h + 0.2, z + dx * s + dz * c, a), 0); } }); }
/** Perubahan yang bisa dibawa siswa, per orang yang ditolong. Tahap 1 = setahun, tahap 2 = sepuluh tahun. */
export function hasil(w: string, tahap: number): Tukang { const t = new Tukang(); if (tahap < 1) return t;
  const kebun = (x: number, z: number) => { t.kotak(1.5, 0.12, 0.9, 0x9a6d43, x, 0, z); for (let i = 0; i < 8; i++) t.tambah(new THREE.IcosahedronGeometry(0.16, 0), i % 3 ? 0x5fb04f : 0xe8513a, taruh(x - 0.55 + (i % 4) * 0.36, 0.22, z - 0.2 + Math.floor(i / 4) * 0.4), 0.02); };
  const tenda = (x: number, z: number, c: number) => { for (const a of [-0.7, 0.7]) for (const b of [-0.5, 0.5]) t.tabung(0.04, 0.04, 1.3, 0xf3f0e4, x + a, 0, z + b, 5, 0.02); t.tambah(limas(1.8, 0.55, 1.4), c, taruh(x, 1.55, z), 0.045); t.kotak(1.2, 0.5, 0.45, 0xf6d27a, x, 0, z); };
  const bendera = (x: number, z: number) => { for (let i = 0; i < 7; i++) t.tambah(new THREE.ConeGeometry(0.13, 0.26, 3), [0xe8513a, 0xf2b93b, 0x5a8fd6, 0xffffff][i % 4], miring(x - 1.5 + i * 0.5, 1.9 - Math.sin((i / 6) * Math.PI) * 0.25, z, Math.PI, 0, 0), 0.015); };
  if (w === "uang") { tenda(1.9, 0.7, 0xe8513a); if (tahap > 1) { tenda(3.9, 0.9, 0x5a8fd6); tenda(-2.5, -0.3, 0xf2b93b); bendera(2.6, 1.5); } }
  else if (w === "air") { t.tabung(0.5, 0.55, 0.7, 0xb8bfc6, 1.2, 0, 0.6, 10); t.kotak(0.08, 1.5, 0.08, 0x5a8fd6, 1.75, 0, 0.6); if (tahap > 1) { t.tabung(0.75, 0.75, 1.2, 0xf08a3c, 2.6, 2, -0.8, 10); for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) t.tabung(0.06, 0.06, 2, 0x55799e, 2.6 + a, 0, -0.8 + b, 5); t.kotak(1.3, 1.5, 1.2, 0xfffaf0, 4.4, 0, 0.3); t.tambah(pelana(1.7, 0.5, 1.7), 0x3f86b8, taruh(4.4, 1.5, 0.3)); } }
  else if (w === "bencana") { for (let i = 0; i < 4 + tahap * 3; i++) { t.tabung(0.07, 0.09, 0.6, 0x8a6547, -2 + i * 0.62, 0, 1.4 + (i % 2) * 0.3, 5, 0.02); t.tambah(new THREE.IcosahedronGeometry(0.36, 1), i % 2 ? 0x4f9d55 : 0x66b45c, taruh(-2 + i * 0.62, 0.8, 1.4 + (i % 2) * 0.3), 0.035); } if (tahap > 1) { t.kotak(0.1, 3.2, 0.1, 0xf3f0e4, 2.4, 0, -0.5); t.tambah(new THREE.ConeGeometry(0.38, 0.55, 8), 0xf2b93b, miring(2.4, 3.1, -0.3, Math.PI / 2, 0, 0)); } }
  else if (w === "difabel") { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-0.7, 0, 1.6, 0.7, 0, 1.6, 0.7, 0.32, -0.6, -0.7, 0, 1.6, 0.7, 0.32, -0.6, -0.7, 0.32, -0.6, 0.7, 0, 1.6, 0.7, 0, -0.6, 0.7, 0.32, -0.6, -0.7, 0, -0.6, -0.7, 0, 1.6, -0.7, 0.32, -0.6], 3)); t.tambah(g, 0xf2b93b, taruh(0, 0.02, -1.6)); for (const s of [-0.7, 0.7]) t.kotak(0.05, 0.75, 2.1, 0x5a8fd6, s, 0.1, -1.1, 0, 0.02); if (tahap > 1) { tenda(2.7, 0.6, 0x74cfc4); bendera(1.6, 1.6); } }
  else { kebun(1.7, 0.6); if (tahap > 1) { tenda(-2.3, 0.2, 0x74cfc4); kebun(3.6, 0.8); bendera(2.4, 1.6); } }
  return t; }
export { papan };

/** Angkot hijau yang sedang ngetem di ujung jalan. Sopirnya menunduk ke layar HP. */
export const ANGKOT: [number, number] = [-11.2, -1.75];
export function angkot(T: Tukang) {
  const G = new Tukang(), H = 0x3f9a5c; G.kotak(2.5, 0.62, 1.16, H, 0, 0.26, 0).kotak(1.86, 0.62, 1.08, H, -0.26, 0.86, 0).kotak(1.98, 0.09, 1.2, 0xfffaf0, -0.26, 1.47, 0).kotak(2.54, 0.12, 1.2, 0xffc22e, 0, 0.6, 0, 0, 0);
  for (const s of [-0.56, 0.56]) { G.kotak(0.52, 0.36, 0.03, 0xcfeef5, 0.32, 0.98, s, 0, 0.02).kotak(0.82, 0.36, 0.03, 0xcfeef5, -0.56, 0.98, s, 0, 0.02); for (const x of [-0.8, 0.78]) G.tambah(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 12), 0x2b2b33, miring(x, 0.27, s, Math.PI / 2, 0, 0), 0.03).tambah(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 8), 0xf3f0e4, miring(x, 0.27, s, Math.PI / 2, 0, 0), 0.01); G.kotak(0.06, 0.16, 0.22, 0xfff3b0, 1.26, 0.44, s * 0.68, 0, 0.02); }
  G.kotak(0.03, 0.4, 0.9, 0xcfeef5, 0.69, 0.98, 0, 0, 0.02).kotak(0.62, 0.2, 0.06, 0xfffaf0, 0.3, 1.56, 0, Math.PI / 2, 0.02);
  // Sopirnya duduk di pintu, HP menyala di tangannya.
  G.tambah(new THREE.CylinderGeometry(0.16, 0.24, 0.52, 9), 0x7a8fd6, taruh(0.36, 0.56, 0.88), 0.03, true, 0).tambah(new THREE.SphereGeometry(0.19, 10, 8), 0xb87a50, taruh(0.36, 1.0, 0.98), 0.03, true, 0).tambah(new THREE.SphereGeometry(0.21, 9, 5, 0, 6.3, 0, 1.45), 0x2b2830, miring(0.36, 1.03, 0.95, 0.35, 0, 0), 0.02, true, 0).kotak(0.15, 0.24, 0.04, 0x22304a, 0.36, 0.62, 1.24, 0, 0.02).kotak(0.12, 0.2, 0.03, 0xffe08a, 0.36, 0.64, 1.215, 0, 0);
  T.gabung(G, taruh(ANGKOT[0], 0.03, ANGKOT[1], -0.3));
}

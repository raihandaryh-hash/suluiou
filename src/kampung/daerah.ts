// Rupa kampung menurut daerahnya: gaya rumah per provinsi, balai, kota, dan pesisir. Bentuknya disederhanakan dari rumah yang umum di sana.
import * as THREE from "three";
import { limas, miring, pelana, taruh, tanah, Tukang } from "./tukang";
import type { Papan } from "./benda";
import type { Bentang, Gaya } from "./gaya";
import type { Rupa } from "./rupa";


const IJUK = 0x86705f, KAYU = 0xb98654, GELAP = 0x7a4a34;
/** Atap yang ujungnya melengkung naik. */
function lengkung(w: number, h: number, d: number, naik: number) {
  const n = 8, f: number[] = [], tt = 0.13, P = Array.from({ length: n + 1 }, (_, i) => { const u = (i / n) * 2 - 1; return { x: (u * w) / 2, y: h + naik * Math.abs(u) ** 2.2, b: naik * 0.22 * Math.abs(u) ** 2 }; });
  const q = (...v: number[][]) => f.push(...v[0], ...v[1], ...v[2], ...v[0], ...v[2], ...v[3]);
  for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1]; for (const s of [1, -1]) { const A = [a.x * 0.86, a.b, (s * d) / 2], B = [b.x * 0.86, b.b, (s * d) / 2], C = [b.x, b.y, 0], D = [a.x, a.y, 0], up = (v: number[]) => [v[0], v[1] + tt, v[2]]; if (s > 0) { q(up(A), up(B), up(C), up(D)); q(B, A, D, C); q(A, B, up(B), up(A)); } else { q(up(B), up(A), up(D), up(C)); q(A, B, C, D); q(B, A, up(A), up(B)); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(f, 3)); return g;
}
/** Rumah khas daerah; ukurannya sama dengan rumah biasa supaya bisa menggantikannya di petak yang sama. */
export function rumahDaerah(T: Tukang, g: Gaya, x: number, z: number, r: number, warna = 0xd9b77e) {
  const t = new Tukang();
  if (g === "honai") {
    t.tabung(1.15, 1.2, 1.05, 0xa9794c, 0, 0, 0, 14); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; t.kotak(0.07, 1.05, 0.05, GELAP, Math.cos(a) * 1.18, 0, Math.sin(a) * 1.18, -a + Math.PI / 2, 0); }
    t.tambah(new THREE.SphereGeometry(1.65, 12, 6, 0, 6.3, 0, 1.45), 0xc9a25a, miring(0, 0.85, 0, 0, 0, 0, 1, 0.95, 1), 0.06, true, 0.1); t.kotak(0.55, 0.8, 0.12, GELAP, 0, 0.05, 1.16);
  } else {
    const tinggi = g === "joglo" ? 0.18 : g === "julang" ? 0.42 : 0.85, w = g === "gonjong" ? 3.3 : 2.8, d = 2.1, h = 1.15;
    if (tinggi > 0.3) { for (const a of [-1, 0, 1]) for (const b of [-1, 1]) t.tabung(0.09, 0.09, tinggi, 0x8a6547, a * w * 0.42, 0, b * d * 0.42, 6, 0.03); t.kotak(w + 0.2, 0.12, d + 0.35, KAYU, 0, tinggi - 0.1, 0.05); for (let i = 0; i < 3; i++) t.kotak(0.7, 0.09, 0.26, KAYU, 0, tinggi - 0.25 - i * (tinggi / 3), d / 2 + 0.35 + i * 0.24, 0, 0.03); }
    else t.kotak(w + 0.5, tinggi, d + 0.9, 0xd8cdbb, 0, 0, 0.1);
    t.kotak(w, h, d, warna, 0, tinggi, 0); for (let i = 1; i < 6; i++) t.kotak(0.035, h, 0.03, KAYU, -w / 2 + (i * w) / 6, tinggi, d / 2 + 0.01, 0, 0);
    t.kotak(0.55, 0.9, 0.08, GELAP, 0, tinggi, d / 2 + 0.03); for (const s of [-1, 1]) t.kotak(0.5, 0.5, 0.07, 0x55799e, s * w * 0.32, tinggi + 0.38, d / 2 + 0.03, 0, 0.03);
    const y = tinggi + h - 0.08;
    if (g === "gonjong") { t.tambah(lengkung(w + 1, 0.95, d + 0.7, 1.15), IJUK, taruh(0, y, 0), 0.055); t.tambah(lengkung(1.7, 0.75, 1.9, 0.7), IJUK, miring(0, y + 0.05, d / 2 + 0.05, 0, 0, 0), 0.05); }
    else if (g === "joglo") { t.tambah(limas(w + 1.3, 0.55, d + 1.5), 0xc06a45, taruh(0, y + 0.27, 0), 0.055); t.tambah(limas(w * 0.72, 1.15, d * 0.85), 0xb8553f, taruh(0, y + 0.95, 0), 0.055); for (const a of [-1, 1]) t.tabung(0.07, 0.07, 1.2, KAYU, a * (w / 2 + 0.25), 0.15, d / 2 + 0.45, 6, 0.03); }
    else if (g === "julang") { t.tambah(pelana(w + 0.3, 0.95, 1.5, 0.13), IJUK, taruh(0, y, 0), 0.055); for (const s of [1, -1]) t.tambah(new THREE.BoxGeometry(w + 0.5, 0.11, 1.05), IJUK, miring(0, y - 0.02, s * 1.18, s * 0.2, 0, 0), 0.05); for (const s of [1, -1]) for (const a of [-1, 1]) t.tambah(new THREE.BoxGeometry(0.07, 0.8, 0.07), IJUK, miring(s * (w / 2 + 0.15), y + 1.2, a * 0.18, a * 0.45, 0, 0), 0.03); }
    else if (g === "menara") { t.tambah(limas(w + 1.1, 0.6, d + 1.3), 0xc9a25a, taruh(0, y + 0.3, 0), 0.055, false, 0.08); t.tambah(limas(1.5, 2.3, 1.2), 0xb98d4a, taruh(0, y + 1.6, 0), 0.055, false, 0.08); }
    else t.tambah(pelana(w + 0.7, 1.15, d + 0.95, 0.13), 0x8a5a48, taruh(0, y, 0), 0.055);
  }
  T.gabung(t, taruh(x, 0, z, r, 0.88));
}
/** Balai di tengah kampung, untuk daerah yang mayoritas warganya tidak muslim. */
export function balai(T: Tukang, P: Papan[], g: Gaya, x: number, z: number, r: number) {
  const t = new Tukang(); t.kotak(5, 0.3, 4.4, 0xe7e2d6, 0, 0, 0); t.kotak(1.9, 0.15, 0.5, 0xd8cdbb, 0, 0, 2.45);
  for (const a of [-2, -0.7, 0.7, 2]) for (const b of [-1.6, 1.6]) t.tabung(0.11, 0.11, 1.75, KAYU, a, 0.3, b, 7, 0.035);
  t.kotak(4, 1.3, 0.12, 0xf3f0e4, 0, 0.3, -1.6); t.tambah(g === "gonjong" ? lengkung(6, 1.3, 4.4, 1.6) : limas(6, 0.9, 5.2), g === "honai" || g === "menara" ? 0xc9a25a : 0xb8553f, taruh(0, g === "gonjong" ? 1.95 : 2.45, 0), 0.06); if (g !== "gonjong") t.tambah(limas(3, g === "menara" ? 2.8 : 1.5, 2.6), g === "honai" || g === "menara" ? 0xb98d4a : 0xa8493a, taruh(0, g === "menara" ? 3.9 : 3.35, 0), 0.06);
  T.gabung(t, taruh(x, 0, z, r)); P.push({ teks: "BALAI DESA", latar: "#fffaf0", huruf: "#7a4a34", w: 2.3, h: 0.44, m: taruh(x, 0, z, r).multiply(miring(0, 1.82, 1.9, 0, 0, 0)) });
}
/** Ruko dan rumah susun; mengisi tempat sawah bila desanya kota padat. */
export function kota(T: Tukang, P: Papan[]) {
  const W = [0xf6c6b0, 0xa9dcc4, 0xf8df8c, 0xc9b6ea, 0xf3f0e4, 0x9fc6e8];
  const gedung = (x: number, z: number, w: number, d: number, n: number, i: number, r = 0.08) => { const t = new Tukang(), h = n * 0.92; t.kotak(w, h, d, W[i % 6], 0, 0, 0); t.kotak(w + 0.2, 0.14, d + 0.2, 0xe7e2d6, 0, h, 0); for (let a = 0; a < n; a++) { t.kotak(w + 0.06, 0.07, d + 0.06, 0xfffaf0, 0, a * 0.92 + 0.02, 0, 0, 0); for (let b = 0; b < Math.floor(w / 0.72); b++) { const px = -w / 2 + 0.42 + b * 0.72; if (a || n > 3) t.kotak(0.4, 0.46, 0.06, 0x55799e, px, a * 0.92 + 0.28, d / 2 + 0.02, 0, 0.025); if ((a + b + i) % 4 === 1 && a) t.kotak(0.42, 0.3, 0.05, [0xe8513a, 0xffffff, 0x5a8fd6][(a + b) % 3], px, a * 0.92 + 0.12, d / 2 + 0.16, 0, 0.02); } } if (n <= 3) for (let b = 0; b < Math.floor(w / 1.1); b++) { t.kotak(0.85, 0.66, 0.06, 0x8d98a3, -w / 2 + 0.62 + b * 1.1, 0.03, d / 2 + 0.03, 0, 0.03); t.kotak(1, 0.05, 0.5, [0xe8513a, 0x2f9c8f, 0xf2b93b][(b + i) % 3], -w / 2 + 0.62 + b * 1.1, 0.78, d / 2 + 0.25, 0, 0.03); } t.tabung(0.32, 0.32, 0.5, 0xf08a3c, w * 0.26, h + 0.45, -d * 0.2, 9, 0.035); for (const s of [-0.2, 0.2]) t.kotak(0.06, 0.4, 0.06, 0x55799e, w * 0.26 + s, h + 0.12, -d * 0.2, 0, 0.02); T.gabung(t, taruh(x, 0, z, r)); };
  gedung(-11.3, -6.6, 2.7, 2.2, 5, 0); gedung(-8.2, -6.5, 2.4, 2, 3, 1); gedung(-7.7, -10, 3.3, 2.2, 7, 5); gedung(-11, -3.7, 2.7, 1.9, 2, 2); gedung(-4.6, -10.8, 2.5, 2.1, 4, 3); gedung(-7.6, -4.4, 2.2, 1.7, 2, 4);
  P.push({ teks: "FOTOKOPI", latar: "#f9d65c", huruf: "#22304a", w: 1.6, h: 0.34, m: taruh(-11, 0, -3.7, 0.08).multiply(miring(0, 1.32, 0.99, 0, 0, 0)) });
}
export function pasir(T: Tukang) { const s: Array<[number, number]> = Array.from({ length: 44 }, (_, i) => { const a = (i / 44) * Math.PI * 2, r = 16 + Math.sin(a * 4) * 0.5 + Math.max(0, Math.sin(a)) * 0.9; return [Math.cos(a) * r, Math.sin(a) * r]; }); T.tambah(tanah(s, 0.5), 0xf4dda6, taruh(0, -0.72, 0), 0.05); }
export function tambak(T: Tukang) { [[-11.4, -7.4, 3.4, 2.9], [-7.8, -8.4, 3, 3], [-11, -4.3, 3.2, 2.4], [-7.2, -11.4, 3.2, 2.2]].forEach(([x, z, w, d], i) => { T.kotak(w + 0.35, 0.2, d + 0.35, 0xd9b67c, x, 0, z, 0.12); T.kotak(w, 0.05, d, i % 2 ? 0x7fd0d6 : 0x9adfe0, x, 0.19, z, 0.12, 0.02); for (let k = 0; k < 3; k++) T.tabung(0.03, 0.03, 0.7, 0x9a6d43, x - w / 3 + (k * w) / 3, 0.1, z + d * 0.2, 5, 0.018); }); }
export function perahu(w: number) {
  const t = new Tukang(), s = new THREE.SphereGeometry(1, 10, 6, 0, 6.3, 1.57, 1.57); s.scale(1.5, 0.5, 0.42); t.tambah(s, w, taruh(0, 0.42, 0), 0.05, true, 0); t.kotak(2.5, 0.08, 0.62, 0xfffaf0, 0, 0.38, 0, 0, 0.03); t.tabung(0.04, 0.05, 1.9, 0x9a6d43, 0.2, 0.4, 0, 6, 0.025);
  const l = new THREE.BufferGeometry(); l.setAttribute("position", new THREE.Float32BufferAttribute([0.16, 2.2, 0, 0.16, 0.65, 0, -1.05, 0.72, 0, 0.16, 2.2, 0.02, -1.05, 0.72, 0.02, 0.16, 0.65, 0.02], 3)); t.tambah(l, 0xf9d65c, undefined, 0.03, false, 0); for (const z of [-0.95, 0.95]) t.kotak(2.1, 0.07, 0.07, 0xf3f0e4, 0, 0.14, z, 0, 0.025); for (const x of [-0.6, 0.6]) t.kotak(0.05, 0.05, 1.9, 0xb98654, x, 0.42, 0, 0, 0.02); return t;
}
export function dermaga(T: Tukang) { for (let i = 0; i < 13; i++) T.kotak(1.3, 0.09, 0.4, i % 2 ? 0xc99a62 : 0xb98654, -4.2, 0.02, 12.6 + i * 0.44, 0.05, 0.028); for (let i = 0; i < 5; i++) for (const s of [-0.62, 0.62]) T.tabung(0.07, 0.07, 1.5, 0x8a6547, -4.2 + s, -1.05, 12.9 + i * 1.25, 6, 0.028); }

/** Benda yang bisa tumbuh dari ide siswa. */
export function rupa(id: Rupa): Tukang {
  const t = new Tukang(), tiang = (w: number, d: number, h: number, c = 0x9a6d43) => { for (const a of [-1, 1]) for (const b of [-1, 1]) t.tabung(0.055, 0.055, h, c, (a * w) / 2, 0, (b * d) / 2, 6, 0.025); }, buku = (x: number, y: number, z: number, n: number) => { for (let i = 0; i < n; i++) t.kotak(0.08, 0.26 + (i % 3) * 0.04, 0.2, [0xe8513a, 0x5a8fd6, 0xf2b93b, 0x2f9c8f, 0xc77dba][i % 5], x + i * 0.1, y, z, 0, 0.012); };
  switch (id) {
    case "saung": tiang(1.6, 1.3, 1.5); t.kotak(1.9, 0.12, 1.6, KAYU, 0, 0.38, 0); t.tambah(limas(2.5, 0.85, 2.2), 0xc9a25a, taruh(0, 1.85, 0), 0.05, false, 0.08); t.tabung(0.14, 0.12, 0.16, 0xffffff, 0.2, 0.5, 0, 8, 0.02); break;
    case "mural": t.kotak(2.4, 1.6, 0.16, 0xfffaf0, 0, 0, 0); for (const [x, y, r, c] of [[-0.75, 1, 0.34, 0xf2b93b], [0.05, 0.65, 0.42, 0xe8513a], [0.8, 1.05, 0.3, 0x2f9c8f], [0.62, 0.42, 0.26, 0x5a8fd6], [-0.7, 0.42, 0.24, 0xc77dba]] as const) t.tambah(new THREE.CylinderGeometry(r, r, 0.05, 14), c, miring(x, y, 0.1, Math.PI / 2, 0, 0), 0.02); t.tabung(0.11, 0.1, 0.22, 0xe8513a, 0.95, 0, 0.5, 8, 0.02); t.tabung(0.11, 0.1, 0.22, 0x5a8fd6, 1.22, 0, 0.45, 8, 0.02); break;
    case "bengkel": t.kotak(2.2, 0.1, 1.7, 0xd8cdbb, 0, 0, 0); tiang(1.9, 1.4, 1.5, 0x55799e); t.tambah(new THREE.BoxGeometry(2.4, 0.09, 1.9), 0x3f6fa8, miring(0, 1.62, 0, 0.2, 0, 0), 0.045); for (let i = 0; i < 3; i++) t.tambah(new THREE.BoxGeometry(0.62, 0.05, 1.3), 0x27476f, miring(-0.72 + i * 0.72, 1.71, 0, 0.2, 0, 0), 0.02); t.kotak(1.4, 0.6, 0.5, 0xf08a3c, -0.1, 0.1, -0.3); t.tambah(new THREE.TorusGeometry(0.26, 0.08, 6, 12), 0x35475f, taruh(0.75, 0.36, 0.4, 0.5), 0.025); t.tambah(new THREE.TorusGeometry(0.26, 0.08, 6, 12), 0x35475f, taruh(0.4, 0.36, 0.7, 0.9), 0.025); break;
    case "lapak": tiang(1.6, 1, 1.45, 0xf3f0e4); for (let i = 0; i < 5; i++) t.tambah(new THREE.BoxGeometry(0.4, 0.07, 1.4), i % 2 ? 0xffffff : 0xe8513a, miring(-0.8 + i * 0.4, 1.5, 0, 0.16, 0, 0), 0.025); t.kotak(1.6, 0.6, 0.55, 0xf6d27a, 0, 0, 0.05); for (let i = 0; i < 6; i++) t.tambah(new THREE.IcosahedronGeometry(0.12, 0), [0xe8513a, 0xf2b93b, 0x5fb04f][i % 3], taruh(-0.6 + i * 0.24, 0.7, 0.05), 0.02); break;
    case "papan": for (const s of [-0.8, 0.8]) t.kotak(0.09, 1.8, 0.09, 0x9a6d43, s, 0, 0); t.kotak(1.9, 1.05, 0.1, 0xfffaf0, 0, 0.75, 0); [0.25, 0.42, 0.36, 0.6, 0.78].forEach((h, i) => t.kotak(0.2, h, 0.04, [0x5a8fd6, 0x2f9c8f][i % 2], -0.64 + i * 0.32, 0.84, 0.07, 0, 0.015)); t.tambah(pelana(2.2, 0.28, 0.6, 0.07), 0xd9582f, taruh(0, 1.84, 0), 0.03); break;
    case "kelas": t.kotak(1.5, 0.95, 0.09, 0x2c5d50, 0, 0.6, -0.8); for (const s of [-0.6, 0.6]) t.kotak(0.07, 0.62, 0.07, 0x9a6d43, s, 0, -0.8); for (let i = 0; i < 4; i++) { const x = (i % 2) * 0.95 - 0.48, z = Math.floor(i / 2) * 0.75; t.kotak(0.66, 0.07, 0.36, 0xf6d27a, x, 0.42, z, 0, 0.025); for (const s of [-0.25, 0.25]) t.kotak(0.05, 0.42, 0.28, KAYU, x + s, 0, z, 0, 0.015); } buku(-0.6, 0.5, 0, 2); break;
    case "kebun": for (let k = 0; k < 3; k++) { t.kotak(1.9, 0.16, 0.42, 0x9a6d43, 0, 0, -0.6 + k * 0.6); for (let i = 0; i < 6; i++) { t.tambah(new THREE.IcosahedronGeometry(0.16 + (i % 2) * 0.05, 0), [0x5fb04f, 0x79c266, 0x4c9a4a][k], taruh(-0.78 + i * 0.31, 0.28, -0.6 + k * 0.6), 0.022); if ((i + k) % 2) t.tambah(new THREE.IcosahedronGeometry(0.06, 0), [0xe8513a, 0xf2b93b, 0xc77dba][k], taruh(-0.72 + i * 0.31, 0.4, -0.5 + k * 0.6), 0.012); } } break;
    case "panggung": t.kotak(2.6, 0.32, 1.6, KAYU, 0, 0, 0); for (const s of [-1.2, 1.2]) t.kotak(0.09, 2, 0.09, 0x9a6d43, s, 0.3, -0.65); t.kotak(2.5, 1.1, 0.06, 0xe8513a, 0, 0.75, -0.65); for (let i = 0; i < 8; i++) t.tambah(new THREE.ConeGeometry(0.12, 0.24, 3), [0xf2b93b, 0x5a8fd6, 0xffffff][i % 3], miring(-1.1 + i * 0.32, 2.15 - Math.sin((i / 7) * Math.PI) * 0.22, -0.55, Math.PI, 0, 0), 0.015); t.tabung(0.03, 0.03, 0.75, 0x35475f, 0.2, 0.32, 0.35, 5, 0.012); t.tambah(new THREE.IcosahedronGeometry(0.07, 0), 0x35475f, taruh(0.2, 1.1, 0.35), 0.01); break;
    case "sumur": t.tabung(0.62, 0.66, 0.65, 0xb8bfc6, 0, 0, 0, 12); t.tabung(0.5, 0.5, 0.04, 0x46b3bd, 0, 0.62, 0, 12, 0); for (const s of [-0.62, 0.62]) t.kotak(0.09, 1.6, 0.09, 0x9a6d43, s, 0, 0); t.tabung(0.05, 0.05, 0.2, 0x35475f, 0, 1.25, 0, 6, 0.01); t.tambah(pelana(1.7, 0.42, 1, 0.08), 0xd9582f, taruh(0, 1.55, 0), 0.04); t.tabung(0.14, 0.1, 0.22, 0x5a8fd6, 0.85, 0, 0.35, 8, 0.02); break;
    case "perahu": t.gabung(perahu(0x5a8fd6), taruh(0, 0.05, 0, 0.3, 0.85)); break;
    case "pohon": for (const [x, z, s] of [[-0.8, 0, 1], [0.1, 0.35, 0.8], [0.85, -0.2, 1.1]]) { t.tabung(0.07, 0.1, 0.8 * s, 0x8a6547, x, 0, z, 6, 0.025); t.tambah(new THREE.IcosahedronGeometry(0.5 * s, 1), 0x5fb04f, taruh(x, 1.05 * s, z), 0.04, false, 0.08); t.tambah(new THREE.IcosahedronGeometry(0.3 * s, 1), 0x79c266, taruh(x + 0.12, 1.5 * s, z), 0.035, false, 0.06); } break;
    case "lampu": for (const x of [-0.7, 0.7]) { t.tabung(0.045, 0.06, 2.1, 0x55799e, x, 0, 0, 6, 0.025); t.tambah(new THREE.BoxGeometry(0.7, 0.05, 0.45), 0x27476f, miring(x, 2.2, 0, 0.4, 0, 0), 0.03); t.kotak(0.26, 0.12, 0.3, 0xfff0b0, x, 1.85, 0.22, 0, 0.03); } break;
    case "bacaan": t.kotak(1.9, 0.12, 1.2, KAYU, 0, 0, 0); t.kotak(1.7, 1.25, 0.4, 0x2f9c8f, 0, 0.12, -0.35); for (const y of [0.25, 0.75]) { t.kotak(1.45, 0.05, 0.3, 0xfffaf0, 0, y, -0.12, 0, 0.01); buku(-0.6, y + 0.05, -0.08, 12); } t.tambah(pelana(2.1, 0.4, 0.95, 0.08), 0xf2b93b, taruh(0, 1.42, -0.3), 0.04); t.kotak(0.8, 0.28, 0.35, 0xe8513a, -0.3, 0.12, 0.5); break;
    case "dapur": tiang(1.8, 1.3, 1.5); t.tambah(pelana(2.3, 0.6, 1.9, 0.09), 0xd9582f, taruh(0, 1.5, 0), 0.045); t.kotak(1.5, 0.6, 0.6, 0xe7e2d6, 0, 0, -0.1); for (const x of [-0.42, 0.35]) { t.tabung(0.24, 0.2, 0.3, 0x55606e, x, 0.6, -0.1, 10, 0.025); t.tambah(new THREE.IcosahedronGeometry(0.13, 0), 0xffffff, taruh(x, 1.08, -0.1), 0.012); } break;
    case "lapangan": t.kotak(2.6, 0.05, 1.8, 0x7fc06a, 0, 0, 0); for (const s of [-1.2, 1.2]) { t.kotak(0.06, 0.75, 0.06, 0xffffff, s, 0, -0.45); t.kotak(0.06, 0.75, 0.06, 0xffffff, s, 0, 0.45); t.kotak(0.06, 0.06, 0.95, 0xffffff, s, 0.72, 0); } t.tambah(new THREE.IcosahedronGeometry(0.14, 1), 0xffffff, taruh(0.15, 0.18, 0.1), 0.025); break;
    case "klinik": t.kotak(1.9, 1.25, 1.4, 0xffffff, 0, 0, 0); t.kotak(2.1, 0.14, 1.6, 0x74cfc4, 0, 1.25, 0); t.kotak(0.5, 0.85, 0.07, 0x7a4a34, -0.4, 0, 0.71, 0, 0.02); t.kotak(0.5, 0.15, 0.06, 0x2f9c8f, 0.45, 0.72, 0.72, 0, 0.012); t.kotak(0.15, 0.5, 0.06, 0x2f9c8f, 0.45, 0.545, 0.73, 0, 0.012); break;
  }
  return t;
}
/** Tanaman skill: 0 baru benih, 1 tunas, 2 perdu, 3 pohon berbuah. */
export function tanaman(T: Tukang, x: number, z: number, tahap: number, i: number) {
  T.tabung(0.24, 0.28, 0.1, 0x9a6d43, x, 0, z, 9, 0.022); const h = [0x5fb04f, 0x79c266, 0x4c9a4a, 0x8fc65a][i % 4];
  if (tahap === 0) { T.kotak(0.03, 0.12, 0.03, h, x, 0.1, z, 0, 0.012); return; }
  T.tabung(0.025 * tahap, 0.035 * tahap, 0.2 + tahap * 0.16, 0x8a6547, x, 0.08, z, 6, 0.018);
  if (tahap === 1) for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(0.16, 6, 4); g.scale(1, 0.35, 0.6); T.tambah(g, h, miring(x + s * 0.13, 0.42, z, 0, 0, s * 0.5), 0.018); }
  else { T.tambah(new THREE.IcosahedronGeometry(0.14 + tahap * 0.08, 1), h, taruh(x, 0.36 + tahap * 0.2, z), 0.028, false, 0.04); if (tahap > 2) for (let k = 0; k < 5; k++) T.tambah(new THREE.IcosahedronGeometry(0.075, 0), 0xffc22e, taruh(x + Math.cos(k * 1.3) * 0.33, 0.84 + Math.sin(k * 2.1) * 0.18, z + Math.sin(k * 1.3) * 0.33), 0.015); }
}

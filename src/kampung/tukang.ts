// Tukang: menyusun benda kampung dari bentuk sederhana, dengan garis tinta di tepinya. Terang dan bayangnya dihitung di cahaya.ts.
// Garis tinta = salinan yang digembungkan lalu dilihat dari dalam.
import * as THREE from "three";

export const TINTA = 0x22304a;
/** Serat bahan: 1 genteng, 2 ijuk atau jerami, 3 rumput, 4 daun, 5 papan atau bilik, 6 seng, 7 gedung berjendela, 8 kaca yang menyala di malam hari. */
const SERAT: Record<number, number> = { 0x86705f: 2, 0xc9a25a: 2, 0xb98d4a: 2, 0x9fce63: 3, 0x86c25a: 3, 0x4f9d55: 4, 0x66b45c: 4, 0x79c266: 4, 0x3f8f6a: 4, 0xd9b77e: 5, 0xb98654: 5, 0xc99a62: 5, 0x5b8fae: 6 };
const c0 = new THREE.Color(), n0 = new THREE.Vector3(), a0 = new THREE.Vector3(), b0 = new THREE.Vector3(), d0 = new THREE.Vector3();
const goyah = (x: number, y: number, z: number, k: number) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + k * 11.1) * 43758.5453; return s - Math.floor(s) - 0.5; };
type Isi = { p: number[]; c: number[]; h: number[]; n: number[]; s: number[] };

export class Tukang {
  private isi: Isi = { p: [], c: [], h: [], n: [], s: [] };
  /** Menambah satu bentuk. `garis` = tebal tinta, 0 tanpa garis. `lengkung` = bidang halus (kepala, kubah). */
  tambah(g: THREE.BufferGeometry, warna: number, m: THREE.Matrix4 = new THREE.Matrix4(), garis = 0.045, lengkung = false, getar = 0.035, serat?: number) {
    const pola = serat ?? SERAT[warna] ?? (g.userData.atap ? 1 : 0);
    const q = g.index ? g.toNonIndexed() : g.clone(); q.applyMatrix4(m);
    const P = q.getAttribute("position"), rata = new Map<string, THREE.Vector3>(), kunci = (i: number) => `${P.getX(i).toFixed(2)},${P.getY(i).toFixed(2)},${P.getZ(i).toFixed(2)}`, N: THREE.Vector3[] = [];
    for (let i = 0; i < P.count; i += 3) {
      a0.fromBufferAttribute(P, i); b0.fromBufferAttribute(P, i + 1).sub(a0); d0.fromBufferAttribute(P, i + 2).sub(a0); const n = new THREE.Vector3().crossVectors(b0, d0); if (n.lengthSq() > 1e-12) n.normalize(); N.push(n);
      for (let j = 0; j < 3; j++) { const k = kunci(i + j), r = rata.get(k); if (r) { if (r.dot(n) < 0.98 * r.length()) r.add(n); } else rata.set(k, n.clone()); }
    }
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = rata.get(kunci(i))!, dx = goyah(x, y, z, 1) * getar, dy = goyah(x, y, z, 2) * getar * 0.6, dz = goyah(x, y, z, 3) * getar;
      this.isi.p.push(x + dx, y + dy, z + dz);
      n0.copy(lengkung ? r : N[Math.floor(i / 3)]).normalize(); this.isi.n.push(n0.x, n0.y, n0.z); this.isi.s.push(pola); c0.setHex(warna); this.isi.c.push(c0.r, c0.g, c0.b);
      if (garis) { n0.copy(r).normalize(); this.isi.h.push(x + dx + n0.x * garis, y + dy + n0.y * garis, z + dz + n0.z * garis); }
    }
    q.dispose(); return this;
  }
  kotak(w: number, h: number, d: number, warna: number, x: number, y: number, z: number, ry = 0, garis?: number) { return this.tambah(new THREE.BoxGeometry(w, h, d), warna, taruh(x, y + h / 2, z, ry), garis, false, undefined, warna === 0x55799e ? 8 : undefined); }
  tabung(r1: number, r2: number, h: number, warna: number, x: number, y: number, z: number, s = 7, garis?: number) { return this.tambah(new THREE.CylinderGeometry(r1, r2, h, s), warna, taruh(x, y + h / 2, z), garis); }
  /** Isi lain, dipindah dan diputar sekaligus. */
  gabung(t: Tukang, m: THREE.Matrix4) { for (const k of ["p", "h"] as const) { const a = t.isi[k]; for (let i = 0; i < a.length; i += 3) { a0.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(m); this.isi[k].push(a0.x, a0.y, a0.z); } } for (let i = 0; i < t.isi.n.length; i += 3) { a0.set(t.isi.n[i], t.isi.n[i + 1], t.isi.n[i + 2]).transformDirection(m); this.isi.n.push(a0.x, a0.y, a0.z); } for (const x of t.isi.c) this.isi.c.push(x); for (const x of t.isi.s) this.isi.s.push(x); return this; }
  jadi() {
    const badan = new THREE.BufferGeometry(); badan.setAttribute("position", new THREE.Float32BufferAttribute(this.isi.p, 3)); badan.setAttribute("color", new THREE.Float32BufferAttribute(this.isi.c, 3)); badan.setAttribute("normal", new THREE.Float32BufferAttribute(this.isi.n, 3)); badan.setAttribute("pola", new THREE.Float32BufferAttribute(this.isi.s, 1)); badan.computeBoundingSphere();
    const garis = new THREE.BufferGeometry(); garis.setAttribute("position", new THREE.Float32BufferAttribute(this.isi.h, 3)); garis.computeBoundingSphere();
    return { badan, garis };
  }
}
export const taruh = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s));
export const miring = (x: number, y: number, z: number, rx: number, ry: number, rz: number, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(sx, sy, sz));
/** Atap pelana: bubungan sepanjang x. */
export function pelana(w: number, h: number, d: number, tebal = 0.12) {
  const a = w / 2, b = d / 2, V = [[-a, 0, b], [a, 0, b], [a, h, 0], [-a, h, 0], [-a, 0, -b], [a, 0, -b]].map((v) => [v[0], v[1], v[2]]), T = V.map(([x, y, z]) => [x, y + tebal, z]), f: number[] = [];
  const q = (p: number[], r: number[], s: number[], t: number[]) => f.push(...p, ...r, ...s, ...p, ...s, ...t);
  q(T[0], T[1], T[2], T[3]); q(T[5], T[4], T[3], T[2]); q(V[1], V[0], V[3], V[2]); q(V[4], V[5], V[2], V[3]);
  q(V[0], V[1], T[1], T[0]); q(V[5], V[4], T[4], T[5]); q(V[1], V[2], T[2], T[1]); q(V[2], V[5], T[5], T[2]); q(V[3], V[0], T[0], T[3]); q(V[4], V[3], T[3], T[4]);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(f, 3)); g.userData.atap = true; return g;
}
/** Dinding segitiga di bawah atap pelana. */
export function sengkuap(w: number, h: number, d: number) { const s = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]), g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); return g; }
export const limas = (w: number, h: number, d: number) => { const g = new THREE.CylinderGeometry(0.02, Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); g.scale(w, h, d); g.userData.atap = true; return g; };
export function tanah(titik: Array<[number, number]>, tebal: number) { const s = new THREE.Shape(titik.map(([x, z]) => new THREE.Vector2(x, -z))), g = new THREE.ExtrudeGeometry(s, { depth: tebal, bevelEnabled: false, curveSegments: 4 }); g.rotateX(-Math.PI / 2); return g; }
export function papan(teks: string, latar: string, huruf: string, w = 256, h = 64) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; g.fillStyle = latar; g.fillRect(0, 0, w, h); g.strokeStyle = "#22304a"; g.lineWidth = 8; g.strokeRect(0, 0, w, h); g.fillStyle = huruf; g.font = `900 ${h * 0.58}px Archivo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(teks, w / 2, h / 2 + 3, w - 22); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

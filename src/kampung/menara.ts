// Suar di bukit: menara, apinya, dan suar-suar jauh yang menjawab bila apinya sudah penuh.
import * as THREE from "three";
import { taruh, type Tukang } from "./tukang";
export const MENARA: [number, number] = [1.3, -12.2], PUNCAK = 5.05;
/** Bukit, tangga, dan menaranya; ikut menyatu dengan bangunan lain supaya bisa diketuk. */
export function menara(T: Tukang) {
  const [x, z] = MENARA; T.tambah(new THREE.CylinderGeometry(1.15, 2.15, 1.05, 11), 0x86c25a, taruh(x, 0.5, z, 0.3), 0.05, true, 0.05); T.tambah(new THREE.CylinderGeometry(0.98, 1.1, 0.3, 11), 0xb9b2a5, taruh(x, 1.12, z, 0.3), 0.04);
  for (let i = 0; i < 6; i++) T.kotak(0.62, 0.16 + i * 0.17, 0.26, 0xcfc8ba, x + 0.15, 0, z + 2.35 - i * 0.24, 0, 0.025);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) T.tambah(new THREE.CylinderGeometry(0.075, 0.1, 3.1, 6), 0x8f633c, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-b * 0.075, 0, a * 0.075)).setPosition(x + a * 0.5, 2.75, z + b * 0.5), 0.03);
  for (const [y, w] of [[1.95, 1.16], [3.05, 0.98]] as const) { for (const s of [-1, 1]) { T.kotak(w, 0.09, 0.07, 0xa87545, x, y, z + (s * w) / 2, 0, 0.022); T.kotak(0.07, 0.09, w, 0xa87545, x + (s * w) / 2, y, z, 0, 0.022); } }
  T.kotak(1.62, 0.14, 1.62, 0xc99a62, x, 4.18, z, 0, 0.04); for (const s of [-1, 1]) { T.kotak(1.62, 0.07, 0.06, 0x8f633c, x, 4.62, z + s * 0.78, 0, 0.02); T.kotak(0.06, 0.07, 1.62, 0x8f633c, x + s * 0.78, 4.62, z, 0, 0.02); for (const q of [-1, 1]) T.kotak(0.07, 0.42, 0.07, 0x8f633c, x + s * 0.78, 4.3, z + q * 0.78, 0, 0.02); }
  T.tambah(new THREE.CylinderGeometry(0.56, 0.3, 0.42, 10), 0x4a5568, taruh(x, 4.56, z), 0.035); for (let i = 0; i < 4; i++) T.tambah(new THREE.CylinderGeometry(0.07, 0.07, 0.92, 6), 0x7a4a34, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.PI / 2, 0, (i * Math.PI) / 4 + 0.2)).setPosition(x, 4.8 + (i % 2) * 0.09, z), 0.022);
}
const JAUH: Array<[number, number, number]> = [[-21, -29, 2.6], [-9, -37, 3.2], [6, -33, 2.3], [17, -36, 3], [28, -26, 2.4], [-31, -18, 2.8], [34, -12, 2.2]];
export class Api {
  readonly g = new THREE.Group(); private lidah: THREE.Mesh[] = []; private sinar: THREE.Sprite; private kecil: Array<{ g: THREE.Group; s: THREE.Sprite }> = []; private n = 0; private lalu = 0; private kini = 0;
  constructor(tx: THREE.Texture, pasang: (f: (t: Tukang) => void, ke: THREE.Object3D) => void) {
    for (const [r, h, w] of [[0.5, 1.7, 0xf2662b], [0.35, 1.25, 0xffb02e], [0.19, 0.75, 0xfff1b0]]) { const q = new THREE.ConeGeometry(r, h, 9, 3); q.translate(0, h / 2, 0); const p = q.getAttribute("position"); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; p.setX(i, p.getX(i) + Math.sin(y * 5) * 0.07 * y); if (y < 0.05) { p.setX(i, p.getX(i) * 0.62); p.setZ(i, p.getZ(i) * 0.62); } } const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: w, depthTest: r === 0.5 })); m.userData.nyala = true; m.renderOrder = r === 0.5 ? 3 : r === 0.35 ? 4 : 5; this.lidah.push(m); this.g.add(m); }
    this.sinar = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.g.add(this.sinar); this.sinar.position.y = 0.7; this.g.position.set(MENARA[0], PUNCAK - 0.28, MENARA[1]);
    for (const [x, z, s] of JAUH) { const g = new THREE.Group(); pasang((t) => t.tambah(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0x6fae7c, new THREE.Matrix4().makeScale(s * 1.7, s * 0.62, s * 1.2), 0.07, true, 0.03).tambah(new THREE.ConeGeometry(1, 1, 9), 0xb98a5e, new THREE.Matrix4().makeRotationX(Math.PI).premultiply(new THREE.Matrix4().makeScale(s * 1.66, s * 0.8, s * 1.17)).premultiply(new THREE.Matrix4().makeTranslation(0, -s * 0.4, 0)), 0.07, false, 0.05).kotak(0.3, 1.5, 0.3, 0x8f633c, 0, s * 0.55, 0, 0, 0.05), g); const a = new THREE.Sprite(this.sinar.material.clone()); a.position.y = s * 0.55 + 1.8; g.add(a); g.position.set(x, -1.4, z); this.kecil.push({ g, s: a }); }
  }
  pulau() { return this.kecil.map((k) => k.g); }
  /** 0 = gelap, 1 = menyala penuh. */
  atur(n: number, langsung = false) { this.n = n; if (langsung) this.kini = n; }
  private bara: THREE.Points | null = null; private laju: number[] = []; private umur = 9;
  /** Bara beterbangan saat kayu baru masuk ke api. */
  letup() { if (!this.bara) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(270), 3)); this.bara = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffb02e, size: 0.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.bara.frustumCulled = false; this.bara.userData.nyala = true; this.g.add(this.bara); }
    const p = this.bara.geometry.getAttribute("position"); this.laju = []; for (let i = 0; i < 90; i++) { const a = Math.random() * 6.28, r = Math.random() * 0.4; p.setXYZ(i, Math.cos(a) * r, 0.3 + Math.random() * 0.5, Math.sin(a) * r); this.laju.push(Math.cos(a) * (0.2 + Math.random() * 0.7), 1.1 + Math.random() * 2.3, Math.sin(a) * (0.2 + Math.random() * 0.7)); } p.needsUpdate = true; this.umur = 0; }
  gerak(ms: number, lj: number, diam: boolean, malam: boolean) {
    if (this.bara) { this.bara.visible = this.umur < 3.4 && !diam; if (this.bara.visible) { const dt = Math.min(0.05, (ms - this.lalu) / 1000), p = this.bara.geometry.getAttribute("position"); this.umur += dt; for (let i = 0; i < 90; i++) p.setXYZ(i, p.getX(i) + (this.laju[i * 3] + Math.sin(ms / 300 + i) * 0.4) * dt, p.getY(i) + this.laju[i * 3 + 1] * dt * Math.max(0.25, 1 - this.umur / 4), p.getZ(i) + this.laju[i * 3 + 2] * dt); p.needsUpdate = true; (this.bara.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - this.umur / 3.4); } } this.lalu = ms;
    this.kini += (this.n - this.kini) * (diam ? 1 : lj * 0.6); const k = this.kini < 0.01 ? 0 : 0.42 + this.kini * 1.08, g = diam ? 0 : ms / 130; this.g.visible = k > 0;
    this.lidah.forEach((m, i) => { m.scale.set(k * (1 + Math.sin(g + i) * 0.06), k * (1 + Math.sin(g * 1.3 + i * 2) * 0.13), k * (1 + Math.cos(g + i) * 0.06)); m.rotation.y = g * 0.12 + i; });
    this.sinar.scale.setScalar(k * (malam ? 9 : 4.6) * (1 + Math.sin(g * 0.7) * 0.05)); (this.sinar.material as THREE.SpriteMaterial).opacity = malam ? 0.95 : 0.55;
    const berapa = this.n >= 1 ? this.kecil.length : Math.floor(this.kini * 4); this.kecil.forEach(({ s }, i) => { s.visible = i < berapa; s.scale.setScalar((malam ? 5.5 : 3.6) * (1 + Math.sin(g * 0.5 + i * 2) * 0.1)); });
  }
}

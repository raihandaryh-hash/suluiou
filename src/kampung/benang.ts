// Benang antarwarga: lengkung dari satu orang ke orang lain, dengan butir yang berjalan ke arah pengaruhnya.
import * as THREE from "three";
import type { IdWajah } from "@/data/seratusContent";
export interface Untai { dari: IdWajah; ke: IdWajah; warna: number }
export class Jaring {
  readonly g = new THREE.Group(); private U: Array<{ k: THREE.CatmullRomCurve3; b: THREE.Mesh[] }> = []; private mulai = 0;
  buang() { this.g.traverse((x) => { const m = x as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose?.(); }); this.g.clear(); this.U = []; }
  pasang(L: Untai[], di: (w: IdWajah) => [number, number, number], tebal = 1) {
    this.buang(); this.mulai = 0; for (const u of L) {
      const a = new THREE.Vector3(...di(u.dari)), c = new THREE.Vector3(...di(u.ke)), j = a.distanceTo(c), t = a.clone().lerp(c, 0.5); t.y += (1.1 + j * 0.26) * (tebal < 1 ? 0.62 : 1); const p = a.clone().lerp(t, 0.5), q = t.clone().lerp(c, 0.5); p.y += j * 0.07; q.y += j * 0.07;
      const k = new THREE.CatmullRomCurve3([a, p, t, q, c]), n = Math.max(14, Math.round(j * 3)); const luar = new THREE.Mesh(new THREE.TubeGeometry(k, n, 0.115 * tebal, 6), new THREE.MeshBasicMaterial({ color: 0x22304a })), dalam = new THREE.Mesh(new THREE.TubeGeometry(k, n, 0.07 * tebal, 6), new THREE.MeshBasicMaterial({ color: u.warna }));
      luar.renderOrder = 6; dalam.renderOrder = 7; for (const m of [luar, dalam]) { m.material.depthTest = false; m.material.transparent = true; m.userData.nyala = true; }
      const b = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2 * tebal, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true })); m.renderOrder = 8; m.userData.nyala = true; return m; }); this.g.add(luar, dalam, ...b); this.U.push({ k, b });
    }
  }
  gerak(ms: number, diam: boolean) {
    if (!this.U.length) return; this.mulai ||= ms; const m = diam ? 1 : Math.min(1, (ms - this.mulai) / 500); this.g.children.forEach((x) => { ((x as THREE.Mesh).material as THREE.Material).opacity = m; });
    for (const { k, b } of this.U) b.forEach((x, i) => { const u = diam ? 0.72 : (ms / 2600 + i * 0.5) % 1; k.getPoint(u, x.position); x.scale.setScalar(diam && i ? 0 : 0.6 + Math.sin(u * Math.PI) * 0.5); });
  }
}

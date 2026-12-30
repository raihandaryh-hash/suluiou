// Cap jempol: adegan Orang Rimba. Pemain sungguh tidak bisa membaca suratnya sampai ia belajar hurufnya satu per satu.
import type { Lukis } from "./lukis";
import { acak, campur, halus, LANGIT, Panggung, type Bunyi } from "./panggung";
export type AdeganR = "hutan" | "surat" | "tebang" | "belajar" | "surat2" | "peta" | "kini" | "akhir";
export interface AlurR { a: AdeganR; lihat: string[]; huruf: number; patok: number }
export type LakuR = "timbang" | "terima" | "cap" | "lari" | "tulis" | "datang" | "tolak" | "patok" | "hariini" | "duduk";
/** Huruf yang dipelajari, sekelompok demi sekelompok. */
export const HURUF = ["AIU", "NTG", "KMH", "ESBD", "J"], PATOK = [240, 470, 700, 930];
export const rimbaBaru = (): AlurR => ({ a: "hutan", lihat: [], huruf: 0, patok: 0 });
const URUT: AdeganR[] = ["hutan", "surat", "tebang", "belajar", "surat2", "peta", "kini", "akhir"];
export function lakuRimba(S: AlurR, l: LakuR): AlurR {
  switch (S.a) {
    case "hutan": return l === "timbang" && !S.lihat.includes(l) ? { ...S, lihat: [...S.lihat, l] } : l === "terima" ? { ...S, a: "surat" } : S;
    case "surat": return l === "cap" ? { ...S, a: "tebang" } : S; case "tebang": return l === "lari" ? { ...S, a: "belajar" } : S;
    case "belajar": return l === "tulis" && S.huruf < HURUF.length ? { ...S, huruf: S.huruf + 1 } : l === "datang" && S.huruf >= HURUF.length ? { ...S, a: "surat2" } : S;
    case "surat2": return l === "tolak" ? { ...S, a: "peta" } : S; case "peta": return l === "patok" && S.patok < PATOK.length ? { ...S, patok: S.patok + 1 } : l === "hariini" && S.patok >= PATOK.length ? { ...S, a: "kini" } : S;
    case "kini": return l === "duduk" ? { ...S, a: "akhir" } : S; default: return S;
  }
}
export function rapikanRimba(x: unknown): AlurR | null { const o = x as AlurR | null; if (!o || typeof o !== "object" || !URUT.includes(o.a) || !Array.isArray(o.lihat)) return null; const n = (v: unknown, m: number) => Math.max(0, Math.min(m, Math.floor(Number(v)) || 0)); return { a: o.a, lihat: o.lihat.filter((y) => typeof y === "string").slice(0, 5), huruf: n(o.huruf, HURUF.length), patok: n(o.patok, PATOK.length) }; }
const TANDA = "▲●◆▼◀▶△○◇▽◁▷◈◉◎◐◑◒◓■◢◣◤◥▣□";
/** Teks seperti yang dilihat orang yang baru mengenal beberapa huruf: sisanya hanya bentuk. */
export const sepertiDilihat = (teks: string, dikenal: number) => { const K = HURUF.slice(0, dikenal).join(""); return [...teks].map((c) => { const i = c.charCodeAt(0) - 65; return { c: i < 0 || i > 25 || K.includes(c) ? c : TANDA[i], ya: i < 0 || i > 25 || K.includes(c) }; }); };
const LEBAR: Record<AdeganR, number> = { hutan: 860, surat: 860, tebang: 1080, belajar: 420, surat2: 420, peta: 1320, kini: 700, akhir: 700 };
export class Rimba extends Panggung<AlurR, LakuR> {
  private rebah = 0; private batas2 = 0; private lari = 0;
  constructor(c: HTMLCanvasElement, S: AlurR | null, diam: boolean) { super(c, S ?? rimbaBaru(), diam); }
  protected laku(S: AlurR, l: LakuR) { return lakuRimba(S, l); } protected lebar() { return LEBAR[this.S.a]; } protected rasio() { return ["surat", "belajar", "surat2"].includes(this.S.a) ? 0.78 : 0.69; }
  protected awal() { const a = this.S.a; return a === "surat" ? 690 : a === "belajar" || a === "surat2" ? 200 : a === "akhir" ? 430 : 40; } protected batas() { const S = this.S; return S.a === "hutan" ? 700 : S.a === "tebang" ? 850 : S.a === "peta" ? (S.patok < PATOK.length ? PATOK[S.patok] + 34 : 1240) : 470; }
  protected tetap() { return ["surat", "belajar", "surat2", "akhir"].includes(this.S.a); } protected fokus() { return this.S.a === "belajar" || this.S.a === "surat2" ? 215 - this.W / 2 : this.S.a === "tebang" ? this.x - this.W * 0.56 : super.fokus(); }
  protected masuk() { this.rebah = 0; this.lari = 0; this.batas2 = this.S.patok ? PATOK[this.S.patok - 1] + 80 : 0; } protected pukul(l: LakuR): Bunyi | null { return l === "tulis" || l === "patok" ? "ambil" : l === "cap" ? "banyak" : null; }
  protected tempat() { return this.S.a === "tebang" && this.x > 240 && this.x < 560 ? "izin" : this.S.a === "tebang" && this.x > 720 ? "pensil" : this.S.a === "peta" && this.S.patok >= PATOK.length && this.x > 1060 ? "besiap" : ""; }
  protected bisa(): LakuR | null { const S = this.S, x = this.x, d = (a: number, r = 38) => Math.abs(x - a) < r; switch (S.a) { case "hutan": return d(380, 60) && !S.lihat.includes("timbang") ? "timbang" : x > 650 ? "terima" : null; case "surat": return "cap"; case "tebang": return x > 790 ? "lari" : null; case "belajar": return S.huruf < HURUF.length ? "tulis" : "datang"; case "surat2": return "tolak"; case "peta": return S.patok < PATOK.length ? (d(PATOK[S.patok], 36) ? "patok" : null) : x > 1170 ? "hariini" : null; case "kini": return d(410, 54) ? "duduk" : null; default: return null; } }
  protected tanda(l: LakuR): [number, number] { return l === "timbang" ? [405, -96] : l === "terima" ? [742, -86] : l === "patok" ? [PATOK[Math.min(this.S.patok, 3)], -58] : l === "duduk" ? [440, -84] : this.tetap() ? [this.x, 48] : [this.x, -78]; }
  protected suasana() { const S = this.S; return S.a === "hutan" || S.a === "surat" ? LANGIT.hutan : S.a === "tebang" ? campur(LANGIT.hutan, LANGIT.senja, halus(80, 620, this.rebah)) : S.a === "belajar" ? campur(LANGIT.malam, LANGIT.fajar, S.huruf / HURUF.length) : S.a === "surat2" ? LANGIT.fajar : S.a === "peta" ? campur(LANGIT.sore, LANGIT.siang, halus(0, 800, this.batas2)) : LANGIT.sore; }
  protected tiap(dt: number) { if (this.S.a === "tebang") this.rebah = Math.max(this.rebah, this.x); if (this.pindah && this.S.a === "tebang") this.lari += dt; if (this.S.a === "peta") { const k = this.S.patok ? PATOK[this.S.patok - 1] + 140 : 0; this.batas2 += (k - this.batas2) * Math.min(1, dt * 1.8); } }
  /** Deretan pohon hutan. `u(x)`: 1 tegak, 0 sudah rebah, di antaranya sedang tumbang, di bawah 0 memang lapang. */
  private hutan(p: Lukis, l: number, u: (x: number) => number, abu: (x: number) => number) { for (let r = 0; r < 2; r++) for (let i = 0; i < l / 74; i++) { const x = 6 + i * 78 + r * 38 + acak(i, r) * 22, y = -14 + r * 5, k = u(x); if (k < 0) continue; if (k < 1 && r) p.sprite("tunggul", x, y + 4, { kering: 0.4 }); if (k <= 0) { if (r) p.sprite("batangrebah", x + 34, y + 10, { kering: 0.3 }); continue; } this.daun(["tinggi0", "rindang0", "tinggi1", "rindang1"][(i + r) % 4], x, y - (k < 1 ? 6 : 0), { angin: 2, rebah: k < 1 ? (1 - k) * (1 - k) * 1.5 : 0, kering: abu(x), kabut: r ? 0 : 0.14 }); } }
  private kejauhan(p: Lukis, hidup: number, malam = false) { p.langit(); p.bukit({ dasar: 40, tinggi: 34, rapat: 0.35, geser: 0.12, benih: 21, tajuk: 7, kabut: [0.45, 80, 0.4], gelap: hidup > 0.5 ? "#4d7a68" : "#7d6a62", terang: hidup > 0.5 ? "#9cc08a" : "#b0967c" }); for (const [q, kb, y, rx] of [[0.35, 0.7, -22, 74], [0.58, 0.48, -18, 92]] as const) { if (hidup > 0.05) for (let i = 0; i < 16; i++) if (acak(i, rx) < hidup) this.daun(i % 2 ? "tinggi0" : "tinggi1", i * rx + acak(i, y) * 44, y, { paralaks: q, kabut: kb, bayang: false, angin: 1 }); p.kabut(-110, -36, -18, 8, malam ? 0.4 : 0.65, q); } }
  protected lukis(p: Lukis, jalan: boolean) {
    const S = this.S, a = S.a, l = this.lebar(), HJ: [string, string] = ["#2b4f3b", "#7ea34a"];
    if (a === "hutan" || a === "surat") {
      this.kejauhan(p, 1); p.tanah({ hijau: 9e6, daun: HJ }); p.sinar(0.55, "#fff2b0", 0.32, 0.5, 0.4, 0.86); this.hutan(p, l, () => 1, () => 0); p.tapak(150, -4, 44); p.sprite("sudung", 150, -3); this.orangnya("r0", 212, 3); this.orangnya("r1", 240, 5, { balik: true }); for (let i = 0; i < 9; i++) this.daun(["pakis", "semak0"][i % 2], 60 + i * 96, 0, { angin: 1 }); p.sprite("timbangan", 400, 4); this.orangnya("toke", 450, 5, { balik: true }); this.orangnya("toke_kertas", 748, 6, { balik: true }); p.pendar(734, -30, 18, "#fff6de", 0.35); this.tokoh("rimba", this.x, 13, jalan); this.depan(["pakis", "semak0", "rumput", "pakis"], 44, [0.12, 0.2, 0.18]); this.serbuk(36, "#fff6c0", { laju: 4, naik: 0.012, k: 0.8 });
    }
    if (a === "tebang") {
      const k = this.rebah; this.kejauhan(p, 1 - halus(100, 640, k)); p.tanah({ hijau: -9e6, retak: 0.25, warna: ["#5f4234", "#a87a52"], daun: HJ }); this.hutan(p, l, (x) => (x > 960 ? 1 : 1 - halus(-20, 90, k + 46 - x)), (x) => halus(120, -40, x - k) * 0.5); for (let i = 0; i < 8; i++) { const x = 90 + i * 104; if (x < k) p.pendar(x, -30 - ((this.t * 8 + i * 19) % 90), 22, [0.45, 0.4, 0.42], 0.12, 0.7); }
      for (const [n, x] of [["r0", 742], ["r2", 716]] as const) this.orangnya(this.lari ? `${n}_j${Math.floor(this.t * 10) % 4}` : n, x - this.lari * 170, 5, { balik: this.lari > 0, napas: 0 }); this.orangnya(this.x > 700 ? "guru_pensil" : "guru", 880, 6, { balik: true }); if (this.x > 700) { p.lampu(862, -44, 70, "#ffe08a", 0.8); p.pendar(862, -48, 20, "#ffe08a", 0.5); }
      if (this.lari) { p.tapak(this.x - this.lari * 170, 13, 12); p.sprite(`rimba_j${Math.floor(this.t * 14) % 8}`, this.x - this.lari * 170, 13, { balik: true }); } else this.tokoh("rimba", this.x, 13, jalan); this.depan(["semak_kering", "rumput_kering"], 60, [0.2, 0.14, 0.16]); this.serbuk(40, "#ffc890", { laju: 14, naik: 0.03 });
    }
    if (a === "belajar" || a === "surat2") {
      const f = a === "surat2" ? 1 : S.huruf / HURUF.length; this.kejauhan(p, 0.7, true); p.tanah({ hijau: 9e6, daun: HJ }); this.hutan(p, l + 60, (x) => (x < 96 || x > 372 ? 1 : -1), () => 0); p.tapak(318, -4, 44); p.sprite("sudung", 318, -3); p.sprite("kayubakar", 226, 14); const q = 0.85 + Math.sin(this.t * 9) * 0.08 + Math.sin(this.t * 23) * 0.05; p.lampu(226, -8, 150, "#ff9a4a", (1.5 - f * 0.7) * q); p.pendar(226, -4, 60, "#ff8a3c", 0.28 * q); for (let i = 0; i < 7; i++) { const h = (this.t * 1.5 + i * 0.37) % 1; p.pendar(226 + Math.sin(i * 5 + this.t * 3) * 7 * (1 - h), 6 - h * 34, 11 * (1 - h) + 1, i % 2 ? "#ffb03c" : "#ff6e2a", 0.9 * (1 - h)); } for (let i = 0; i < 12; i++) { const h = (this.t * 0.35 + acak(i)) % 1; p.titik(226 + Math.sin(this.t + i * 2) * 16 * h, -h * 90, 1, 1, "#ffc060", 1 - h, { terang: true }); }
      this.orangnya("r0_tulis", 158, 9); this.orangnya("r2_tulis", 126, 5); this.orangnya("r1_tulis", 262, 9, { balik: true }); this.orangnya(a === "belajar" ? "guru_pensil" : "toke_kertas", 296, 8, { balik: true }); this.orangnya(a === "belajar" ? "rimba_tulis" : "rimba", 200, 16); this.depan(["pakis", "semak0", "rumput"], 46, [0.12, 0.15, 0.2]);
    }
    if (a === "peta") {
      const k = this.batas2; this.kejauhan(p, 0.25 + halus(0, 900, k) * 0.75); p.tanah({ hijau: k, retak: 0.3, warna: ["#5f4634", "#a87f58"], daun: HJ }); this.hutan(p, l, (x) => (x < k ? Math.min(1, 0.02 + halus(0, 90, k - x)) : acak(Math.round(x)) > 0.8 ? 1 : 0), (x) => (x < k ? 0 : 0.6)); PATOK.forEach((x, i) => { if (i < S.patok) { p.tapak(x, 5, 8); p.sprite("patok", x, 5); p.pendar(x, -32, 14, "#ffd86a", 0.4); } else if (i === S.patok) { p.lampu(x, -20, 60, "#ffe2a0", 0.6); p.pendar(x, -16, 26, "#ffe2a0", 0.25); p.sprite("patok", x, 5, { alfa: 0.55, bayang: false }); } });
      this.orangnya("pemuda0", 340, 4, { balik: true }); this.orangnya("pemuda1", 800, 4, { balik: true }); p.tapak(1150, -4, 44); p.sprite("sudung", 1150, -3); this.orangnya("pemuda0", 1096, 5); for (const [n, x] of [["r0", 1138], ["r1", 1162], ["r2", 1190]] as const) this.orangnya(n, x, 6, { balik: true }); this.tokoh("rimba", this.x, 14, jalan); this.depan(["pakis", "semak0", "rumput"], 46, [0.15, 0.24, 0.19]); this.serbuk(30, "#fff6c0", { laju: 6 });
    }
    if (a === "kini" || a === "akhir") {
      this.kejauhan(p, 0); p.tanah({ hijau: 9e6, daun: ["#4a6b3c", "#a3ad52"] }); for (let i = 0; i < 7; i++) this.daun(["kelapa", "rindang0", "pisang"][i % 3], 16 + i * 116, -12, { angin: 3 }); p.tapak(230, -5, 84); p.sprite("kelas", 230, -4); p.tapak(448, 6, 34); p.sprite("bangku", 448, 6); this.orangnya("teman_duduk", 458, 1, { balik: true }); if (a === "kini") p.lampu(448, -30, 70, "#ffd9a0", 0.5); this.tokoh("aku", this.x, 14, jalan); this.depan(["ilalang", "rumput", "semak0"], 48, [0.24, 0.2, 0.24]); this.serbuk(30, "#ffdca0", { laju: 9 });
    }
  }
}

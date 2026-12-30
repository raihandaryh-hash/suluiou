// Cap jempol: adegan Orang Rimba. Pemain sungguh tidak bisa membaca suratnya sampai ia belajar hurufnya satu per satu.
import { acak, Panggung, type Bunyi } from "./panggung";
export type AdeganR = "hutan" | "surat" | "tebang" | "belajar" | "surat2" | "peta" | "kini" | "akhir";
export interface AlurR { a: AdeganR; lihat: string[]; huruf: number; patok: number }
export type LakuR = "timbang" | "terima" | "cap" | "lari" | "tulis" | "datang" | "tolak" | "patok" | "hariini" | "duduk";
/** Huruf yang dipelajari, sekelompok demi sekelompok. */
export const HURUF = ["AIU", "NTG", "KMH", "ESBD", "J"], PATOK = [200, 390, 580, 770];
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
const LEBAR: Record<AdeganR, number> = { hutan: 640, surat: 640, tebang: 760, belajar: 300, surat2: 300, peta: 1040, kini: 520, akhir: 520 };
export class Rimba extends Panggung<AlurR, LakuR> {
  private rebah = 0; private batas2 = 0; private lari = 0;
  constructor(c: HTMLCanvasElement, S: AlurR | null, diam: boolean) { super(c, S ?? rimbaBaru(), diam); }
  protected laku(S: AlurR, l: LakuR) { return lakuRimba(S, l); } protected lebar() { return LEBAR[this.S.a]; }
  protected awal() { const a = this.S.a; return a === "surat" ? 500 : a === "belajar" || a === "surat2" ? 150 : 40; } protected batas() { const S = this.S; return S.a === "hutan" ? 530 : S.a === "tebang" ? 610 : S.a === "peta" ? (S.patok < PATOK.length ? PATOK[S.patok] + 30 : 1000) : 400; }
  protected tetap() { return ["surat", "belajar", "surat2", "akhir"].includes(this.S.a); }
  protected masuk() { this.rebah = 0; this.lari = 0; this.batas2 = this.S.patok ? PATOK[this.S.patok - 1] + 60 : 0; } protected pukul(l: LakuR): Bunyi | null { return l === "tulis" || l === "patok" ? "ambil" : l === "cap" ? "banyak" : null; }
  protected tempat() { return this.S.a === "tebang" && this.x > 180 && this.x < 420 ? "izin" : this.S.a === "tebang" && this.x > 520 ? "pensil" : this.S.a === "peta" && this.S.patok >= PATOK.length && this.x > 850 ? "besiap" : ""; }
  protected bisa(): LakuR | null { const S = this.S, x = this.x, d = (a: number, r = 34) => Math.abs(x - a) < r; switch (S.a) { case "hutan": return d(262, 50) && !S.lihat.includes("timbang") ? "timbang" : x > 484 ? "terima" : null; case "surat": return "cap"; case "tebang": return x > 560 ? "lari" : null; case "belajar": return S.huruf < HURUF.length ? "tulis" : "datang"; case "surat2": return "tolak"; case "peta": return S.patok < PATOK.length ? (d(PATOK[S.patok], 30) ? "patok" : null) : x > 940 ? "hariini" : null; case "kini": return d(330, 50) ? "duduk" : null; default: return null; } }
  protected tiap(dt: number) { if (this.S.a === "tebang") this.rebah = Math.max(this.rebah, this.x); if (this.pindah && this.S.a === "tebang") this.lari += dt; if (this.S.a === "peta") { const k = this.S.patok ? PATOK[this.S.patok - 1] + 110 : 0; this.batas2 += (k - this.batas2) * Math.min(1, dt * 1.8); } }
  private dia(jalan: boolean) { const x = this.x - this.lari * 120; this.sprite(jalan && Math.floor(this.t * 6) % 2 ? "rimba_j" : "rimba", x, this.G + 9 - (jalan && Math.floor(this.t * 12) % 2 ? 1 : 0), { balik: this.arah < 0 || this.lari > 0 }); }
  /** Deretan pohon hutan; `tegak(x)` menentukan mana yang masih berdiri. */
  private hutan(l: number, tegak: (x: number) => boolean, abu: (x: number) => boolean) { const G = this.G; for (let r = 0; r < 2; r++) for (let i = 0; i < l / 52; i++) { const x = 10 + i * 52 + r * 25 + acak(i, r) * 14, y = G - 15 + r * 4; if (tegak(x)) this.sprite((i + r) % 3 ? "pohon" : "pohon2", x, y, { abu: abu(x) }); else if (r) this.sprite("tunggul", x, y + 4, { abu: true }); } }
  protected lukis(jalan: boolean) {
    const { g, G, S } = this, a = S.a, l = this.lebar();
    if (a === "hutan" || a === "surat") { this.langit(1); this.tanah(9e9, false); this.hutan(l, () => true, () => false); this.sprite("sudung", 110, G - 6); this.sprite("r0", 150, G + 3); this.sprite("r1", 172, G + 5); this.sprite("timbangan", 290, G + 3); this.sprite("toke", 326, G + 5); this.sprite("toke_kertas", 556, G + 5); this.dia(jalan); }
    if (a === "tebang") { const k = this.rebah; this.langit(Math.max(0, 1 - k / 420)); this.tanah(-9e9, true); this.hutan(l, (x) => x > k + 60 && x < 700, (x) => x < k + 150); for (let i = 0; i < 8; i++) { const x = 60 + i * 78; if (x < k) { const X = Math.round(x - this.kam); g.fillStyle = "#1e1a29"; g.fillRect(X - 24, G + 1, 52, 9); g.fillStyle = "#8f633c"; g.fillRect(X - 23, G + 2, 50, 7); g.fillStyle = "#f0dcb4"; g.fillRect(X + 24, G + 2, 4, 7); } } for (const [n, x] of [["r0", 540], ["r2", 520]] as const) this.sprite(n, x - this.lari * 130, G + 4, { balik: this.lari > 0 }); this.sprite("guru", 650, G + 5); if (this.x > 500) this.sprite("pensil", 636, G - 22 + (this.diam ? 0 : Math.round(Math.sin(this.t * 3) * 2))); this.dia(jalan); }
    if (a === "belajar" || a === "surat2") { this.langit(0.35); this.tanah(-9e9, true); this.hutan(l + 60, (x) => x < 60 || x > 250, () => false); this.sprite("sudung", 214, G - 6); this.cahaya(150, G + 4, 60, 0.25); for (const [n, x] of [["r0", 118], ["r1", 182], ["r2", 98]] as const) this.sprite(n, x, G + 5, { balik: x > 150 }); if (a === "belajar") this.sprite("guru", 206, G + 6); else this.sprite("toke_kertas", 214, G + 6); this.sprite(a === "belajar" ? "rimba_belakang" : "rimba", 150, G + 10); }
    if (a === "peta") { const k = this.batas2; this.langit(Math.min(1, k / 800)); this.tanah(k, true); this.hutan(l, (x) => x < k || acak(Math.round(x)) > 0.8, (x) => x >= k); PATOK.forEach((x, i) => { if (i < S.patok) this.sprite("patok", x, G + 3); else if (i === S.patok) this.sprite("patok", x, G + 3, { abu: true, alfa: 0.65 }); }); this.sprite("pemuda0", 300, G + 3); this.sprite("pemuda1", 660, G + 3); this.sprite("sudung", 900, G - 6); this.sprite("pemuda0", 868, G + 4); for (const [n, x] of [["r0", 896], ["r1", 914], ["r2", 932]] as const) this.sprite(n, x, G + 5, { balik: true }); const u = this.x; this.sprite(jalan && Math.floor(this.t * 6) % 2 ? "rimba_j" : "rimba", u, G + 9, { balik: this.arah < 0 }); }
    if (a === "kini" || a === "akhir") { this.langit(0); this.tanah(-9e9, true); for (let i = 0; i < 6; i++) this.sprite(["kelapa", "pohon2", "pisang"][i % 3], 20 + i * 98, G - 12, { abu: true }); this.sprite("kelas", 210, G - 9, { abu: true }); const X = Math.round(350 - this.kam); g.fillStyle = "#1e1a29"; g.fillRect(X - 26, G - 8, 52, 6); g.fillRect(X - 22, G - 4, 5, 12); g.fillRect(X + 17, G - 4, 5, 12); g.fillStyle = "#b98654"; g.fillRect(X - 25, G - 7, 50, 4); this.sprite("w5d", 354, G + 1); this.sprite(jalan ? `aku${Math.floor(this.t * 7) % 3}` : "aku3", this.x, G + 9, { balik: this.arah < 0, dari2: true }); }
  }
}

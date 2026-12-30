// Angin dari rak buku: adegan-adegan kisah William Kamkwamba. Intinya melihat benda rongsokan sebagai bagian dari sesuatu yang belum ada.
import { acak, Panggung, type Bunyi } from "./panggung";
export type AdeganA = "rumah" | "rak" | "barang" | "menara" | "lampu" | "air" | "kini" | "akhir";
export type Benda = "kipas" | "sok" | "sepeda" | "pipa" | "ban" | "panci" | "radio";
export interface AlurA { a: AdeganA; lihat: string[]; dapat: number; tinggi: number; salah: Benda | "" }
export type LakuA = "makan" | "sekolah" | "pustaka" | "buku0" | "buku1" | "buku2" | "bawa" | "pasang" | "sambung" | "pagi" | "hariini" | "hp" | `coba_${Benda}`;
/** Urutan yang dicari di gambar buku, dan benda yang dipakai William untuk itu. */
export const BUTUH: Benda[] = ["kipas", "sok", "sepeda", "pipa"], TINGGI = 5;
const DI: Array<[Benda, number]> = [["ban", 84], ["pipa", 168], ["panci", 246], ["sepeda", 330], ["radio", 412], ["sok", 486], ["kipas", 566]];
const LEBAR: Record<AdeganA, number> = { rumah: 640, rak: 200, barang: 650, menara: 420, lampu: 420, air: 900, kini: 520, akhir: 520 }, URUT: AdeganA[] = ["rumah", "rak", "barang", "menara", "lampu", "air", "kini", "akhir"];
export const anginBaru = (): AlurA => ({ a: "rumah", lihat: [], dapat: 0, tinggi: 0, salah: "" });
const lihat = (S: AlurA, x: string): AlurA => (S.lihat.includes(x) ? S : { ...S, lihat: [...S.lihat, x] });
export function lakuAngin(S: AlurA, l: LakuA): AlurA {
  if (S.a === "rumah") return l === "makan" || l === "sekolah" ? lihat(S, l) : l === "pustaka" && S.lihat.includes("sekolah") ? { ...S, a: "rak" } : S;
  if (S.a === "rak") return l === "bawa" && S.lihat.includes("buku2") ? { ...S, a: "barang" } : l.startsWith("buku") ? lihat(S, l) : S;
  if (S.a === "barang" && l.startsWith("coba_")) { const b = l.slice(5) as Benda; if (BUTUH.indexOf(b) < S.dapat && BUTUH.includes(b)) return S; return b !== BUTUH[S.dapat] ? { ...S, salah: b } : { ...S, salah: "", dapat: S.dapat + 1, a: S.dapat + 1 >= BUTUH.length ? "menara" : "barang" }; }
  if (S.a === "menara") return l === "pasang" && S.tinggi < TINGGI ? { ...S, tinggi: S.tinggi + 1 } : l === "sambung" && S.tinggi >= TINGGI ? { ...S, a: "lampu" } : S;
  if (S.a === "lampu") return l === "pagi" ? { ...S, a: "air" } : S;
  if (S.a === "air") return l === "hariini" ? { ...S, a: "kini" } : S;
  if (S.a === "kini") return l === "hp" ? { ...S, a: "akhir" } : S;
  return S;
}
export function rapikanAngin(x: unknown): AlurA | null { const o = x as AlurA | null; if (!o || typeof o !== "object" || !URUT.includes(o.a) || !Array.isArray(o.lihat)) return null; const n = (v: unknown, m: number) => Math.max(0, Math.min(m, Math.floor(Number(v)) || 0)); return { a: o.a, lihat: o.lihat.filter((y) => typeof y === "string").slice(0, 9), dapat: n(o.dapat, BUTUH.length), tinggi: n(o.tinggi, TINGGI), salah: "" }; }

export class Angin extends Panggung<AlurA, LakuA> {
  private angin = 0; private putaran = 0; private nyala = 0; private lamaDiam = 0;
  constructor(c: HTMLCanvasElement, S: AlurA | null, diam: boolean) { super(c, S ?? anginBaru(), diam); }
  protected laku(S: AlurA, l: LakuA) { return lakuAngin(S, l); } protected lebar() { return LEBAR[this.S.a]; }
  protected awal() { return this.S.a === "rumah" ? (this.S.lihat.includes("sekolah") ? 420 : 40) : this.S.a === "menara" ? 150 : this.S.a === "lampu" ? 300 : this.S.a === "kini" ? 40 : 30; }
  protected batas() { return this.S.a === "rak" ? 178 : this.S.a === "rumah" ? 610 : this.S.a === "barang" ? 625 : this.S.a === "air" ? 850 : this.S.a === "lampu" ? 400 : 470; }
  protected tetap() { return this.S.a === "menara" || this.S.a === "akhir"; } protected rasio() { return this.S.a === "menara" || this.S.a === "lampu" ? 0.76 : 0.7; }
  protected fokus() { return this.S.a === "menara" ? 190 - this.W / 2 : this.x - this.W * 0.45; }
  protected pukul(l: LakuA): Bunyi | null { return l === "pasang" ? "ambil" : null; }
  protected masuk() { this.angin = this.S.a === "lampu" || this.S.a === "air" ? 1 : 0; this.nyala = 0; this.lamaDiam = 0; }
  protected tempat() { const S = this.S; return S.a === "menara" && S.tinggi >= TINGGI && this.angin > 0.5 ? "angin" : S.a === "lampu" && this.lamaDiam > 5.5 ? "kata" : S.a === "lampu" && this.nyala > 0.9 ? "antre" : S.a === "air" && this.x > 200 && this.x < 420 ? "gagal" : S.a === "air" && this.x > 600 ? "keran" : ""; }
  protected bisa(): LakuA | null {
    const S = this.S, x = this.x, d = (a: number, r = 30) => Math.abs(x - a) < r;
    switch (S.a) {
      case "rumah": return d(176, 36) && !S.lihat.includes("makan") ? "makan" : d(400, 50) && !S.lihat.includes("sekolah") ? "sekolah" : x > 520 && S.lihat.includes("sekolah") ? "pustaka" : null;
      case "rak": return d(44, 26) && !S.lihat.includes("buku0") ? "buku0" : d(100, 26) && !S.lihat.includes("buku1") ? "buku1" : S.lihat.includes("buku2") ? "bawa" : d(156, 30) ? "buku2" : null;
      case "barang": { const b = DI.find(([n, p]) => d(p, 32) && !(BUTUH.indexOf(n) >= 0 && BUTUH.indexOf(n) < S.dapat) && n !== S.salah); return b ? `coba_${b[0]}` : null; }
      case "menara": return S.tinggi < TINGGI ? "pasang" : this.angin > 0.9 ? "sambung" : null;
      case "lampu": return this.nyala > 0.9 && this.lamaDiam > 8 ? "pagi" : null; case "air": return x > 800 ? "hariini" : null; case "kini": return d(400, 40) ? "hp" : null; default: return null;
    }
  }
  protected tiap(dt: number) {
    const S = this.S; if (S.a === "menara" && S.tinggi >= TINGGI) { this.lamaDiam += dt; if (this.lamaDiam > 4.2) this.angin = Math.min(1, this.angin + dt * 0.35); }
    this.putaran += dt * this.angin * 7; if (S.a === "lampu") { this.nyala = Math.min(1, this.nyala + dt * 0.45); if (this.nyala > 0.9) this.lamaDiam += dt; }
  }
  /** Kincirnya: tiang kayu yang naik setingkat demi setingkat, lalu baling-balingnya. */
  private kincir(x: number, dasar: number, tingkat: number, k = 1, dunia = true) {
    const g = this.g, X = Math.round(dunia ? x - this.kam : x), t = 22 * k, h = tingkat * t, garis = (x1: number, y1: number, x2: number, y2: number, w: string) => { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (const [q, l] of [["#1e1a29", 2], [w, 0]] as const) { g.fillStyle = q; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x1 + ((x2 - x1) * i) / n) - (l ? 1 : 0), Math.round(y1 + ((y2 - y1) * i) / n) - (l ? 1 : 0), 2 + l, 2 + l); } };
    for (const s of [-1, 1, 0]) garis(X + s * 24 * k, dasar + (s ? 0 : 5 * k), X + s * 24 * k * (1 - tingkat / (TINGGI + 0.7)), dasar - h, s ? "#b98654" : "#8f633c"); for (let i = 1; i < tingkat; i++) { const w = 24 * k * (1 - i / (TINGGI + 0.7)); garis(X - w, dasar - i * t, X + w, dasar - i * t, "#d9b77e"); }
    if (tingkat < TINGGI) return; const py = dasar - h - 5 * k; g.save(); g.translate(X, py); g.rotate(this.putaran + 0.4); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillStyle = "#1e1a29"; g.fillRect(4 * k, -4 * k, 35 * k, 9 * k); g.fillStyle = "#cfeef5"; g.fillRect(5 * k, -3 * k, 33 * k, 7 * k); g.fillStyle = "#f29a4a"; g.fillRect(2 * k, -2 * k, 11 * k, 5 * k); } g.restore(); g.fillStyle = "#1e1a29"; g.fillRect(X - 4 * k, py - 4 * k, 9 * k, 9 * k); g.fillStyle = "#8d8f98"; g.fillRect(X - 3 * k, py - 3 * k, 7 * k, 7 * k);
  }
  /** Ladang jagung: batang kering, atau hijau sesudah ada air. */
  private jagung(x: number, w: number, hijau: boolean) { const g = this.g, G = this.G, X = Math.round(x - this.kam); for (let r = 0; r < 2; r++) for (let i = 0; i < w; i += 12) { const u = X + i + r * 6, y = G + 2 + r * 8, b = this.diam ? 0 : Math.round(Math.sin(this.t * 1.7 + (x + i) / 20) * (0.4 + this.angin)), h = (hijau ? 30 : 15) + Math.floor(acak(x + i, r) * 6), w1 = hijau ? "#2f7a55" : "#8f7b5c", w2 = hijau ? "#9bc95a" : "#c2ad85"; g.fillStyle = "#1e1a29"; g.fillRect(u - 1, y - h, 4, h); g.fillStyle = w1; g.fillRect(u, y - h, 2, h); g.fillStyle = w2; for (let k = 5; k < h - 2; k += 6) { const s = (k / 6) % 2 < 1 ? 1 : -1; for (let j = 1; j < 7; j++) g.fillRect(u + (s > 0 ? 1 + j : -j) + (j > 3 ? b : 0), y - h + k + (hijau ? -j + Math.floor((j * j) / 8) : Math.floor(j / 1.5)), 1, 2); } if (hijau) { g.fillStyle = "#ffc22e"; g.fillRect(u + 2, y - h + 11, 3, 6); } } }
  private dia(jalan: boolean) { this.sprite(jalan && Math.floor(this.t * 6) % 2 ? "will_j" : "will", this.x, this.G + 9 - (jalan && Math.floor(this.t * 12) % 2 ? 1 : 0), { balik: this.arah < 0 }); }
  protected lukis(jalan: boolean) {
    const g = this.g, { W, H, G, S } = this, a = S.a; if (a === "rak") { this.pustaka(jalan); return; }
    const pulih = a === "air" ? 1 : 0; this.langit(pulih); this.tanah(pulih ? 9e9 : -9e9, true); const abu = !pulih;
    if (a === "rumah") { this.sprite("pohon2", 20, G - 12, { abu }); this.sprite("bata", 104, G - 9, { abu }); this.jagung(218, 92, false); this.sprite("kelas", 400, G - 9, { abu }); this.sprite("pohon", 492, G - 12, { abu }); this.sprite("pustaka", 566, G - 9); this.sprite("bapak", 186, G + 2); this.sprite("ibu", 206, G + 3); this.sprite("m2", 166, G + 4); if (S.lihat.includes("sekolah")) { /* pintunya tertutup buatnya */ } this.dia(jalan); }
    if (a === "barang") { for (const x of [40, 124, 210, 372, 452, 610]) this.sprite("rongsok", x, G - 4, { abu }); this.sprite("pohon2", 290, G - 12, { abu }); this.sprite("kelas", 540, G - 14, { abu }); for (const [n, x] of DI) if (!(BUTUH.indexOf(n) >= 0 && BUTUH.indexOf(n) < S.dapat)) this.sprite(`b_${n}`, x, G + 3 - (Math.abs(this.x - x) < 32 && !this.diam ? Math.abs(Math.round(Math.sin(this.t * 4) * 2)) : 0)); this.dia(jalan); }
    if (a === "menara" || a === "lampu") {
      this.sprite("pohon2", 14, G - 12, { abu }); this.sprite("bata", 300, G - 9, { abu: a === "menara" }); this.jagung(20, 80, false); this.kincir(190, G - 2, a === "lampu" ? TINGGI : S.tinggi);
      if (a === "menara") { const naik = Math.max(0, S.tinggi - 1) * 22; for (const [n, x] of [["m0", 56], ["m1", 78], ["m3", 100]] as const) if (S.tinggi > 1 && S.tinggi < TINGGI) this.sprite(n, x, G + 3); this.sprite("ibu", 262, G + 4, { balik: true }); if (S.tinggi > 0 && S.tinggi < TINGGI) this.sprite("will_belakang", 190, G - naik + 6); else this.sprite("will", 150, G + 9); if (this.angin > 0) { g.fillStyle = "#fff6de"; for (let i = 0; i < 16; i++) { const u = (i * 53 + this.t * 150 * this.angin) % (W + 60); g.fillRect(Math.round(u - 40), 30 + ((i * 37) % Math.max(40, G - 60)), 10 + (i % 3) * 7, 1); } } }
      else { this.malam(0.86); const n = Math.floor(this.nyala * 4.4); if (n) for (const [i, x] of [270, 334, 302, 318].entries()) if (i < n) this.cahaya(x, G - 34, 58, 0.34); if (this.nyala > 0.3) { for (const x of [-32, 32]) { const X = Math.round(300 + x - this.kam); g.fillStyle = "#1e1a29"; g.fillRect(X - 9, G - 47, 18, 17); g.fillStyle = "#ffe08a"; g.fillRect(X - 8, G - 46, 16, 15); } } const m = Math.min(1, this.lamaDiam / 4); for (const [i, n2] of ["m0", "m1", "m3", "m4", "m2"].entries()) this.sprite(n2, 30 + i * 24 + m * (56 + i * 10), G + 5 + (i % 2) * 2, { balik: true }); this.sprite("ibu", 352, G + 3, { balik: true }); this.sprite("bapak", 372, G + 2, { balik: true }); this.dia(jalan); }
    }
    if (a === "air") { for (let i = 0; i < 9; i++) this.sprite(i % 2 ? "pohon" : "pohon2", 30 + i * 110, G - 12); this.kincir(120, G - 4, TINGGI); this.jagung(200, 60, false); const X = Math.round(320 - this.kam); g.fillStyle = "#1e1a29"; g.fillRect(X - 2, G - 27, 7, 30); g.fillRect(X - 14, G - 29, 26, 5); g.fillStyle = "#8d8f98"; g.fillRect(X - 1, G - 26, 5, 28); g.fillStyle = "#62432f"; g.fillRect(X - 13, G - 28, 24, 3); this.jagung(420, 190, true); this.sprite("surya", 660, G - 2); this.sprite("tangki", 710, G - 1); this.jagung(770, 110, true); const q = Math.round(735 - this.kam); g.fillStyle = "#7fbfd6"; g.fillRect(q, G - 22, 2, 24); g.fillStyle = "#fff6de"; g.fillRect(q, G - 22 + Math.floor((this.t * 40) % 20), 1, 5); for (const [n, x] of [["ibu", 752], ["m2", 768], ["m0", 690], ["m1", 646]] as const) this.sprite(n, x, G + 4, { balik: x > 730 }); this.dia(jalan); }
    if (a === "kini" || a === "akhir") { for (let i = 0; i < 6; i++) this.sprite(["pohon2", "kelapa", "pisang"][i % 3], 20 + i * 96, G - 12, { abu: true }); this.sprite("gubuk", 200, G - 9, { abu: true }); const X = Math.round(400 - this.kam); g.fillStyle = "#1e1a29"; g.fillRect(X - 26, G - 12, 52, 6); g.fillRect(X - 22, G - 8, 5, 14); g.fillRect(X + 17, G - 8, 5, 14); g.fillStyle = "#b98654"; g.fillRect(X - 25, G - 11, 50, 4); if (a === "kini") { this.cahaya(400, G - 17, 34, 0.5); g.fillStyle = "#1e1a29"; g.fillRect(X - 5, G - 20, 11, 9); g.fillStyle = "#cfeef5"; g.fillRect(X - 4, G - 19, 9, 7); } this.sprite(jalan ? `aku${Math.floor(this.t * 7) % 3}` : "aku3", this.x, G + 9, { balik: this.arah < 0, dari2: true }); }
    void H;
  }
  private pustaka(jalan: boolean) {
    const g = this.g, { W, H, G, S } = this, k = Math.round(this.kam); g.fillStyle = "#24304a"; g.fillRect(0, 0, W, H); g.fillStyle = "#e7dcc2"; g.fillRect(0, G - 122, W, 122); g.fillStyle = "#d3c5a4"; for (let y = 0; y < 122; y += 11) for (let x = -((k % 26) + 26) + (Math.floor(y / 11) % 2) * 13; x < W; x += 26) { g.fillRect(x, G - 122 + y, 25, 1); g.fillRect(x, G - 122 + y, 1, 11); } g.fillStyle = "#1e1a29"; g.fillRect(0, G - 123, W, 1); g.fillRect(0, G, W, 1); g.fillStyle = "#9a7a58"; g.fillRect(0, G + 1, W, H); g.fillStyle = "#84664a"; for (let y = G + 9; y < H; y += 9) g.fillRect(0, y, W, 1);
    const C = ["#c8402f", "#24588a", "#2f7a55", "#ffc22e", "#6d4a7c", "#e8693a", "#8f633c", "#cfeef5"]; for (let r = 0; r < 3; r++) { const X = 14 - k, y = G - 76 + r * 27; g.fillStyle = "#1e1a29"; g.fillRect(X - 3, y - 22, 178, 27); g.fillStyle = "#62432f"; g.fillRect(X - 2, y - 21, 176, 25); g.fillStyle = "#3a2433"; g.fillRect(X, y - 20, 172, 20); for (let i = 0, u = 2; u < 166; i++) { const w = 4 + Math.floor(acak(i, r) * 4), h = 12 + Math.floor(acak(i, r + 9) * 7); if (acak(i, r + 4) > 0.24) { g.fillStyle = C[Math.floor(acak(i, r + 2) * 8)]; g.fillRect(X + u, y - h, w, h); g.fillStyle = "rgba(30,26,41,.45)"; g.fillRect(X + u + w - 1, y - h, 1, h); } u += w + (acak(i, r + 6) > 0.8 ? 6 : 1); } }
    // Tiga buku yang bisa diambil sedikit keluar dari raknya.
    for (const [i, x] of [44, 100, 156].entries()) if (!S.lihat.includes(`buku${i}`)) { const X = x - k, b = this.diam ? 0 : Math.round(Math.sin(this.t * 3 + i) * 1); g.fillStyle = "#1e1a29"; g.fillRect(X - 6, G - 47 + b, 12, 24); g.fillStyle = ["#2f7a55", "#c8402f", "#7fbfd6"][i]; g.fillRect(X - 5, G - 46 + b, 10, 22); g.fillStyle = "#fff6de"; g.fillRect(X - 3, G - 42 + b, 6, 4); }
    if (S.lihat.includes("buku2")) { const X = Math.round(W / 2), y = Math.max(108, Math.round(H * 0.24)); g.fillStyle = "#1e1a29"; g.fillRect(X - 73, y - 1, 146, 104); g.fillStyle = "#fff6de"; g.fillRect(X - 72, y, 71, 102); g.fillRect(X + 1, y, 71, 102); g.fillStyle = "#7fbfd6"; g.fillRect(X + 7, y + 7, 59, 74); g.fillStyle = "#9bc95a"; g.fillRect(X + 7, y + 69, 59, 12); this.angin = 0.35; this.kincir(X + 36, y + 76, TINGGI, 0.42, false); g.fillStyle = "#8d8f98"; for (let i = 0; i < 12; i++) g.fillRect(X - 64, y + 10 + i * 7, 30 + Math.floor(acak(i) * 26), 2); }
    this.dia(jalan);
  }
}

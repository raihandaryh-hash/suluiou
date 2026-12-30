// Angin dari rak buku: adegan-adegan kisah William Kamkwamba. Intinya melihat benda rongsokan sebagai bagian dari sesuatu yang belum ada.
import type { Lukis } from "./lukis";
import { acak, campur, halus, LANGIT, Panggung, type Bunyi } from "./panggung";
export type AdeganA = "rumah" | "rak" | "barang" | "menara" | "lampu" | "air" | "kini" | "akhir";
export type Benda = "kipas" | "sok" | "sepeda" | "pipa" | "ban" | "panci" | "radio";
export interface AlurA { a: AdeganA; lihat: string[]; dapat: number; tinggi: number; salah: Benda | "" }
export type LakuA = "makan" | "sekolah" | "pustaka" | "buku0" | "buku1" | "buku2" | "bawa" | "pasang" | "sambung" | "pagi" | "hariini" | "hp" | `coba_${Benda}`;
/** Urutan yang dicari di gambar buku, dan benda yang dipakai William untuk itu. */
export const BUTUH: Benda[] = ["kipas", "sok", "sepeda", "pipa"], TINGGI = 5;
const DI: Array<[Benda, number]> = [["ban", 110], ["pipa", 225], ["panci", 335], ["sepeda", 450], ["radio", 565], ["sok", 670], ["kipas", 785]];
const LEBAR: Record<AdeganA, number> = { rumah: 1080, rak: 270, barang: 900, menara: 480, lampu: 620, air: 1400, kini: 760, akhir: 760 }, URUT: AdeganA[] = ["rumah", "rak", "barang", "menara", "lampu", "air", "kini", "akhir"];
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

const TIANG = 235, TINGKAT = 31;
export class Angin extends Panggung<AlurA, LakuA> {
  private angin = 0; private putaran = 0; private nyala = 0; private lamaDiam = 0;
  constructor(c: HTMLCanvasElement, S: AlurA | null, diam: boolean) { super(c, S ?? anginBaru(), diam); }
  protected laku(S: AlurA, l: LakuA) { return lakuAngin(S, l); } protected lebar() { return LEBAR[this.S.a]; }
  protected awal() { return this.S.a === "rumah" ? (this.S.lihat.includes("sekolah") ? 660 : 50) : this.S.a === "menara" ? 170 : this.S.a === "lampu" ? 360 : this.S.a === "akhir" ? 500 : 40; }
  protected batas() { return { rumah: 940, rak: 236, barang: 860, menara: 400, lampu: 500, air: 1330, kini: 540, akhir: 540 }[this.S.a]; }
  protected tetap() { return this.S.a === "menara" || this.S.a === "akhir"; } protected rasio() { return this.S.a === "menara" || this.S.a === "lampu" ? 0.79 : this.S.a === "rak" ? 0.72 : 0.69; } protected jauh() { return this.S.a === "menara" ? 1 + halus(2, 5, this.S.tinggi) * 0.2 : this.S.a === "lampu" ? 1.12 : 1; }
  protected fokus() { return this.S.a === "menara" ? TIANG - this.W / 2 : this.S.a === "lampu" ? 330 - this.W * 0.56 : super.fokus(); } protected pendar() { return this.S.a === "lampu" ? 0.9 : 0.5; }
  protected pukul(l: LakuA): Bunyi | null { return l === "pasang" ? "ambil" : null; }
  protected masuk() { this.angin = this.S.a === "lampu" || this.S.a === "air" ? 1 : 0; this.nyala = 0; this.lamaDiam = 0; }
  protected tempat() { const S = this.S; return S.a === "menara" && S.tinggi >= TINGGI && this.angin > 0.5 ? "angin" : S.a === "lampu" && this.lamaDiam > 5.5 ? "kata" : S.a === "lampu" && this.nyala > 0.9 ? "antre" : S.a === "air" && this.x > 330 && this.x < 640 ? "gagal" : S.a === "air" && this.x > 930 ? "keran" : ""; }
  protected bisa(): LakuA | null {
    const S = this.S, x = this.x, d = (a: number, r = 34) => Math.abs(x - a) < r;
    switch (S.a) {
      case "rumah": return d(262, 46) && !S.lihat.includes("makan") ? "makan" : d(600, 60) && !S.lihat.includes("sekolah") ? "sekolah" : x > 830 && S.lihat.includes("sekolah") ? "pustaka" : null;
      case "rak": return d(60, 32) && !S.lihat.includes("buku0") ? "buku0" : d(134, 32) && !S.lihat.includes("buku1") ? "buku1" : S.lihat.includes("buku2") ? "bawa" : d(208, 34) ? "buku2" : null;
      case "barang": { const b = DI.find(([n, p]) => d(p, 36) && !(BUTUH.indexOf(n) >= 0 && BUTUH.indexOf(n) < S.dapat) && n !== S.salah); return b ? `coba_${b[0]}` : null; }
      case "menara": return S.tinggi < TINGGI ? "pasang" : this.angin > 0.9 ? "sambung" : null;
      case "lampu": return this.nyala > 0.9 && this.lamaDiam > 8 ? "pagi" : null; case "air": return x > 1250 ? "hariini" : null; case "kini": return d(480, 44) ? "hp" : null; default: return null;
    }
  }
  protected tanda(l: LakuA): [number, number] { return l === "makan" ? [262, -84] : l === "sekolah" ? [600, -100] : l === "pustaka" ? [900, -100] : l.startsWith("buku") ? [[60, 134, 208][Number(l[4])], -84] : l.startsWith("coba_") ? [this.x + 10, -78] : l === "hp" ? [505, -60] : l === "bawa" ? [this.x, 46] : l === "pasang" || l === "sambung" ? [TIANG, 46] : [this.x, -78]; }
  protected suasana() { const S = this.S; return S.a === "rak" ? RAK : S.a === "rumah" ? campur(LANGIT.siangKering, LANGIT.sore, halus(700, 980, this.x) * 0.4) : S.a === "barang" ? campur(LANGIT.siangKering, LANGIT.sore, 0.25 + S.dapat * 0.17) : S.a === "menara" ? campur(LANGIT.sore, LANGIT.senja, halus(0, 1, this.angin) * 0.75) : S.a === "lampu" ? LANGIT.malam : S.a === "air" ? LANGIT.siang : LANGIT.sore; }
  protected tiap(dt: number) {
    const S = this.S; if (S.a === "menara" && S.tinggi >= TINGGI) { this.lamaDiam += dt; if (this.lamaDiam > 4.2) this.angin = Math.min(1, this.angin + dt * 0.35); }
    this.putaran += dt * this.angin * 6; if (S.a === "lampu") { this.nyala = Math.min(1, this.nyala + dt * 0.45); if (this.nyala > 0.9) this.lamaDiam += dt; }
  }
  /** Kincirnya: tiang kayu yang naik setingkat demi setingkat, lalu baling-balingnya. */
  private kincir(p: Lukis, x: number, dasar: number, tingkat: number, k = 1) {
    const t = TINGKAT * k, h = tingkat * t, L = (i: number) => 34 * k * (1 - i / (TINGGI + 0.9)), W = ["#9c7048", "#b58a5a", "#86603f"]; p.tapak(x, dasar + 2, 40 * k, 0.35); if (tingkat) { p.balok(x, dasar + 6 * k, x, dasar - h - (tingkat < TINGGI ? 7 : 0) * k, 4 * k, W[2]); for (const s of [-1, 1]) p.balok(x + s * L(0), dasar, x + s * L(tingkat), dasar - h - (tingkat < TINGGI ? 7 : 0) * k, 4 * k, W[s > 0 ? 0 : 1]); }
    for (let i = 1; i <= Math.min(tingkat, TINGGI - 1); i++) p.balok(x - L(i) - 3 * k, dasar - i * t, x + L(i) + 3 * k, dasar - i * t, 3 * k, "#caa06a"); for (let i = 0; i < tingkat; i++) p.balok(x - L(i), dasar - i * t, x + L(i + 1), dasar - (i + 1) * t, 1.6 * k, "#a07a50", 0.6);
    if (tingkat < TINGGI) return; const y = dasar - h - 6 * k, a = this.putaran + 0.4; for (let i = 0; i < 4; i++) { const q = a + i * 1.5708, c = Math.cos(q), s = Math.sin(q); p.balok(x + c * 4 * k, y + s * 4 * k, x + c * 47 * k, y + s * 47 * k, 8 * k, "#d5e8ec"); p.balok(x + c * 3 * k, y + s * 3 * k, x + c * 15 * k, y + s * 15 * k, 5 * k, "#e28f42", 0); } p.balok(x - 5 * k, y, x + 5 * k, y, 9 * k, "#8d8f98");
  }
  /** Ladang jagung: batang kering, atau hijau sesudah ada air. */
  private jagung(p: Lukis, x: number, w: number, hijau: boolean) { void p; for (let r = 0; r < 2; r++) for (let i = 0; i < w; i += 17) this.daun(hijau ? (acak(x + i, r) > 0.5 ? "jagung" : "jagung2") : "jagung_kering", x + i + r * 8 + acak(x + i, r) * 5, -5 + r * 9, { angin: 2 + this.angin * 3, balik: acak(i, r + 3) > 0.5, bayang: r > 0 }); }
  private kejauhan(p: Lukis, hidup: number, abu: number) { p.langit(); p.bukit({ dasar: 20, tinggi: 34, rapat: 0.16, geser: 0.12, benih: 11, tajuk: 2, kabut: [0.5, 80, 0.4], gelap: hidup ? "#5c8b86" : "#8a7468", terang: hidup ? "#a5c79a" : "#c2a383" }); p.kabut(-80, -26, -14, 4, 0.7, 0.3); p.bukit({ dasar: 9, tinggi: 12, rapat: 0.7, geser: 0.4, benih: 13, tajuk: 6, kabut: [0.2, 40, 0.4], gelap: hidup ? "#3b7a55" : "#7d6248", terang: hidup ? "#8fb860" : "#bf9c68" }); for (let i = 0; i < this.lebar() / 130; i++) this.daun(["rindang2", "gersang1", "rindang1"][i % 3], i * 150 + acak(i, 21) * 60, -13, { paralaks: 0.7, kabut: 0.42, kering: abu * 0.7, bayang: false }); p.kabut(-54, -20, -10, 6, 0.55, 0.6); }
  protected lukis(p: Lukis, jalan: boolean) {
    const S = this.S, a = S.a, G = -this.G; if (a === "rak") { this.pustaka(p, jalan); return; } const air = a === "air", malam = a === "lampu"; this.kejauhan(p, air ? 1 : 0, air ? 0 : 0.8); p.tanah({ hijau: air ? 9e6 : -9e6, retak: 0.7, warna: ["#86593c", "#cf9e68"], daun: ["#3f7440", "#a9c455"] }); const kr = 0.35;
    if (a === "rumah") {
      this.daun("gersang0", 60, -11, { kering: kr }); p.tapak(172, -4, 66); p.sprite("bata", 172, -3); p.pendar(172, -18, 16, "#ff9e4a", 0.3); this.orangnya("bapak", 236, 2); this.orangnya("ibu", 290, 2, { balik: true }); this.orangnya("m2", 262, 5); p.sprite("tikar", 268, 11); p.sprite("b_panci", 264, 11); this.jagung(p, 340, 150, false);
      p.tapak(600, -5, 84); p.sprite("kelas", 600, -4); this.orangnya("m0", 540, 2); this.orangnya("m1", 558, 4); this.daun("rindang2", 728, -10, { kering: kr }); this.daun("semak_kering", 760, 0); p.tapak(900, -5, 84); p.sprite("pustaka", 900, -4); p.lampu(900, -40, 70, "#ffe0a0", 0.5); this.daun("rindang0", 1030, -11, { kering: 0.2 }); this.tokoh("will", this.x, 11, jalan); this.depan(["ilalang", "rumput_kering", "semak_kering"], 50, [0.34, 0.24, 0.2]); this.serbuk(34, "#ffdfa8", { laju: 15 });
    }
    if (a === "barang") {
      this.daun("gersang1", 30, -11, { kering: kr }); p.sprite("kelas", 760, -10, { kabut: 0.12 }); for (const [i, x] of [60, 168, 285, 395, 512, 620, 730, 850].entries()) p.sprite("rongsok", x, -2 - (i % 2) * 4, { balik: i % 2 > 0, kabut: 0.05 });
      for (const [n, x] of DI) if (!(BUTUH.indexOf(n) >= 0 && BUTUH.indexOf(n) < S.dapat)) { const dekat = Math.abs(this.x - x) < 36; if (dekat) { p.lampu(x, -20, 54, "#ffe2a0", 0.7); p.pendar(x, -14, 28, "#ffe2a0", 0.2); } p.tapak(x, 6, 22); p.sprite(`b_${n}`, x, 5 - (dekat && !this.diam ? Math.round(Math.abs(Math.sin(this.t * 3)) * 3) : 0)); }
      this.tokoh("will", this.x, 14, jalan); this.depan(["ilalang", "rumput_kering"], 52, [0.32, 0.22, 0.2]); this.serbuk(30, "#ffd9a0", { laju: 12 });
    }
    if (a === "menara") {
      this.daun("gersang0", 20, -11, { kering: kr }); this.jagung(p, 40, 90, false); p.sprite("bata", 408, -4); const n = Math.min(S.tinggi, TINGGI), pas = this.ayun > 0 ? Math.sin(this.ayun * 3.14) * 2 : 0; this.kincir(p, TIANG + pas * Math.sin(this.t * 60) * 0.4, 0, n);
      if (S.tinggi > 1 && S.tinggi < TINGGI) for (const [k, x] of [["m0", 100], ["m1", 124], ["m3", 150]] as const) this.orangnya(k, x, 4); this.orangnya("ibu", 332, 5, { balik: true }); if (S.tinggi > 0 && S.tinggi < TINGGI) p.sprite("will_naik", TIANG - 2, -Math.max(0, S.tinggi - 1) * TINGKAT + 4); else this.orangnya(S.tinggi >= TINGGI ? "will" : "will_ulur", S.tinggi >= TINGGI ? 186 : 200, 10);
      if (this.angin > 0) for (let i = 0; i < 22; i++) { const u = (i * 53 + this.t * 190 * this.angin) % (this.W + 80) - 50, y = G + 24 + ((i * 47) % Math.max(40, this.G - 40)); p.titik(this.kam + u, y + Math.sin(u * 0.03 + i) * 4, 12 + (i % 3) * 8, 1, "#fff3d8", 0.5 * this.angin, { terang: true }); } this.depan(["ilalang", "rumput_kering"], 50, [0.3, 0.2, 0.2]); this.serbuk(26, "#ffd9a0", { laju: 10 + this.angin * 90 });
    }
    if (malam) {
      this.daun("rindang1", 30, -12); this.kincir(p, 150, 0, TINGGI); p.tapak(382, -4, 66); p.sprite("bata", 382, -3); const n = this.nyala, ked = n < 0.5 ? (Math.sin(this.t * 31) > 0.2 ? 1 : 0.25) : 1; for (let i = 0; i < 40; i++) { const u = i / 39; { const v = (i + 1) / 39, Y = (q: number) => -145 + q * 82 + Math.sin(q * 3.14) * 16; p.balok(152 + u * 180, Y(u), 152 + v * 180, Y(v), 1, "#141328", 0); }; }
      for (const [i, x] of [334, 430, 382, 300].entries()) { const y = i === 2 ? -66 : i === 3 ? -70 : -34, k = halus(i * 0.2, i * 0.2 + 0.25, n) * ked; if (k <= 0) continue; p.lampu(x, y, 96, "#ffc06a", 0.95 * k); p.pendar(x, y, 42, "#ffb450", 0.32 * k); p.pendar(x, y, 7, "#fff2c8", 1 * k); p.titik(x - 1, y - 2, 3, 4, "#fff8dc", k, { terang: true }); } if (n > 0.3) for (const x of [345, 420]) p.pendar(x, -28, 12, "#ffd27a", 0.6 * n);
      const m = Math.min(1, this.lamaDiam / 4); for (const [i, q] of ["m0", "m1", "m3", "m4", "m2"].entries()) { const x = 96 + i * 30 + m * (90 + i * 6), j = m > 0 && m < 1; this.orangnya(j ? `${q}_j${Math.floor(this.t * 7 + i) % 4}` : q, x, 6 + (i % 2) * 5, { napas: 0 }); } this.orangnya("ibu", 446, 4, { balik: true }); this.orangnya("bapak", 474, 4, { balik: true }); this.tokoh("will", this.x, 13, jalan); this.depan(["ilalang", "semak0", "rumput"], 50, [0.12, 0.14, 0.26]);
      for (let i = 0; i < 10; i++) { const w = this.t * 0.5 + i * 2; p.pendar(this.kam + ((i * 61 + Math.sin(w) * 26) % this.W), -20 - acak(i) * 70 + Math.cos(w * 1.3) * 10, 3, "#d8ff8a", 0.7 * Math.max(0, Math.sin(this.t * 1.6 + i * 1.9))); }
    }
    if (air) {
      for (let i = 0; i < 9; i++) this.daun(["rindang0", "kelapa", "rindang1"][i % 3], 20 + i * 165, -12, { angin: 3 }); this.kincir(p, 180, -2, TINGGI, 0.92); this.jagung(p, 300, 80, false); p.balok(490, 4, 490, -40, 5, "#8d8f98"); p.balok(474, -40, 508, -44, 4, "#7a5636"); p.balok(490, -28, 502, -26, 3, "#8d8f98"); p.sprite("b_panci", 520, 5); this.jagung(p, 600, 300, true);
      p.sprite("surya", 960, 0); p.pendar(960, -40, 20, "#ffffff", 0.25 + 0.2 * Math.sin(this.t)); p.tapak(1040, 0, 34); p.sprite("tangki", 1040, 0); for (let i = 0; i < 9; i++) p.titik(1072 + (i % 2), -24 + ((this.t * 60 + i * 4) % 26), 1, 4, i % 3 ? "#9fdcf0" : "#ffffff", 1, { terang: true }); p.air(1058, 2, 1096, 9, { keruh: 0.25, warna: "#63c1e0" }); this.jagung(p, 1140, 190, true); for (const [n, x] of [["ibu", 1112], ["m2", 1090], ["m0", 1000], ["m1", 930]] as const) this.orangnya(n, x, 5, { balik: x > 1070 }); this.tokoh("will", this.x, 14, jalan); this.depan(["rumput", "semak0", "ilalang"], 48, [0.18, 0.28, 0.2]); this.serbuk(26, "#fffbd0", { laju: 8 });
    }
    if (a === "kini" || a === "akhir") {
      for (let i = 0; i < 7; i++) this.daun(["rindang0", "kelapa", "pisang"][i % 3], 20 + i * 118, -12, { angin: 3 }); p.tapak(250, -5, 78); p.sprite("gubuk", 250, -4); p.tapak(496, 6, 34); p.sprite("bangku", 496, 6); if (a === "kini") { p.lampu(505, -22, 80, "#bfe8ff", 0.9); p.pendar(505, -16, 26, "#cfeef5", 0.4); p.balok(501, -13, 509, -13, 6, "#dff6fb"); } this.tokoh("aku", this.x, 13, jalan); this.depan(["ilalang", "rumput", "semak0"], 48, [0.24, 0.2, 0.24]); this.serbuk(30, "#ffdca0", { laju: 9 });
    }
  }
  private pustaka(p: Lukis, jalan: boolean) {
    const S = this.S; p.bilik([226, -150, 262, -100], ["#8a7a64", "#c4b190", "#5b4230"]); p.titik(225, -151, 39, 53, "#4a3428"); p.titik(228, -148, 33, 47, "#fdf6dc", 1, { terang: true }); p.titik(243, -148, 3, 47, "#4a3428"); p.pendar(245, -124, 64, "#fff0c4", 0.4); p.tanah({ lantai: true, warna: ["#6b4a34", "#b0855c"], jauh: 84 }); p.lampu(190, -60, 190, "#ffe6b8", 1.1); p.lampu(120, 8, 110, "#ffdca0", 0.6);
    const C = ["#b8432f", "#2f5f8f", "#3a7d58", "#d9a32c", "#76528a", "#d9693c", "#8f633c", "#b9d6dc"]; for (let r = 0; r < 4; r++) { const y = -112 + r * 30; p.titik(12, y - 26, 206, 32, "#4a3122"); p.titik(15, y - 23, 200, 23, "#2a1d1c"); p.titik(12, y, 206, 5, "#8a5f3e"); p.titik(12, y, 206, 1, "#c08d5e"); for (let i = 0, u = 18; u < 206; i++) { const w = 4 + Math.floor(acak(i, r) * 5), h = 13 + Math.floor(acak(i, r + 9) * 8); if (acak(i, r + 4) > 0.26) { p.titik(u, y - h, w, h, C[Math.floor(acak(i, r + 2) * 8)]); p.titik(u + w - 1, y - h, 1, h, "#1a1420", 0.5); if (w > 5) p.titik(u + 1, y - h + 3, w - 3, 1, "#f3e6c4", 0.7); } u += w + (acak(i, r + 6) > 0.82 ? 7 : 1); } }
    // Tiga buku yang bisa diambil sedikit keluar dari raknya, dan cahayanya menuntun mata.
    for (const [i, x] of [60, 134, 208].entries()) if (!S.lihat.includes(`buku${i}`)) { const b = this.diam ? 0 : Math.round(Math.sin(this.t * 2.4 + i)); p.lampu(x, -34, 50, "#ffe2a0", 0.6); p.pendar(x, -34, 26, "#ffe2a0", 0.28); p.balok(x, -23 + b, x, -47 + b, 12, ["#3a7d58", "#b8432f", "#69aecb"][i]); p.titik(x - 3, -43 + b, 6, 4, "#fff6de"); }
    this.tokoh("will", this.x, 12, jalan); p.berkas([[228, -148], [261, -148], [190, 30], [96, 30]], "#ffeec2", 0.11); this.serbuk(24, "#fff3cf", { laju: 2, naik: -0.02 });
    if (S.lihat.includes("buku2")) { const u = halus(0, 0.6, this.bukaBuku), x = this.kam + this.W / 2, y = -this.G + Math.max(118, this.H * 0.3) + (1 - u) * 18; p.pendar(x, y + 50, 130, "#ffe9b8", 0.35 * u); if (u > 0.1) { p.titik(x - 80, y - 2, 160, 112, "#33241f"); p.titik(x - 78, y, 77, 108, "#fff4d8", 1, { terang: true }); p.titik(x + 1, y, 77, 108, "#fff8e4", 1, { terang: true }); for (let i = 0; i < 6; i++) p.titik(x - 6 + i, y, 1, 108, "#c9b48c", 0.28 - i * 0.03, { terang: true }); p.titik(x + 8, y + 8, 62, 80, "#8cc4dc", 1, { terang: true }); p.titik(x + 8, y + 74, 62, 14, "#8fb858", 1, { terang: true }); this.angin = 0.3; this.kincir(p, x + 39, y + 81, TINGGI, 0.36); for (let i = 0; i < 12; i++) p.titik(x - 70, y + 10 + i * 8, 34 + Math.floor(acak(i) * 26), 2, "#7d7466", 1, { terang: true }); } }
  }
  private get bukaBuku() { return this.S.lihat.includes("buku2") ? (this.lamaDiam = Math.min(1, this.lamaDiam + 0.025)) : 0; }
}
const RAK = { ...LANGIT.dalam, ambienAtas: [0.46, 0.42, 0.42] as [number, number, number], ambienBawah: [0.3, 0.26, 0.28] as [number, number, number] };

// Air untuk Pasirkadu: adegan-adegan kisah Ma Eroh. Alurnya di alur.ts.
import { alurBaru, bolehHutan, JAMUR, laku, type Adegan, type Alur, type Laku } from "./alur";
import type { Lukis } from "./lukis";
import { acak, campur, halus, LANGIT, Panggung, sehari, type Bunyi } from "./panggung";
const LEBAR: Record<Adegan, number> = { kampung: 1120, rumah: 270, hutan: 1120, tebing: 2600, gelang: 270, rt: 2600, bersama: 2600, air: 1500, kini: 1000, akhir: 1000 };
const JAMUR_X = [265, 480, 680], CURUG = 985, LANGKAH = 7, AWAL_TEBING = 260, ATAS = -205, TANAH = 178, SUNGAI = 214;
const CADAS = ["#33292f", "#6e5a4d", "#a68c6c", "#dcc299"], FASE = 0.34;
export class Eroh extends Panggung<Alur, Laku> {
  private maju = 0; private air = 0; private fase = FASE; private lepas = 9; private membungkuk = 0;
  constructor(c: HTMLCanvasElement, S: Alur | null, diam: boolean) { super(c, S ?? alurBaru(), diam); }
  protected laku(S: Alur, l: Laku) { if (l === "gelang") this.lepas = 0; if (l === "jamur") this.membungkuk = 0.8; return laku(S, l); } protected lebar() { return LEBAR[this.S.a]; }
  private get tebingan() { return this.S.a === "tebing" || this.S.a === "rt" || this.S.a === "bersama"; } private get dalam() { return this.S.a === "rumah" || this.S.a === "gelang"; }
  private get ujung() { return AWAL_TEBING + this.S.hari * LANGKAH + (this.S.a === "bersama" ? (this.S.kali + this.S.bukit * 3) * 26 : 0); }
  protected rasio() { return this.tebingan ? 0.56 : this.dalam ? 0.66 : 0.69; } protected tetap() { return this.tebingan || this.S.a === "akhir"; } protected laju() { return this.S.a === "air" ? 92 : this.dalam ? 60 : 78; }
  /** Makin lama ia memahat, makin jauh kameranya mundur: orangnya mengecil, tebingnya tidak habis-habis. */
  protected jauh() { const S = this.S; return S.a === "tebing" ? 1 + halus(4, 44, S.hari) * 1.15 : S.a === "rt" ? 1.25 : S.a === "bersama" ? 1.7 : S.a === "akhir" ? 1.25 : 1; }
  protected fokus() { return this.tebingan ? this.maju - this.W * (this.S.a === "tebing" ? 0.5 : this.S.a === "rt" ? 0.62 : 0.74) : this.S.a === "air" ? this.x - this.W * 0.7 : super.fokus(); } protected pendar() { return this.dalam ? 0.75 : 0.5; }
  protected pukul(l: Laku): Bunyi | null { return l === "bareng" ? "banyak" : l === "ketuk" || l === "tunjuk" ? "pahat" : null; } protected orang() { return this.S.a === "bersama" ? (this.S.kali < 8 ? 19 : 10) : 1; }
  /** Hari pertama terasa berat; sesudah itu tangannya mulai hafal. */
  protected tempo() { return this.S.a === "tebing" ? 0.95 - Math.min(1, this.S.hari / 14) * 0.4 : 0.8; }
  protected awal() { const a = this.S.a; return a === "kampung" ? (this.S.lihat.includes("suami") ? 520 : 50) : a === "rumah" ? 34 : a === "gelang" ? 60 : a === "hutan" || a === "kini" ? 40 : a === "akhir" ? 740 : a === "air" ? 90 : this.ujung - 22; }
  protected masuk() { this.maju = this.ujung; this.air = this.S.a === "air" ? 60 : 0; this.fase = FASE; }
  protected batas() { const S = this.S; return S.a === "hutan" ? (S.jamur < JAMUR ? JAMUR_X[S.jamur] + 70 : CURUG - 92) : S.a === "kampung" ? 1070 : S.a === "air" ? 1420 : S.a === "kini" ? 790 : 232; }
  protected tempat() { return this.S.a === "air" && this.x > 1290 ? "tiba" : this.S.a === "kini" && this.x > 300 ? "kering" : ""; }
  protected suasana() {
    const S = this.S; if (S.a === "rumah" || S.a === "gelang") return LANGIT.dalam; if (S.a === "hutan") return LANGIT.hutan; if (S.a === "tebing") return sehari(this.fase % 1);
    if (S.a === "kampung") return S.lihat.includes("suami") ? campur(LANGIT.sore, LANGIT.senja, halus(700, 1060, this.x) * 0.7) : campur(LANGIT.siangKering, LANGIT.sore, halus(260, 640, this.x) * 0.45);
    if (S.a === "rt") return campur(LANGIT.siangKering, LANGIT.sore, 0.55); if (S.a === "bersama") return campur(LANGIT.fajar, LANGIT.siang, halus(0, 14, S.kali + S.bukit)); if (S.a === "air") return campur(LANGIT.fajar, LANGIT.siang, halus(90, 620, this.air)); return LANGIT.sore;
  }
  protected tiap(dt: number, kena: boolean) {
    this.lepas += dt; this.membungkuk = Math.max(0, this.membungkuk - dt); if (kena) { const S = this.S, x = this.ujung + 2, y = -24; this.henti = this.diam ? 0 : 0.055; this.goncang = S.a === "bersama" ? 2.2 : 1.5; this.sebar(S.a === "bersama" ? 34 : 15, (i) => ({ x: S.a === "bersama" ? x - (i % 10) * 34 : x, y: y - Math.random() * 14, a: -22 - Math.random() * 78, b: -30 - Math.random() * 85, h: 0.5 + Math.random() * 0.7, u: Math.random() > 0.6 ? 2 : 1, w: ["#dcc299", "#a68c6c", "#6e5a4d"][i % 3], g: 270 })); this.sebar(5, () => ({ x, y, a: -60 + Math.random() * 60, b: -40 - Math.random() * 50, h: 0.22, u: 1, w: "#ffe08a", g: 100, terang: true })); }
    this.maju += (this.ujung - this.maju) * Math.min(1, dt * 6); if (this.tebingan) this.x = this.maju - 22;
    // Satu ketukan, satu hari: matahari menyeberang, malam lewat, lalu pagi lagi.
    if (this.S.a === "tebing") { const n = this.S.hari + FASE; this.fase = this.diam ? FASE : Math.max(this.fase, n - 1); if (!this.diam) this.fase = Math.min(n, this.fase + (n - this.fase) * Math.min(1, dt * (3.4 / this.tempo()))); }
    if (this.S.a === "air") { const d = Math.min(1450, this.x - 26); if (d > this.air) { this.air = d; if (Math.random() < 0.6) this.sebar(2, (i) => ({ x: this.air + Math.random() * 5, y: 21, a: 20 + Math.random() * 40, b: -30 - Math.random() * 40, h: 0.5, u: 1, w: i ? "#ffffff" : "#bfe6f2", g: 190 })); if (Math.random() < 0.2) this.sebar(2, () => ({ x: this.air - Math.random() * 90, y: -20 - Math.random() * 90, a: -8 + Math.random() * 20, b: 6 + Math.random() * 10, h: 2.2, u: 1, w: "#b7dd55", g: 2 })); } }
  }
  /** Yang bisa dilakukan di tempat tokoh berdiri. */
  protected bisa(): Laku | null {
    const S = this.S, x = this.x, d = (a: number, r = 34) => Math.abs(x - a) < r;
    switch (S.a) {
      case "kampung": return d(215, 60) && !S.lihat.includes("tetangga") ? "tetangga" : d(505, 46) && !S.lihat.includes("suami") ? "rumah" : d(770, 74) && !S.lihat.includes("sawah") ? "sawah" : x > 990 && bolehHutan(S) ? "hutan" : null;
      case "rumah": return d(98, 34) && !S.lihat.includes("suami") ? "suami" : d(196, 28) && !S.lihat.includes("anak") ? "anak" : S.lihat.includes("suami") ? "keluar" : null;
      case "gelang": return S.gelang ? (this.lepas > 2.4 ? "berangkat" : null) : d(196, 30) ? "gelang" : null;
      case "hutan": return S.jamur < JAMUR ? (d(JAMUR_X[S.jamur], 30) ? "jamur" : null) : x > CURUG - 150 ? "curug" : null;
      case "tebing": return "ketuk"; case "rt": return "tunjuk"; case "bersama": return "bareng"; case "air": return x > 1340 ? "rumahAir" : null; case "kini": return d(740, 46) ? "cangkul" : null; default: return null;
    }
  }
  protected tanda(l: Laku): [number, number] { return l === "tetangga" ? [250, -84] : l === "rumah" ? [505, -134] : l === "sawah" ? [770, -66] : l === "suami" ? [96, -74] : l === "anak" || l === "gelang" ? [218, -66] : l === "jamur" ? [JAMUR_X[Math.min(this.S.jamur, 2)], -34] : l === "cangkul" ? [752, -66] : [this.x, -84]; }
  protected lukis(p: Lukis, jalan: boolean) { const a = this.S.a; if (this.dalam) this.gambarRumah(p, jalan); else if (this.tebingan) this.gambarTebing(p); else if (a === "hutan") this.gambarHutan(p, jalan); else if (a === "kampung") this.gambarKampung(p, jalan); else this.gambarParit(p, jalan); }
  private kejauhan(p: Lukis, dasar = 26, hidup = 0) {
    p.langit(); p.bukit({ dasar: dasar + 14, tinggi: 26, rapat: 0.35, geser: 0.1, benih: 1, tajuk: 2, kawah: this.W * 0.66, kabut: [0.4, 130, 0.5], gelap: "#6d6675", terang: "#a89a94" });
    const h = (a: [number, number, number], b: [number, number, number]) => "#" + a.map((v, i) => Math.round(v + (b[i] - v) * hidup).toString(16).padStart(2, "0")).join("");
    p.bukit({ dasar, tinggi: 26, rapat: 0.5, geser: 0.22, benih: 3, tajuk: 4, kabut: [0.32, 70, 0.4], gelap: h([92, 82, 82], [52, 98, 78]), terang: h([150, 132, 112], [116, 160, 92]) }); p.kabut(-dasar - 44, -dasar - 6, -dasar, 4, 0.75, 0.3); p.bukit({ dasar: Math.max(6, dasar - 16), tinggi: 17, rapat: 0.85, geser: 0.42, benih: 7, tajuk: 6, kabut: [0.14, 46, 0.42], gelap: h([92, 76, 64], [38, 84, 62]), terang: h([166, 142, 106], [112, 158, 76]) });
  }
  private gambarKampung(p: Lukis, jalan: boolean) {
    const S = this.S, kr = 0.72; this.kejauhan(p); for (let i = 0; i < 12; i++) this.daun(["gersang1", "kelapa2", "gersang0", "bambu"][i % 4], i * 118 + acak(i) * 50, -13, { paralaks: 0.72, kabut: 0.42, kering: 0.5, bayang: false });
    p.kabut(-60, -24, -12, 6, 0.6, 0.6); p.tanah({ retak: 1 }); this.daun("gersang0", 34, -10, { kering: 0.3 }); this.daun("gersang1", 112, -13, { kering: 0.3 }); p.sprite("batu0", 78, -5);
    // Sawah tetangga: satu-satunya yang memantulkan langit.
    for (let x = 146; x < 366; x += 3) p.titik(x, -6 + Math.floor(acak(x) * 2), 3, 3, acak(x, 2) > 0.5 ? "#a08a62" : "#87714f"); p.air(150, -2, 362, 12, { keruh: 0.28, warna: "#a59a78" }); for (let i = 0; i < 13; i++) this.daun("padi", 160 + i * 16, 1 + (i % 2) * 6, { kering: 0.55, angin: 1, bayang: false }); this.orangnya("w1_silang", 226, 2); this.orangnya("w3_silang", 280, 3, { balik: true });
    this.daun("kelapa", 408, -10, { kering: 0.3, angin: 3 }); p.tapak(508, -5, 78, 0.4); p.sprite("gubuk", 508, -4, { kering: 0.25 }); p.pendar(505, -46, 20, "#ffb45e", 0.3); p.lampu(505, -34, 46, "#ff9e4a", 0.5); p.sprite("jemuran", 414, 1); p.sprite("kayubakar", 586, 0); p.sprite("kendi", 566, 3);
    this.daun("pisang", 626, -9, { kering: 0.45, angin: 1 }); p.sprite("pagar", 668, 0); for (let i = 0; i < 9; i++) this.daun(i % 4 === 3 ? "rumput_kering" : "singkong", 700 + i * 20 + acak(i) * 8, -1 + (i % 2) * 5, { kering: 0.35, angin: 1 }); p.sprite("batu1", 806, 7); this.daun("gersang2", 884, -7, { kering: 0.3 });
    for (let i = 0; i < 8; i++) this.daun(["tinggi1", "rindang1", "tinggi0"][i % 3], 960 + i * 34, -14 + (i % 2) * 3, { kering: kr * (1 - i / 9), kabut: 0.12 }); for (let i = 0; i < 24; i++) { const g = Math.floor(i / 3) * 142 + acak(Math.floor(i / 3), 8) * 60; this.daun(["rumput_kering", "ilalang", "rumput_kering"][i % 3], g + (i % 3) * 13, 15 + acak(i, 2) * 6, { angin: 1, bayang: false }); }
    this.tokoh("dia", this.x, 10, jalan); void S; this.depan(["ilalang", "rumput_kering", "semak_kering"], 46, [0.34, 0.27, 0.25]); this.serbuk(34, "#ffe6b4", { laju: 13 });
  }
  private gambarRumah(p: Lukis, jalan: boolean) {
    const S = this.S, malam = S.a === "gelang", k = this.t, api = 0.82 + Math.sin(k * 9) * 0.07 + Math.sin(k * 17 + 1) * 0.06; p.bilik(malam ? [0, 0, 0, 0] : [134, -112, 168, -70]);
    if (!malam) { p.titik(133, -113, 37, 45, "#3b261c"); p.titik(136, -110, 31, 39, "#fff0c0", 1, { terang: true }); p.titik(150, -110, 3, 39, "#3b261c"); p.titik(136, -92, 31, 2, "#3b261c"); p.pendar(151, -90, 60, "#ffe2a0", 0.4); }
    p.tanah({ lantai: true, warna: ["#6b4c36", "#a87c54"], jauh: 84 }); if (!malam) { p.lampu(118, -52, 150, "#ffd99a", 1.15); p.lampu(80, 6, 84, "#ffcf8a", 0.7); }
    p.sprite("tungku", 28, 0); p.lampu(28, -12, malam ? 84 : 62, "#ff7a35", (malam ? 1.1 : 0.75) * api); p.pendar(28, -10, 13, "#ff8a3c", 0.7 * api); for (let i = 0; i < 4; i++) p.pendar(28 + Math.sin(k * 0.8 + i * 2) * 5, -36 - ((k * 9 + i * 17) % 66), 7 + ((k * 9 + i * 17) % 66) * 0.14, [0.55, 0.52, 0.55], 0.1, 0.7);
    p.tapak(96, 3, 44, 0.5); p.sprite("balai", 96, 2); p.sprite("suami", 98, 2, { napas: Math.sin(k * 1.1) > 0 ? 1 : 0 }); p.sprite("selimut", 100, 2, { napas: Math.sin(k * 1.1) > 0 ? 1 : 0 }); p.sprite("kendi", 150, 2);
    if (malam) { p.sprite("lampu", 172, 0); p.pendar(172, -9, 16, "#ffd27a", 0.75 * api); p.lampu(172, -16, 130, "#ffb566", 1.35 * api); p.pendar(172, -20, 70, "#ff9e4a", 0.16 * api); }
    const dekat = Math.abs(this.x - 196) < 40; this.orangnya(S.gelang ? (this.lepas < 2.4 ? "anak_tanpa" : "anak_tunduk") : dekat && malam ? "anak" : malam ? "anak_diam" : dekat ? "anak" : "anak_diam", 222, 5, { balik: true });
    if (malam && S.gelang && this.lepas < 2.4) { this.orangnya("dia_ulur", Math.min(this.x, 196), 11); const u = halus(0, 1.5, this.lepas), gx = 208 - u * 12, gy = -26 - Math.sin(u * 3.14) * 4; p.pendar(gx, gy, 11, "#ffd86a", 0.8); p.titik(gx - 1, gy - 2, 3, 1, "#ffe08a", 1, { terang: true }); p.titik(gx - 2, gy - 1, 1, 3, "#ffc22e", 1, { terang: true }); p.titik(gx + 2, gy - 1, 1, 3, "#ffc22e", 1, { terang: true }); p.titik(gx - 1, gy + 2, 3, 1, "#d98f2a", 1, { terang: true }); } else this.tokoh("dia", this.x, 12, jalan);
    if (!malam) { p.berkas([[136, -110], [167, -110], [118, 26], [38, 26]], "#ffdf9c", 0.13); p.berkas([[142, -110], [161, -110], [98, 26], [56, 26]], "#ffe8b4", 0.1); for (let i = 0; i < 26; i++) { const v = (acak(i, 3) + k * 0.018 * (0.5 + acak(i))) % 1, q = acak(i, 8) + Math.sin(k * 0.5 + i) * 0.08; p.titik(136 + q * 31 - v * (18 + (1 - q) * 80) * 0.95, -110 + v * 132, 1, 1, "#fff3cf", 0.75 * Math.abs(Math.sin(k * 0.9 + i)), { terang: true }); } }
  }
  private gambarHutan(p: Lukis, jalan: boolean) {
    const S = this.S, d = halus(700, 900, this.x); p.langit(); p.bukit({ dasar: 60, tinggi: 40, rapat: 0.4, geser: 0.12, benih: 5, tajuk: 9, kabut: [0.55, 80, 0.35], gelap: "#4d7a68", terang: "#9cc08a" });
    for (const [n, q, kb, y, rx] of [[13, 0.35, 0.72, -22, 74], [13, 0.55, 0.5, -18, 88]] as const) { for (let i = 0; i < n; i++) this.daun(i % 2 ? "tinggi0" : "tinggi1", i * rx + acak(i, y) * 44, y, { paralaks: q, kabut: kb, bayang: false, angin: 1, balik: acak(i, 2) > 0.5 }); p.kabut(-120, -40, -20, 8, 0.7, q); }
    p.tanah({ hijau: 9e6, daun: ["#24463a", "#6f9a48"], jalan: 0.8 }); p.sinar(0.55, "#fff2b0", 0.34, 0.5, 0.4, 0.86);
    p.cadas(CURUG - 62, -900, CURUG + 260, 3, { gerigi: 16, warna: ["#232c30", "#445048", "#74806a", "#a9b48c"] }); p.curug(CURUG - 14, -520, CURUG + 40, 6); p.lampu(CURUG + 10, -60, 150, "#d8f4ff", 0.5);
    for (let i = 0; i < 14; i++) { const x = 20 + i * 66 + acak(i, 6) * 30; if (x > CURUG - 90) break; if (i % 3 !== 1) this.daun(["rindang1", "tinggi0", "rindang0"][i % 3], x, -13, { angin: 2 }); this.daun(["pakis", "semak0", "pakis"][i % 3], x + 26, -7 + (i % 2) * 3, { angin: 1 }); } p.sprite("batangrebah", 372, -1); p.sprite("batu2", 566, 0);
    JAMUR_X.forEach((x, i) => { if (i < S.jamur) return; p.lampu(x, -30, 48, "#fff0b0", 0.55); p.pendar(x, -8, 24, "#fff0b0", 0.16); p.tapak(x, 1, 10); p.sprite("jamur", x, 2); });
    p.air(CURUG - 84, 8, CURUG + 260, 34, { keruh: 0.2, warna: "#5f9a9c" }); for (let i = 0; i < 9; i++) p.pendar(CURUG + 13 + Math.sin(i * 2.4 + this.t * 0.4) * 34, 4 - ((this.t * 11 + i * 13) % 46), 15 + (i % 4) * 5, [0.86, 0.95, 0.96], 0.13, 0.5); for (let i = 0; i < 3; i++) p.sprite("batu" + i, CURUG - 78 + i * 12, 12 + i * 4);
    if (jalan || this.membungkuk <= 0) this.tokoh("dia", this.x, 10, jalan); else this.orangnya("dia_ambil", this.x, 10); this.depan(["pakis", "semak0", "rumput", "pakis"], 44, [0.12, 0.2, 0.18]); this.serbuk(40, "#fff6c0", { laju: 4, naik: 0.012, k: 0.8 }); if (d > 0) p.kabut(-150, -30, 0, 40, 0.35 * d, 1, 6, [0.86, 0.95, 0.94]);
  }
  private gambarTebing(p: Lukis) {
    const S = this.S, m = this.maju, bersama = S.a === "bersama", f = this.fase % 1, malam = S.a === "tebing" && f > 0.8; this.kejauhan(p, 172); for (let i = 0; i < 40; i++) this.daun(["rindang1", "gersang0", "rindang2", "bambu", "gersang1"][i % 5], i * 66 + acak(i) * 40, ATAS + 3, { kering: 0.4, angin: 2, bayang: false });
    p.cadas(-50, ATAS, 2700, TANAH + 60, { rumput: true, gerigi: 14, warna: CADAS }); for (let i = 0; i < 46; i++) { const x = i * 58 + acak(i, 31) * 40, y = ATAS + 40 + acak(i, 33) * 330; if (y > -92 && y < 30) continue; this.daun(acak(i, 35) > 0.6 ? "semak1" : "rumput_kering", x, y, { kering: 0.3, angin: 1, bayang: false }); }
    // Sungai jauh di bawah, dengan kabutnya.
    p.air(-50, SUNGAI, 2700, 900, { warna: "#40617a", keruh: 0.3, rapat: 3 }); p.kabut(SUNGAI - 96, SUNGAI - 12, SUNGAI + 6, SUNGAI + 70, 0.95, 1, 9);
    // Relung yang sudah terpahat, setinggi orang.
    const e = m + 9; p.cadas(-50, -76, e, 1, { redup: 0.46, gerigi: 9, naung: 1, warna: CADAS }); for (let x = Math.max(0, Math.floor(this.kam)); x < Math.min(e - 2, this.kam + this.W); x += 2) { const r = acak(x, 4); p.titik(x, r > 0.7 ? -1 : 0, 2, 3, r > 0.4 ? "#e2caa2" : "#c4a982"); p.titik(x, 3, 2, 2 + Math.floor(r * 4), "#54443c", 0.85); } for (let i = 0; i < e / 34; i++) if (acak(i, 51) > 0.45) p.sprite(acak(i, 52) > 0.5 ? "batu1" : "batu0", i * 34 + 6, 2, { alfa: 1 });
    p.curug(18, ATAS - 6, 66, TANAH + 40); p.air(-50, -3, 112, 2, { keruh: 0.1 }); for (let i = 0; i < 6; i++) p.pendar(42 + Math.sin(i * 2 + this.t * 0.5) * 26, SUNGAI - 20 - ((this.t * 9 + i * 21) % 60), 24, [0.88, 0.95, 0.96], 0.14, 0.5);
    if (S.a === "tebing" && S.hari >= 21 && S.hari < 32) { const q = Math.min(1, (S.hari - 20) / 2); for (const [n, i] of [["w1_silang", 0], ["w3_silang", 1], ["w5", 2]] as const) this.orangnya(n, m - 128 - i * 27, 1, { alfa: q }); }
    if (S.a === "rt") for (const [n, i] of [["w0", 0], ["w2_silang", 1], ["w4", 2], ["w5_silang", 3], ["w1", 4], ["w3_silang", 5]] as const) if (i < 2 + S.tunjuk * 2) this.orangnya(n, m - 104 - i * 25, 1);
    if (bersama) { const n = S.kali < 8 ? 18 : 9; for (let i = n - 1; i >= 0; i--) { const w = i % 6, u = this.ayun > 0 ? Math.max(0, Math.min(1, (1 - this.ayun) * 1.28 - (i % 5) * 0.055)) : 0; this.orangnya(`w${w}_p${this.sikap(1 - u)}`, m - 62 - i * 29, 1 + (i % 2) * 2, { napas: 0 }); } }
    // Tali, bekal, dan ia sendiri.
    const X = m - 22, sk = this.sikap(this.ayun); if (!bersama) { p.titik(X - 8, ATAS + 2, 3, 6, "#6b4a30"); for (let i = 0; i < 44; i++) { const q = i / 44; p.titik(X - 6 + Math.sin(q * 3.1) * 7 * (sk > 2 ? -0.6 : 1), ATAS + 6 + q * (-38 - ATAS - 6), 1, 5, "#d8bd8c"); } p.sprite("kendi", m - 66, 1); }
    p.tapak(X, 1, 13, 0.5); p.sprite(this.ayun > 0 || S.a !== "tebing" ? `dia_p${sk}` : S.hari >= 15 && this.sejak > 2 && Math.floor(this.t / 3) % 3 === 2 ? "dia_lelah" : "dia_p0", X, 1); if (this.ayun > 0.3 && this.ayun < 0.44) { p.pendar(m + 2, -24, 20, "#ffe08a", 0.85); p.lampu(m, -24, 70, "#ffd27a", 1.1); }
    if (malam) { p.sprite("lampu", m - 48, 1); p.lampu(m - 48, -16, 96, "#ffb060", 1.2); p.pendar(m - 48, -10, 18, "#ffd27a", 0.7); }
    p.kabut(TANAH - 90, TANAH + 10, 700, 900, 0.3, 1.2, 12); this.serbuk(26, malam ? "#a9c0ff" : "#ffeac0", { bawah: 60, laju: 10 });
  }
  /** Ayunan 1 sampai 0 menjadi enam sikap: menarik ke belakang lama, jatuhnya cepat, lalu memantul. */
  private sikap(a: number) { return a <= 0 ? 0 : a > 0.8 ? 1 : a > 0.5 ? 2 : a > 0.42 ? 3 : a > 0.22 ? 4 : 5; }
  private gambarParit(p: Lukis, jalan: boolean) {
    const S = this.S, air = S.a === "air", D = air ? this.air : -9e6, hidup = air ? halus(90, 640, this.air) : 0, kering = (x: number) => (air ? 1 - halus(10, 110, D - x) : 0.62), L = LEBAR[S.a]; this.kejauhan(p, 26, air ? hidup : 0.35); for (let i = 0; i < L / 92; i++) { const x = i * 100 + acak(i, 2) * 40; this.daun(["rindang1", "kelapa2", "rindang0", "bambu"][i % 4], x, -13, { paralaks: 0.72, kabut: 0.4, kering: air ? kering(x) * 0.8 : 0.4, bayang: false }); }
    p.kabut(-62, -26, -12, 6, 0.6, 0.6); p.tanah({ hijau: air ? D : -9e6, retak: 1 });
    for (let i = 0; i < L / 120; i++) { const x = 40 + i * 122 + acak(i, 9) * 40; if ((air && x > 440 && x < 1180) || (!air && x > 660 && x < 860)) continue; this.daun(["rindang0", "kelapa", "pisang", "rindang2"][Math.floor(acak(i, 4) * 4)], x, -11, { kering: kering(x), angin: 3 }); }
    const rx = air ? 1262 : 470; p.tapak(rx, -5, 78, 0.4); p.sprite("gubuk", rx, -4, { kering: kering(rx) * 0.4 }); p.lampu(rx, -34, 46, "#ff9e4a", 0.4);
    if (air) for (const [a, b] of [[455, 640], [665, 860], [900, 1120]] as const) { const isi = halus(a + 20, b, D); for (let x = a - 4; x < b + 4; x += 3) p.titik(x, -7 + Math.floor(acak(x) * 2), 3, 3, isi > 0.2 ? (acak(x, 2) > 0.5 ? "#6f9a48" : "#4f7d40") : acak(x, 2) > 0.5 ? "#a08a62" : "#87714f"); if (D > a + 12) p.air(a, -3, Math.min(b, D), 9, { keruh: 0.12, warna: "#5f9fb4" }); for (let i = 0; i < (b - a) / 13; i++) { const x = a + 7 + i * 13; if (D > x + 26) this.daun("padi", x, 0 + (i % 2) * 6, { angin: 2, bayang: false, kering: 1 - halus(26, 90, D - x) }); } }
    if (air && this.air > 700) { this.orangnya("w0", 650, 2); this.orangnya("w4_silang", 880, 2, { balik: true }); if (this.air > 1000) this.orangnya("w2", 1146, 2); } if (air) { const ria = this.x > 1230; this.orangnya(ria ? "anak_lambai" : "anak_diam", 1392, 4 - (ria && !this.diam ? Math.max(0, Math.round(Math.sin(this.t * 7) * 4)) : 0), { balik: true, napas: 0 }); }
    // Salurannya sendiri, sepanjang jalan pulang.
    for (let x = Math.floor(this.kam / 3) * 3; x < this.kam + this.W + 3; x += 3) { const r = acak(x, 12), tm = !air && acak(Math.floor(x / 60), 5) > 0.45 ? Math.sin((((x % 60) + 60) % 60) / 60 * 3.14) : 0; p.titik(x, 16 + Math.floor(r * 2), 3, 4, r > 0.5 ? "#8b7256" : "#a68c6a"); p.titik(x, 20, 3, 13, "#3d2f2c"); if (!air) { p.titik(x, 29 - Math.floor(r * 2), 3, 5, "#7c654a"); if (tm > 0) p.titik(x, 31 - Math.round(tm * 15), 3, Math.round(tm * 15) + 2, r > 0.5 ? "#9c8260" : "#86704f"); } p.titik(x, 32 + Math.floor(r * 2), 3, 3, r > 0.5 ? "#a68c6a" : "#c0a57e"); }
    if (air) { p.air(-50, 20, D, 32, { keruh: 0.3, warna: "#63c1e0", rapat: 1.6 }); p.lampu(D - 6, 14, 90, "#cdf3ff", 0.55); p.pendar(D, 22, 30, "#e8fbff", 0.55); p.pendar(D - 40, -10, 70, "#d9ffd0", 0.12); } else for (let i = 0; i < 16; i++) if (acak(i, 5) > 0.3) this.daun(i % 3 ? "rumput_kering" : "semak_kering", 50 + i * 62, 30, { angin: 1, bayang: false });
    if (air) this.tokoh("dia", this.x, 12, jalan); else { if (S.a === "kini") { p.lampu(748, -30, 60, "#ffd27a", 0.6); p.pendar(748, -18, 26, "#ffd27a", 0.22); p.tapak(748, 6, 10); p.sprite("beliung", 748, 6); } this.tokoh("aku", this.x, 12, jalan); }
    if (air && hidup > 0.3) for (let i = 0; i < 5; i++) { const u = (this.t * (16 + i * 3) + i * 171) % (this.W + 60) - 30, v = -this.G * (0.5 + acak(i) * 0.22) + Math.sin(this.t + i) * 6, s = Math.sin(this.t * 9 + i * 2) > 0 ? 1 : 0; for (const [q, h] of [[-3, 1], [-2, 0], [0, -1], [2, 0], [3, 1]]) p.titik(this.kam + u + q, v + (s ? h : -h), q ? 1 : 2, 1, "#2c3a55", hidup); }
    this.depan(air ? ["rumput", "semak0", "ilalang"] : ["ilalang", "rumput_kering", "semak_kering"], 48, air ? [0.16 + 0.05 * (1 - hidup), 0.24, 0.2] : [0.32, 0.24, 0.24]); this.serbuk(30, air ? "#fff7c8" : "#ffdca0", { laju: 9 });
  }
}

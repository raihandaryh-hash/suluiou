// Panggung bersama untuk semua kisah di Jendela: menggerakkan tokoh, memindahkan adegan, mengatur kamera, dan butiran yang beterbangan.
// Tiap kisah menulis alur, suasana, dan gambarnya sendiri (eroh.ts, angin.ts, rimba.ts, orangku.ts). Cara cahayanya jatuh ada di lukis.ts.
// Kaidahnya: cahaya bercerita lebih dulu daripada kalimat; gerak punya ancang-ancang dan berat; dunia yang kekurangan kehilangan warna, orangnya tidak pernah.
import { campur, Lukis, suasana, type Pilihan, type SuasanaJadi } from "./lukis";
export { campur, suasana };
export const acak = (x: number, y = 0) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
export const halus = (a: number, b: number, x: number) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const S = suasana;
/** Suasana yang dipakai bersama. Kisah boleh mencampur dua di antaranya. */
export const LANGIT = {
  fajar: S({ atas: "#3c5078", bawah: "#f6b98f", awanGelap: "#6d6484", awanTerang: "#ffd0a4", mendung: 0.55, surya: "#ffb27a", kuat: 0.95, sx: -0.86, sy: 0.2, ambienAtas: "#6b759c", ambienBawah: "#5d4a58", kabut: "#d9a996", bintang: 0.12 }),
  siangKering: S({ atas: "#7fa9b8", bawah: "#f3dcae", awanGelap: "#d3b797", awanTerang: "#fff3d6", mendung: 0.42, surya: "#ffe2ae", kuat: 0.98, sx: -0.42, sy: 0.72, ambienAtas: "#848ca0", ambienBawah: "#6c5849", kabut: "#e9cfa3", bintang: 0 }),
  siang: S({ atas: "#4f9fce", bawah: "#dff0d8", awanGelap: "#a9c4d6", awanTerang: "#ffffff", mendung: 0.6, surya: "#fff0c4", kuat: 0.98, sx: -0.4, sy: 0.74, ambienAtas: "#7d95ac", ambienBawah: "#5c6350", kabut: "#cfe6da", bintang: 0 }),
  sore: S({ atas: "#5c6a94", bawah: "#ffbd72", awanGelap: "#a56a6c", awanTerang: "#ffd696", mendung: 0.6, surya: "#ffa552", kuat: 1.15, sx: 0.8, sy: 0.24, ambienAtas: "#717397", ambienBawah: "#5e4650", kabut: "#eaa676", bintang: 0 }),
  senja: S({ atas: "#2c3560", bawah: "#e88a62", awanGelap: "#553c60", awanTerang: "#f0946a", mendung: 0.6, surya: "#ff7f48", kuat: 0.8, sx: 0.9, sy: 0.06, ambienAtas: "#575a86", ambienBawah: "#45344c", kabut: "#b0706c", bintang: 0.3 }),
  malam: S({ atas: "#0b1130", bawah: "#2a3866", awanGelap: "#141b3c", awanTerang: "#33427a", mendung: 0.45, surya: "#8fa9ee", kuat: 0.42, sx: -0.5, sy: 0.6, ambienAtas: "#36446f", ambienBawah: "#1f2242", kabut: "#26345f", bintang: 1 }),
  hutan: S({ atas: "#5d8f7a", bawah: "#e9f0b4", awanGelap: "#7fae88", awanTerang: "#f2f6c4", mendung: 0.7, surya: "#fff0b0", kuat: 0.92, sx: -0.5, sy: 0.7, ambienAtas: "#5d7f72", ambienBawah: "#37463e", kabut: "#a9cba0", bintang: 0 }),
  dalam: S({ atas: "#000000", bawah: "#000000", awanGelap: "#000000", awanTerang: "#000000", mendung: 0, surya: "#000000", kuat: 0, sx: 0.1, sy: 0.9, ambienAtas: "#4a3f4c", ambienBawah: "#2c2430", kabut: "#1a1420", bintang: 0, dalam: true }),
};
/** Satu hari penuh, 0 sampai 1: fajar, siang, sore, malam, lalu fajar lagi. Matahari menyeberang dari kiri ke kanan. */
export function sehari(f: number, siang = LANGIT.siangKering): SuasanaJadi {
  const K: Array<[number, SuasanaJadi]> = [[0, LANGIT.fajar], [0.3, siang], [0.62, LANGIT.sore], [0.76, LANGIT.senja], [0.88, LANGIT.malam], [1, LANGIT.fajar]]; let i = 0; while (i < K.length - 2 && f > K[i + 1][0]) i++;
  const r = campur(K[i][1], K[i + 1][1], halus(K[i][0], K[i + 1][0], f)), m = Math.min(1, f / 0.78); if (f < 0.8) { r.sx = -0.92 + m * 1.84; r.sy = 0.1 + Math.sin(m * Math.PI) * 0.72; } else { const n = (f - 0.8) / 0.2; r.sx = 0.92 - n * 1.84; r.sy = 0.1 + Math.sin(n * Math.PI) * 0.5; r.kuat *= 0.35 + 0.65 * Math.abs(n - 0.5) * 2; } return r;
}
export type Bunyi = "pahat" | "langkah" | "ambil" | "banyak";
interface Butir { x: number; y: number; a: number; b: number; h: number; u: number; w: string; g: number; terang?: boolean }
export abstract class Panggung<S extends { a: string } = { a: string }, A extends string = string> {
  x = 40; arah = 1; /** Kalimat sedang tampil: langit diteduhkan sedikit supaya terbaca. */ teks = false;
  protected p: Lukis; protected W = 0; protected H = 0; protected kam = 0; protected t = 0; protected ayun = 0; protected pindah: S | null = null; protected v = 0; protected besar = 1; protected butir: Butir[] = []; protected goncang = 0; protected henti = 0; protected sejak = 0;
  private s = 2; private lama = 0; private rf = 0; private tahan = 0; private pegang = false; private kunci = new Set<string>(); private gelap = 1; private teduh = 0; private aksi = "-"; private ro: ResizeObserver; private hidup = true; private sudah = ""; private cw = 0; private ch = 0; private langkahnya = 0; private berat = 0; private ringan = false;
  onAksi: (l: A | null) => void = () => {}; onAlur: (S: S, l: A | null) => void = () => {}; onBunyi: (b: Bunyi, n?: number) => void = () => {}; onJalan: () => void = () => {}; onTempat: (t: string) => void = () => {}; /** Letak tindakan di layar, 0 sampai 1, dan apakah ia di bawah tokohnya. */ onTanda: (x: number, y: number, bawah: boolean) => void = () => {};
  constructor(private c: HTMLCanvasElement, public S: S, protected diam: boolean) { this.p = new Lukis(c); this.ro = new ResizeObserver(() => this.ukur()); this.ro.observe(c); this.ukur(); }
  // Yang ditulis tiap kisah.
  protected abstract laku(S: S, l: A): S; protected abstract bisa(): A | null; protected abstract lebar(): number; protected abstract awal(): number; protected abstract batas(): number; protected abstract suasana(): SuasanaJadi; protected abstract lukis(p: Lukis, jalan: boolean): void;
  /** Tinggi tanah di layar, 0 sampai 1. */
  protected rasio() { return 0.68; } protected tetap() { return false; } protected laju() { return 76; } protected fokus() { return this.x - this.W * (this.arah > 0 ? 0.4 : 0.6); } /** Berapa kali lebih luas dari biasa kamera melihat. */ protected jauh() { return 1; }
  protected pukul(_l: A): Bunyi | null { return null; } /** Lama satu ayunan. */ protected tempo() { return 0.62; } protected orang() { return 1; } protected masuk() {} protected tiap(_dt: number, _kena: boolean) {} protected tempat() { return ""; } protected tanda(_l: A): [number, number] { return [this.x, -78]; } protected pendar() { return 0.55; } protected kiri() { return 16; }
  async siap() { await this.p.siap(); if (!this.hidup) return; this.buka(); this.lama = performance.now(); this.rf = requestAnimationFrame(this.putar); this.onAlur(this.S, null); }
  buang() { this.hidup = false; cancelAnimationFrame(this.rf); this.ro.disconnect(); this.p.buang(); }
  private ukur() { const w = this.c.clientWidth, h = this.c.clientHeight; if (!w || !h) return; this.cw = w; this.ch = h; this.s = Math.max(1, Math.round(Math.min(w / 190, h / 330) * 2) / 2); const d = this.ringan ? 1 : Math.min(window.devicePixelRatio || 1, 2, 1500 / Math.max(w, h) + 0.5); this.c.width = Math.round(w * d); this.c.height = Math.round(h * d); this.luas(); }
  private luas() { this.W = Math.ceil((this.cw / this.s) * this.besar); this.H = Math.ceil((this.ch / this.s) * this.besar); }
  protected get G() { return Math.round(this.H * this.rasio()); }
  private buka() { this.x = this.awal(); this.arah = 1; this.v = 0; this.aksi = "-"; this.butir = []; this.sejak = 0; this.masuk(); this.besar = this.jauh(); this.luas(); this.kam = this.sasaran(); }
  tekan(k: string, ya: boolean) { if (ya) this.kunci.add(k); else this.kunci.delete(k); }
  geser(d: number) { this.tahan = d; }
  /** Menahan: selama ditahan, pukulannya terus berulang. */
  genggam(ya: boolean) { this.pegang = ya; if (ya) this.lakukan(); }
  private sasaran() { const l = this.lebar(); return l <= this.W ? (l - this.W) / 2 : Math.max(0, Math.min(l - this.W, this.fokus())); }
  lakukan(l: A | null = this.bisa()) {
    if (!l || this.pindah || l !== this.bisa()) return; const b = this.pukul(l); if (b && this.ayun > 0) return; const T = this.laku(this.S, l); if (T === this.S) return;
    if (b) { this.ayun = 1; this.onBunyi(b, this.orang()); } else this.onBunyi("ambil");
    if (T.a !== this.S.a) { this.pindah = T; this.onAlur({ ...T, a: this.S.a }, l); } else { this.S = T; this.onAlur(T, l); }
  }
  protected sebar(n: number, f: (i: number) => Butir) { for (let i = 0; i < (this.diam ? Math.ceil(n / 4) : n); i++) this.butir.push(f(i)); if (this.butir.length > 260) this.butir.splice(0, this.butir.length - 260); }
  private putar = (n: number) => {
    if (!this.hidup) return; this.rf = requestAnimationFrame(this.putar); let dt = Math.min(0.05, (n - this.lama) / 1000); this.lama = n; if (!this.cw) return;
    // HP yang kewalahan mendapat gambar lebih kasar dan kamera yang tidak mundur terlalu jauh. Kisahnya tetap sama.
    if (!this.ringan) { this.berat = Math.max(0, this.berat + (dt > 0.036 ? 1 : -1.5)); if (this.berat > 70) { this.ringan = true; this.ukur(); } }
    // Jeda sekejap saat alat mengenai batu: di situlah beratnya terasa.
    if (this.henti > 0) { this.henti -= dt; dt *= 0.08; } this.t += dt; this.sejak += dt;
    const kiri = this.kunci.has("ArrowLeft") || this.kunci.has("a") || this.tahan < 0, kanan = this.kunci.has("ArrowRight") || this.kunci.has("d") || this.tahan > 0, mau = !this.pindah && !this.tetap() && kiri !== kanan ? (kanan ? 1 : -1) : 0; if (mau) this.arah = mau;
    this.v += (mau * this.laju() - this.v) * Math.min(1, dt * (mau ? 9 : 13)); if (Math.abs(this.v) < 2 && !mau) this.v = 0; const lm = this.x; if (!this.tetap()) this.x = Math.max(this.kiri(), Math.min(this.batas(), this.x + this.v * dt)); const jalan = Math.abs(this.x - lm) > 0.02 && !this.tetap();
    if (jalan) { this.onJalan(); this.langkahnya += Math.abs(this.x - lm); if (this.langkahnya > 23) { this.langkahnya = 0; this.onBunyi("langkah"); this.sebar(2, () => ({ x: this.x - this.arah * 4, y: 9, a: -this.arah * (6 + Math.random() * 10), b: -8 - Math.random() * 10, h: 0.6, u: 1, w: "#cdb48a", g: 26 })); } }
    const dulu = this.ayun; this.ayun = Math.max(0, this.ayun - dt / this.tempo()); this.tiap(dt, dulu > 0.42 && this.ayun <= 0.42); if (this.pegang && this.ayun <= 0 && !this.pindah) { const l = this.bisa(); if (l && this.pukul(l)) this.lakukan(l); }
    for (const b of this.butir) { b.x += b.a * dt; b.y += b.b * dt; b.b += b.g * dt; b.h -= dt; } this.butir = this.butir.filter((b) => b.h > 0); this.goncang = Math.max(0, this.goncang - dt * 9);
    if (this.pindah && this.ayun <= 0) { this.gelap = Math.min(1, this.gelap + dt * 1.25); if (this.gelap >= 1) { this.S = this.pindah; this.pindah = null; this.buka(); this.onAlur(this.S, null); } } else if (!this.pindah) this.gelap = Math.max(0, this.gelap - dt * 0.75);
    const t = this.tempat(); if (t && t !== this.sudah) { this.sudah = t; this.onTempat(t); } this.teduh += ((this.teks ? 1 : 0) - this.teduh) * Math.min(1, dt * 3);
    this.besar += ((this.ringan ? Math.min(1.5, this.jauh()) : this.jauh()) - this.besar) * Math.min(1, dt * 1.6); this.luas(); this.kam += (this.sasaran() - this.kam) * (this.diam ? 1 : Math.min(1, dt * 3.2));
    const l = this.pindah ? null : this.bisa(); if ((l ?? "") !== this.aksi) { this.aksi = l ?? ""; this.onAksi(l); } if (l) { const [x, y] = this.tanda(l); this.onTanda((x - this.kam) / this.W, (y + this.G) / this.H, y > 0); }
    if (!this.p.buka(this.W, this.H, this.G, this.kam, this.diam ? this.t * 0.25 : this.t, this.suasana())) return; this.lukis(this.p, jalan); for (const b of this.butir) this.p.titik(b.x, b.y, b.u, b.u, b.w, Math.min(1, b.h * 3), { terang: b.terang });
    const q = this.diam ? 0 : this.goncang; this.p.tutup(this.c.width, this.c.height, { gelap: this.gelap, teks: this.teduh, guncang: [Math.sin(this.t * 91) * q, Math.cos(this.t * 77) * q], pendar: this.pendar() });
  };
  /** Tokoh yang berjalan: langkahnya terkunci ke jarak, jadi kakinya tidak meluncur. */
  protected tokoh(n: string, x: number, y: number, jalan: boolean, o: Pilihan & { banyak?: number } = {}) { const b = o.banyak ?? 8, k = jalan ? `_j${Math.floor(((((this.arah * x) / 46) * b) % b + b) % b)}` : ""; this.p.tapak(x, y, 13, 0.42); this.p.sprite(n + k, x, y, { balik: this.arah < 0, napas: jalan || this.diam ? 0 : Math.sin(this.t * 1.9 + x) > 0.2 ? 1 : 0, ...o }); }
  protected orangnya(n: string, x: number, y: number, o: Pilihan = {}) { this.p.tapak(x, y, 12, 0.4); this.p.sprite(n, x, y, { napas: this.diam ? 0 : Math.sin(this.t * 1.7 + x * 1.3) > 0.2 ? 1 : 0, ...o }); }
  /** Tumbuhan yang bergoyang mengikuti angin. */
  protected daun(n: string, x: number, y: number, o: Pilihan & { angin?: number; paralaks?: number } = {}) { const { angin = 2, paralaks = 1, ...r } = o, X = x + (this.kam + this.W / 2 - x) * (1 - paralaks) * (paralaks === 1 ? 0 : 1); this.p.sprite(n, X, y, { goyang: this.diam ? 0 : Math.round((Math.sin(this.t * 1.1 + x * 0.02) * 0.6 + Math.sin(this.t * 2.3 + x * 0.05) * 0.4) * angin), ...r }); }
  /** Rumput gelap di depan kamera. Memberi kedalaman dan menutup tepi bawah. */
  protected depan(nama: string[], jarak: number, w: [number, number, number], naik = 0) { const f = 1.45, b = this.H - this.G + 5; for (let i = Math.floor((this.kam * f) / jarak) - 1; i < (this.kam * f + this.W) / jarak + 1; i++) { const x = i * jarak + acak(i, 3) * jarak * 0.6 - this.kam * (f - 1); this.p.sprite(nama[Math.floor(acak(i, 7) * nama.length)], x, b + acak(i, 5) * 8 - naik, { warna: w, bayang: false, balik: acak(i, 9) > 0.5, goyang: this.diam ? 0 : Math.round(Math.sin(this.t * 1.4 + i) * 2) }); } }
  /** Debu atau serbuk yang melayang di cahaya. */
  protected serbuk(n: number, w: string, o: { atas?: number; bawah?: number; naik?: number; laju?: number; k?: number } = {}) { const a = o.atas ?? -this.G * 0.8, b = o.bawah ?? 6; for (let i = 0; i < n; i++) { const u = (acak(i, 1) * 900 + this.t * (o.laju ?? 7) * (0.5 + acak(i, 2)) + Math.sin(this.t * 0.7 + i) * 9 - this.kam * 0.9) % (this.W + 20), x = this.kam + (u < 0 ? u + this.W + 20 : u) - 10, h = (((acak(i, 4) + this.t * (o.naik ?? 0) * (0.5 + acak(i, 6))) % 1) + 1) % 1; this.p.titik(x, b + (a - b) * h, 1, 1, w, (o.k ?? 0.6) * (0.25 + 0.75 * Math.abs(Math.sin(this.t * 1.1 + i * 2.1))), { terang: true }); } }
}

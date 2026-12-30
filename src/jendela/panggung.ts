// Panggung kisah: menggambar adegan, menggerakkan tokohnya, dan memberi tahu halaman apa yang bisa dilakukan.
// Warna bercerita: dunia yang kehilangan air berwarna abu tanah, orangnya selalu berwarna penuh, dan warna kembali bersama airnya.
import alamat from "./kisah.png";
import LETAK from "./kisah.json";
import jalanan from "@/jalan/gambar.png";
import LETAK2 from "@/jalan/gambar.json";
import { alurBaru, bolehHutan, JAMUR, laku, type Adegan, type Alur, type Laku } from "./alur";
type Kotak = [number, number, number, number, number, number];
const L = LETAK as unknown as Record<string, Kotak>, L2 = LETAK2 as unknown as Record<string, Kotak>;
const LEBAR: Record<Adegan, number> = { kampung: 640, rumah: 200, hutan: 760, tebing: 900, gelang: 200, rt: 900, bersama: 900, air: 1100, kini: 640, akhir: 640 };
const JAMUR_X = [190, 330, 455], CURUG = 660, LANGKAH = 5, AWAL_TEBING = 70;
const acak = (x: number, y = 0) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const muatGambar = (s: string) => new Promise<HTMLImageElement>((r, t) => { const i = new Image(); i.onload = () => r(i); i.onerror = t; i.src = s; });
/** Salinan gambar tanpa warna daun dan langit: hanya abu tanah. */
function kering(im: HTMLImageElement) { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const y = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255; p[i] = 38 + y * 196; p[i + 1] = 33 + y * 180; p[i + 2] = 38 + y * 146; } g.putImageData(d, 0, 0); return c; }
/** Muka cadas yang bersegi, berulang mendatar dan menurun tanpa sambungan. Dibuat sekali. */
function batu(gelap: boolean) {
  const N = 256, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d")!, d = g.createImageData(N, N), C = (gelap ? ["#40362f", "#4d4239", "#5b4f44", "#695c50"] : ["#77654f", "#8f7c65", "#a5927a", "#bfad94"]).map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  const T = Array.from({ length: 74 }, (_, i) => ({ x: acak(i, 1) * N, y: acak(i, 2) * N, l: 0.7 + acak(i, 3) * 1.9, a: acak(i, 4) * 6.28 })), D = [0, 2, 3, 1];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let m = 1e9, m2 = 1e9, k = T[0], ax = 0, ay = 0; for (const t of T) { let u = x - t.x, v = y - t.y; if (u > N / 2) u -= N; if (u < -N / 2) u += N; if (v > N / 2) v -= N; if (v < -N / 2) v += N; const q = Math.abs(u * 0.95 + v * 0.42) + Math.abs(v * 0.62 - u * 0.2); if (q < m) { m2 = m; m = q; k = t; ax = u; ay = v; } else if (q < m2) m2 = q; }
    const terang = k.l + (ax * Math.cos(k.a) + ay * Math.sin(k.a)) * 0.022 - ay * 0.012 + (D[(x % 2) + (y % 2) * 2] - 1.5) * 0.17, e = m2 - m < 1.1, w = C[Math.max(0, Math.min(3, Math.floor(e ? terang - 1.4 : terang)))], i = (y * N + x) * 4; d.data[i] = w[0]; d.data[i + 1] = w[1]; d.data[i + 2] = w[2]; d.data[i + 3] = 255;
  } g.putImageData(d, 0, 0); return c;
}
export class Panggung {
  S: Alur; x = 60; arah = 1; private g: CanvasRenderingContext2D; private im!: HTMLImageElement; private im2!: HTMLImageElement; private abu!: HTMLCanvasElement;
  private W = 0; private H = 0; private s = 2; private kam = 0; private t = 0; private lama = 0; private rf = 0; private tahan = 0; private kunci = new Set<string>(); private ayun = 0; private pecah: Array<{ x: number; y: number; a: number; b: number; h: number }> = []; private gelap = 1; private pindah: Alur | null = null; private maju = 0; private aksi = ""; private air = 0; private ro: ResizeObserver; private hidup = true;
  onAksi: (l: Laku | null) => void = () => {}; onAlur: (S: Alur, l: Laku | null) => void = () => {}; onBunyi: (b: "pahat" | "langkah" | "ambil" | "banyak", n?: number) => void = () => {}; onJalan: () => void = () => {}; onTempat: (t: "tiba" | "kering") => void = () => {}; private sudah = "";
  constructor(private c: HTMLCanvasElement, S: Alur | null, private diam: boolean) {
    this.S = S ?? alurBaru(); this.g = c.getContext("2d")!; this.ro = new ResizeObserver(() => this.ukur()); this.ro.observe(c); this.ukur(); this.taruh();
  }
  async siap() { [this.im, this.im2] = await Promise.all([muatGambar(alamat), muatGambar(jalanan)]); if (!this.hidup) return; this.abu = kering(this.im); this.bt = batu(false); this.bg = batu(true); this.lama = performance.now(); this.rf = requestAnimationFrame(this.putar); this.onAlur(this.S, null); }
  buang() { this.hidup = false; cancelAnimationFrame(this.rf); this.ro.disconnect(); }
  private ukur() { const w = this.c.clientWidth, h = this.c.clientHeight; if (!w || !h) return; this.s = Math.max(1, Math.round(Math.min(w / 190, h / 330) * 2) / 2); this.W = this.c.width = Math.ceil(w / this.s); this.H = this.c.height = Math.ceil(h / this.s); this.g.imageSmoothingEnabled = false; }
  private get G() { return Math.round(this.H * (this.tebingan ? 0.6 : 0.7)); }
  private get tebingan() { return this.S.a === "tebing" || this.S.a === "rt" || this.S.a === "bersama"; }
  private get ujung() { return AWAL_TEBING + this.S.hari * LANGKAH + (this.S.a === "bersama" ? (this.S.kali + this.S.bukit * 2) * 9 : 0); }
  /** Letak awal tokoh di tiap adegan. */
  private taruh() { const a = this.S.a; this.x = a === "kampung" ? (this.S.lihat.includes("suami") ? 330 : 40) : a === "rumah" ? 30 : a === "gelang" ? 40 : a === "hutan" ? 30 : a === "air" ? 60 : a === "kini" || a === "akhir" ? 40 : this.ujung - 15; this.arah = 1; this.maju = this.ujung; this.air = a === "air" ? 40 : 0; this.aksi = "-"; this.kam = this.sasaran(); }
  tekan(k: string, ya: boolean) { if (ya) this.kunci.add(k); else this.kunci.delete(k); }
  geser(d: number) { this.tahan = d; }
  private sasaran() { const l = LEBAR[this.S.a], q = this.tebingan ? this.maju - this.W * 0.56 : this.x - this.W * 0.42; return l <= this.W ? (l - this.W) / 2 : Math.max(0, Math.min(l - this.W, q)); }
  /** Yang bisa dilakukan di tempat tokoh berdiri. */
  private bisa(): Laku | null {
    const S = this.S, x = this.x, d = (a: number, r = 34) => Math.abs(x - a) < r;
    if (this.pindah) return null;
    switch (S.a) {
      case "kampung": return d(120, 56) && !S.lihat.includes("tetangga") ? "tetangga" : d(300, 46) && !S.lihat.includes("suami") ? "rumah" : d(450, 60) && !S.lihat.includes("sawah") ? "sawah" : x > 575 && bolehHutan(S) ? "hutan" : null;
      case "rumah": return d(70, 30) && !S.lihat.includes("suami") ? "suami" : d(146, 24) && !S.lihat.includes("anak") ? "anak" : S.lihat.includes("suami") ? "keluar" : null;
      case "gelang": return S.gelang ? "berangkat" : d(146, 34) ? "gelang" : null;
      case "hutan": return S.jamur < JAMUR ? (d(JAMUR_X[S.jamur], 26) ? "jamur" : null) : x > CURUG - 90 ? "curug" : null;
      case "tebing": return "ketuk"; case "rt": return "tunjuk"; case "bersama": return "bareng";
      case "air": return x > 1010 ? "rumahAir" : null; case "kini": return d(560, 46) ? "cangkul" : null; default: return null;
    }
  }
  lakukan(l: Laku | null = this.bisa()) {
    if (!l || this.pindah || l !== this.bisa()) return; const pukul = l === "ketuk" || l === "tunjuk" || l === "bareng"; if (pukul && this.ayun > 0) return;
    const T = laku(this.S, l); if (T === this.S) return;
    if (pukul) { this.ayun = 0.5; this.onBunyi(l === "bareng" ? "banyak" : "pahat", l === "bareng" ? (this.S.kali < 8 ? 19 : 10) : 1); } else this.onBunyi("ambil");
    if (T.a !== this.S.a) { this.pindah = T; this.onAlur({ ...T, a: this.S.a }, l); } else { this.S = T; this.onAlur(T, l); }
  }
  private putar = (n: number) => {
    if (!this.hidup) return; this.rf = requestAnimationFrame(this.putar); const dt = Math.min(0.05, (n - this.lama) / 1000); this.lama = n; if (!this.W) return; this.t += dt;
    const kiri = this.kunci.has("ArrowLeft") || this.kunci.has("a") || this.tahan < 0, kanan = this.kunci.has("ArrowRight") || this.kunci.has("d") || this.tahan > 0; let jalan = false;
    if (!this.pindah && !this.tebingan && this.S.a !== "akhir" && kiri !== kanan) { const v = kanan ? 1 : -1, b = this.S.a === "hutan" && this.S.jamur < JAMUR ? JAMUR_X[this.S.jamur] + 60 : this.S.a === "hutan" ? CURUG - 46 : this.S.a === "kampung" ? 625 : this.S.a === "air" ? 1060 : this.S.a === "kini" ? 590 : 172, lm = this.x; this.arah = v; this.x = Math.max(16, Math.min(b, this.x + v * dt * (this.S.a === "air" ? 78 : 66))); jalan = lm !== this.x; if (jalan) { this.onJalan(); if (Math.floor(this.x / 17) !== Math.floor(lm / 17)) this.onBunyi("langkah"); } }
    const dulu = this.ayun; this.ayun = Math.max(0, this.ayun - dt); if (dulu > 0.28 && this.ayun <= 0.28) for (let i = 0; i < 9; i++) this.pecah.push({ x: this.ujung - 3, y: this.G - 14 - Math.random() * 30, a: -20 - Math.random() * 46, b: -30 - Math.random() * 60, h: 1 });
    for (const p of this.pecah) { p.x += p.a * dt; p.y += p.b * dt; p.b += 240 * dt; p.h -= dt * 0.9; } this.pecah = this.pecah.filter((p) => p.h > 0);
    this.maju += (this.ujung - this.maju) * Math.min(1, dt * 7); if (this.tebingan) this.x = this.maju - 15; if (this.S.a === "air") this.air = Math.max(this.air, Math.min(1090, this.x - 20));
    if (this.pindah && this.ayun <= 0) { this.gelap = Math.min(1, this.gelap + dt * 1.5); if (this.gelap >= 1) { this.S = this.pindah; this.pindah = null; this.taruh(); this.onAlur(this.S, null); } } else if (!this.pindah) this.gelap = Math.max(0, this.gelap - dt * 1.1);
    const t = this.S.a === "air" && this.x > 985 ? "tiba" : this.S.a === "kini" && this.x > 210 ? "kering" : ""; if (t && t !== this.sudah) { this.sudah = t; this.onTempat(t); }
    const k = this.sasaran(); this.kam += (k - this.kam) * (this.diam ? 1 : Math.min(1, dt * 4)); const a = this.bisa() ?? ""; if (a !== this.aksi) { this.aksi = a; this.onAksi((a || null) as Laku | null); }
    this.lukis(jalan);
  };
  private sprite(n: string, x: number, y: number, o: { abu?: boolean; balik?: boolean; alfa?: number; dari2?: boolean } = {}) { const q = (o.dari2 ? L2 : L)[n]; if (!q) return; const g = this.g, im = o.dari2 ? this.im2 : o.abu ? this.abu : this.im, X = Math.round(x - this.kam); if (X < -130 || X > this.W + 130) return; if (o.alfa !== undefined) g.globalAlpha = o.alfa; if (o.balik) { g.save(); g.translate(X, 0); g.scale(-1, 1); g.drawImage(im, q[0], q[1], q[2], q[3], -q[4], Math.round(y - q[5]), q[2], q[3]); g.restore(); } else g.drawImage(im, q[0], q[1], q[2], q[3], X - q[4], Math.round(y - q[5]), q[2], q[3]); g.globalAlpha = 1; }
  /** `pulih` 0 sampai 1: langit dan bukit yang kembali berwarna. */
  private langit(pulih: number) { if (pulih < 1) this.latar(true); if (pulih > 0) { this.g.globalAlpha = pulih; this.latar(false); this.g.globalAlpha = 1; } }
  private latar(abu: boolean) {
    const g = this.g, { W, H, G } = this, gr = g.createLinearGradient(0, 0, 0, G); if (abu) { gr.addColorStop(0, "#c9c0ae"); gr.addColorStop(1, "#efe4cc"); } else { gr.addColorStop(0, "#9fd8ee"); gr.addColorStop(1, "#eaf6e6"); } g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // Galunggung di kejauhan, dengan kawah yang terbuka.
    const p = this.kam * 0.12, m = W * 0.62 - p + 20; g.fillStyle = abu ? "#a99f92" : "#7ba3a8"; for (let x = 0; x < W; x++) { const d = Math.abs(x - m), h = Math.max(0, 104 - d * 0.62 - (d < 17 ? (17 - d) * 0.75 : 0) + acak(Math.round((x + p) / 3)) * 4); g.fillRect(x, Math.round(G - 26 - h), 1, h + 4); }
    for (const [w, w2, t, f, r, z] of [[abu ? "#bdb19c" : "#8fc08a", abu ? "#9d917e" : "#5f9e74", 44, 57, 1, 0.3], [abu ? "#a8997f" : "#5fa86a", abu ? "#86775f" : "#3f8f6a", 26, 39, 3, 0.55]] as const) for (let x = 0; x < W; x++) { const u = x + this.kam * z, y = Math.round(G - t - 11 * Math.sin(u / f + r) - 5 * Math.sin(u / (f * 0.41) + r)); g.fillStyle = w; g.fillRect(x, y, 1, G - y); g.fillStyle = w2; g.fillRect(x, y, 1, 1); for (let k = 1; k < 6; k++) if ((Math.round(u) + k) % (k + 1) === 0) g.fillRect(x, y + k * k * 2 + 2, 1, 1); }
  }
  /** Tanah; `batas` memisahkan yang sudah berair (kiri) dari yang masih kering. */
  private tanah(batas: number, abu: boolean) {
    const g = this.g, { W, H, G } = this; for (let x = 0; x < W; x++) { const u = x + Math.round(this.kam), hijau = u < batas || !abu, r = acak(u); g.fillStyle = hijau ? "#8cc152" : "#b7a685"; g.fillRect(x, G - 14, 1, 14); g.fillStyle = hijau ? (r > 0.6 ? "#5aa552" : "#a6d468") : r > 0.7 ? "#8e7d60" : "#c6b795"; g.fillRect(x, G - 14 + Math.floor(acak(u, 2) * 11), 1, 2); g.fillStyle = hijau ? "#b98654" : "#a08c6c"; g.fillRect(x, G, 1, H - G); g.fillStyle = hijau ? "#7f5a3a" : "#7f6d52"; g.fillRect(x, G, 1, 1); if (r > 0.5) g.fillRect(x, G + 14 + Math.floor(acak(u, 5) * (H - G - 14)), 2, 1); }
  }
  private petak(x: number, w: number, isi: "kering" | "genang" | "padi") {
    const g = this.g, G = this.G, X = Math.round(x - this.kam); if (X > this.W || X + w < 0) return; g.fillStyle = "#1e1a29"; g.fillRect(X - 1, G - 1, w + 2, 15); g.fillStyle = isi === "kering" ? "#93805f" : isi === "genang" ? "#9d9a86" : "#7fbfd6"; g.fillRect(X, G, w, 13);
    if (isi === "kering") { g.fillStyle = "#6a5a42"; for (let i = 0; i < w; i += 9) { const h = Math.floor(acak(i, x) * 6); g.fillRect(X + i, G + 2 + h, 1, 5); g.fillRect(X + i, G + 4 + h, 6, 1); g.fillRect(X + i + 5, G + h, 1, 4); } } else { g.fillStyle = isi === "genang" ? "#d9d6c4" : "#fff6de"; for (let i = 0; i < w; i += 17) g.fillRect(X + ((i + Math.floor(this.t * 5)) % w), G + 3 + (i % 3) * 3, 6, 1); }
    if (isi !== "kering") for (let r = 0; r < 2; r++) for (let i = 5; i < w - 3; i += 9) { const b = isi === "padi" && !this.diam ? Math.round(Math.sin(this.t * 2 + (x + i) / 26)) : 0, X2 = X + i + r * 4, y = G + 3 + r * 7, h = isi === "padi" ? 13 : 4; g.fillStyle = isi === "padi" ? "#2f8f4e" : "#7d7a5c"; g.fillRect(X2, y - h, 1, h); g.fillStyle = isi === "padi" ? "#b7dd55" : "#8f8b6b"; g.fillRect(X2 - 2 + b, y - h, 1, 4); g.fillRect(X2 + 2 + b, y - h + 1, 1, 4); }
  }
  private curug(x: number, atas: number, bawah: number) { const g = this.g, X = Math.round(x - this.kam); g.fillStyle = "#7fbfd6"; g.fillRect(X - 11, atas, 22, bawah - atas); g.fillStyle = "#fff6de"; for (let i = 0; i < 26; i++) { const u = ((i * 41 + this.t * (this.diam ? 0 : 150)) % (bawah - atas)); g.fillRect(X - 10 + ((i * 7) % 20), atas + u, 1 + (i % 2), 9); } for (let i = 0; i < 12; i++) g.fillRect(X - 16 + ((i * 11) % 32), bawah - 4 - Math.floor(acak(i, Math.floor(this.t * 6)) * 6), 3, 2); }
  private dia(x: number, y: number, jalan: boolean) { const b = this.arah < 0; if (this.tebingan) { const n = this.ayun > 0.3 ? "dia_naik" : this.ayun > 0 ? "dia_turun" : "dia"; this.sprite(n, x, y); } else this.sprite(jalan && Math.floor(this.t * 6) % 2 ? "dia_j" : "dia", x, y - (jalan && Math.floor(this.t * 12) % 2 ? 1 : 0), { balik: b }); }
  private lukis(jalan: boolean) {
    const g = this.g, { W, H, G, S } = this, a = S.a;
    if (a === "rumah" || a === "gelang") this.dalam(jalan); else if (this.tebingan) this.tebing(); else {
      const hutan = a === "hutan", air = a === "air"; this.langit(air ? Math.max(0, Math.min(1, (this.air - 180) / 620)) : 0); this.tanah(air ? this.air : -99, true); const b = (x: number) => !(air && x < this.air);
      if (a === "kampung") { this.sprite("pohon2", 24, G - 12, { abu: true }); this.sprite("kelapa", 214, G - 11, { abu: true }); this.sprite("gubuk", 300, G - 9, { abu: true }); this.sprite("pisang", 384, G - 8, { abu: true }); for (const x of [575, 632]) this.sprite("pohon", x, G - 12, { abu: true }); this.petak(66, 116, "genang"); this.petak(410, 116, "kering"); this.sprite("w1d", 84, G + 1); this.sprite("w3d", 152, G + 1, { balik: true }); this.dia(this.x, G + 9, jalan); }
      if (hutan) { for (let i = 0; i < 13; i++) this.sprite(i % 3 ? "pohon2" : "pohon", -10 + i * 47 + acak(i) * 16, G - 12 + (i % 2), { abu: true }); const X = CURUG + 40 - Math.round(this.kam); g.fillStyle = "#1e1a29"; g.fillRect(X - 52, 0, W, H); this.cadas(X - 50, 0, W + 60, H); this.curug(CURUG + 20, 40, G + 12); JAMUR_X.forEach((x, i) => { if (i >= S.jamur) this.sprite("jamur", x, G + 4); }); this.dia(this.x, G + 9, jalan); for (let i = 0; i < 3; i++) this.sprite("pisang", 90 + i * 210, H + 12, { abu: true }); }
      if (air || a === "kini" || a === "akhir") {
        const kini = !air, l = LEBAR[a]; for (let i = 0; i < l / 74; i++) { const x = 20 + i * 74 + acak(i, 9) * 26; this.sprite(["pohon2", "pohon", "kelapa", "pisang"][Math.floor(acak(i, 4) * 4)], x, G - 12, { abu: b(x) }); } const rx = air ? 960 : 330; this.sprite("gubuk", rx, G - 9, { abu: b(rx) });
        if (air) { this.petak(560, 130, this.air > 600 ? "padi" : "kering"); this.petak(740, 140, this.air > 790 ? "padi" : "kering"); this.petak(1010, 90, this.air > 985 ? "padi" : "kering"); if (this.air > 480) { this.sprite("w0d", 530, G + 1); this.sprite("w4d", 716, G + 1, { balik: true }); } this.sprite("anak_tanpa", 988, G + 1, { balik: true }); }
        // Salurannya sendiri, sepanjang jalan pulang.
        for (let x = 0; x < W; x++) { const u = x + Math.round(this.kam), y = G + 24, ada = air && u < this.air; g.fillStyle = "#1e1a29"; g.fillRect(x, y - 1, 1, 11); g.fillStyle = ada ? "#7fbfd6" : "#75644a"; g.fillRect(x, y, 1, 9); if (ada && (u + Math.floor(this.t * 40)) % 23 < 7) { g.fillStyle = "#fff6de"; g.fillRect(x, y + 2 + (Math.floor(u / 23) % 3) * 2, 1, 1); } if (kini && acak(Math.floor(u / 46)) > 0.52) { g.fillStyle = acak(u, 1) > 0.5 ? "#a08c6c" : "#b09c7a"; const h = 8 + Math.round(Math.sin(((u % 46) / 46) * 3.14) * 9); g.fillRect(x, y + 10 - h, 1, h); } }
        if (kini) { if (a === "kini") { const X = Math.round(560 - this.kam); g.fillStyle = "#1e1a29"; g.fillRect(X - 1, G - 33, 5, 42); g.fillStyle = "#b98654"; g.fillRect(X, G - 32, 3, 40); g.fillStyle = "#1e1a29"; g.fillRect(X - 12, G + 1, 17, 7); g.fillStyle = "#6b6f7d"; g.fillRect(X - 11, G + 2, 15, 5); } this.sprite(jalan ? `aku${Math.floor(this.t * 7) % 3}` : "aku3", this.x, G + 9, { balik: this.arah < 0, dari2: true }); } else this.dia(this.x, G + 9, jalan);
      }
    }
    if (this.gelap > 0) { g.globalAlpha = this.gelap; g.fillStyle = "#14121d"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }
  private bt!: HTMLCanvasElement; private bg!: HTMLCanvasElement;
  private cadas(x: number, y: number, w: number, h: number, gelap = false) { const g = this.g, im = gelap ? this.bg : this.bt, K = Math.round(this.kam), x0 = Math.max(0, Math.round(x)), x1 = Math.min(this.W, Math.round(x + w)); if (x1 <= x0) return; g.save(); g.beginPath(); g.rect(x0, y, x1 - x0, h); g.clip(); for (let u = -(((K % 256) + 256) % 256); u < x1; u += 256) for (let v = Math.floor(y / 256) * 256; v < y + h; v += 256) g.drawImage(im, u, v); g.restore(); }
  private tebing() {
    const g = this.g, { W, H, G, S } = this, X = (x: number) => Math.round(x - this.kam), atas = Math.round(G * 0.36), e = X(this.maju), siklus = this.ayun > 0 ? 1 - this.ayun / 0.5 : 0; this.latar(true);
    // Matahari berganti tiap ketukan: satu ketukan, satu hari.
    if (S.a === "tebing") { const m = this.diam ? 0.5 : siklus || 0.35; g.fillStyle = "#f4e3a6"; const mx = Math.round(W * (0.12 + m * 0.76)), my = Math.round(atas - 12 - Math.sin(m * 3.14) * atas * 0.5); for (let i = -8; i <= 8; i++) { const w = Math.round(Math.sqrt(64 - i * i)); g.fillRect(mx - w, my + i, w * 2, 1); } }
    this.cadas(0, atas, W, H - atas); g.fillStyle = "#1e1a29"; for (let x = 0; x < W; x++) { const y = atas + Math.floor(acak(Math.floor((x + Math.round(this.kam)) / 7), 8) * 5); g.fillStyle = "#c9c0ae"; g.fillRect(x, atas, 1, y - atas); g.fillStyle = "#1e1a29"; g.fillRect(x, y, 1, 1); g.fillStyle = "#8b9468"; g.fillRect(x, y + 1, 1, 3); }
    for (let i = 0; i < 8; i++) this.sprite(i % 2 ? "pohon2" : "pisang", 60 + i * 120, atas + 5, { abu: true });
    // Sungai jauh di bawah.
    g.fillStyle = "#3d4a5c"; g.fillRect(0, H - 13, W, 13); g.fillStyle = "#8fa9b8"; for (let i = 0; i < 9; i++) g.fillRect((i * 47 + Math.floor(this.t * 12)) % W, H - 10 + (i % 3) * 3, 9, 1); const gr = g.createLinearGradient(0, G + 10, 0, H); gr.addColorStop(0, "rgba(30,26,41,0)"); gr.addColorStop(1, "rgba(30,26,41,.6)"); g.fillStyle = gr; g.fillRect(0, G + 10, W, H);
    // Yang sudah terpahat.
    const tinggi = 63; for (let x = 0; x < Math.min(W, e); x++) { const u = x + Math.round(this.kam), y = G - tinggi + Math.floor(acak(Math.floor(u / 5), 6) * 7); g.fillStyle = "#1e1a29"; g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y, 1, G - y); } g.save(); g.beginPath(); for (let x = 0; x < Math.min(W, e); x++) { const u = x + Math.round(this.kam), y = G - tinggi + 1 + Math.floor(acak(Math.floor(u / 5), 6) * 7); g.rect(x, y, 1, G - y); } g.clip(); this.cadas(0, G - tinggi, Math.min(W, e), tinggi, true); g.restore();
    if (e > 0) { g.fillStyle = "#1e1a29"; g.fillRect(0, G, e, 1); g.fillStyle = "#c2b098"; g.fillRect(0, G + 1, e, 4); g.fillStyle = "#1e1a29"; g.fillRect(0, G + 5, e, 1); }
    const X0 = X(8); if (X0 > -30) { this.curug(8, atas - 4, G); }
    if (S.a === "tebing" && S.hari >= 21 && S.hari < 32) { this.sprite("w1d", this.maju - 92, G + 1); this.sprite("w3d", this.maju - 116, G + 1); }
    if (S.a === "rt") for (let i = 0; i < 3 + S.tunjuk * 3; i++) this.sprite(`w${i % 6}d`, this.maju - 64 - i * 15 - (i % 2) * 4, G + 1);
    const pose = this.ayun > 0.3 ? "n" : this.ayun > 0 ? "t" : "d"; if (S.a === "bersama") { const n = S.kali < 8 ? 19 : 10; for (let i = n - 1; i >= 0; i--) this.sprite(`w${i % 6}${pose === "d" ? "d" : (i * 7) % 5 === 0 && this.ayun > 0.36 ? "d" : pose}`, this.maju - 40 - i * 19 + (i % 3) * 3, G + 1 + (i % 2)); }
    // Tali areuy di pinggangnya, ke puncak tebing.
    const dx = X(this.x); g.strokeStyle = "#1e1a29"; g.lineWidth = 1; g.beginPath(); g.moveTo(dx + 0.5, G - 24); g.quadraticCurveTo(dx - 7, (atas + G) / 2, dx - 13.5, atas + 3); g.stroke(); this.dia(this.x, G + 1, false);
    for (const p of this.pecah) { g.fillStyle = "#1e1a29"; g.fillRect(X(p.x) - 1, Math.round(p.y) - 1, 4, 4); g.fillStyle = "#c2b098"; g.fillRect(X(p.x), Math.round(p.y), 2, 2); }
    if (siklus && !this.diam && S.a === "tebing") { g.fillStyle = "#26315c"; g.globalAlpha = Math.sin(siklus * 3.14) * 0.34; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }
  private dalam(jalan: boolean) {
    const g = this.g, { W, H, G } = this, k = Math.round(this.kam); g.fillStyle = "#4a3427"; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x++) { const u = x + k; g.fillStyle = ((u % 13) + 13) % 13 === 0 ? "#33231b" : acak(Math.floor(u / 13)) > 0.5 ? "#6b4c36" : "#634530"; g.fillRect(x, G - 104, 1, 104); } g.fillStyle = "#1e1a29"; g.fillRect(0, G - 106, W, 2); g.fillRect(0, G, W, 1); g.fillStyle = "#8a6545"; g.fillRect(0, G + 1, W, H); g.fillStyle = "#6b4c36"; for (let y = G + 9; y < H; y += 9) g.fillRect(0, y, W, 1);
    // Jendela satu-satunya, dan cahayanya di lantai.
    const J = 104 - k; g.fillStyle = "#1e1a29"; g.fillRect(J - 1, G - 82, 26, 28); g.fillStyle = "#f4e3a6"; g.fillRect(J, G - 81, 24, 26); g.fillStyle = "#1e1a29"; g.fillRect(J + 11, G - 81, 2, 26); g.globalAlpha = 0.22; g.fillStyle = "#ffe9a8"; g.beginPath(); g.moveTo(J, G - 55); g.lineTo(J + 24, G - 55); g.lineTo(J + 52, G + 22); g.lineTo(J - 14, G + 22); g.fill(); g.globalAlpha = 1;
    this.sprite("suami", 62, G + 4); this.sprite(this.S.gelang ? "anak_tanpa" : "anak", 158, G + 6, { balik: true }); this.dia(this.x, G + 13, jalan);
    const v = g.createRadialGradient(J + 12, G - 30, 30, J + 12, G - 30, Math.max(W, 190) * 0.75); v.addColorStop(0, "rgba(20,14,22,0)"); v.addColorStop(1, "rgba(20,14,22,.72)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
  }
}

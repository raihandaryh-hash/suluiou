// Panggung bersama untuk semua kisah di Jendela: menggerakkan tokoh, memindahkan adegan, dan menggambar tanah, langit, serta batu.
// Tiap kisah hanya menulis adegannya sendiri (eroh.ts, angin.ts, orangku.ts).
// Warna bercerita: dunia yang kekurangan berwarna abu tanah, orangnya selalu berwarna penuh, dan warna kembali bersama perbuatannya.
import alamat from "./kisah.png";
import LETAK from "./kisah.json";
import jalanan from "@/jalan/gambar.png";
import LETAK2 from "@/jalan/gambar.json";
type Kotak = [number, number, number, number, number, number];
const L = LETAK as unknown as Record<string, Kotak>, L2 = LETAK2 as unknown as Record<string, Kotak>;
export const acak = (x: number, y = 0) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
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
export type Bunyi = "pahat" | "langkah" | "ambil" | "banyak";
export abstract class Panggung<S extends { a: string } = { a: string }, A extends string = string> {
  x = 40; arah = 1; protected g: CanvasRenderingContext2D; protected im!: HTMLImageElement; protected im2!: HTMLImageElement; protected abu!: HTMLCanvasElement;
  protected W = 0; protected H = 0; protected kam = 0; protected t = 0; protected ayun = 0; protected pindah: S | null = null; private s = 2; private lama = 0; private rf = 0; private tahan = 0; private kunci = new Set<string>(); private gelap = 1; private aksi = "-"; private ro: ResizeObserver; private hidup = true; private sudah = "";
  onAksi: (l: A | null) => void = () => {}; onAlur: (S: S, l: A | null) => void = () => {}; onBunyi: (b: Bunyi, n?: number) => void = () => {}; onJalan: () => void = () => {}; onTempat: (t: string) => void = () => {};
  constructor(private c: HTMLCanvasElement, public S: S, protected diam: boolean) { this.g = c.getContext("2d")!; this.ro = new ResizeObserver(() => this.ukur()); this.ro.observe(c); this.ukur(); }
  // Yang ditulis tiap kisah.
  protected abstract laku(S: S, l: A): S; protected abstract bisa(): A | null; protected abstract lebar(): number; protected abstract awal(): number; protected abstract batas(): number; protected abstract lukis(jalan: boolean): void;
  /** Tinggi tanah di layar, 0 sampai 1. */
  protected rasio() { return 0.7; } protected tetap() { return false; } protected laju() { return 66; } protected fokus() { return this.x - this.W * 0.42; } protected pukul(_l: A): Bunyi | null { return null; } protected orang() { return 1; } protected masuk() {} protected tiap(_dt: number, _kena: boolean) {} protected tempat() { return ""; }
  async siap() { [this.im, this.im2] = await Promise.all([muatGambar(alamat), muatGambar(jalanan)]); if (!this.hidup) return; this.abu = kering(this.im); this.bt = batu(false); this.bg = batu(true); this.buka(); this.lama = performance.now(); this.rf = requestAnimationFrame(this.putar); this.onAlur(this.S, null); }
  buang() { this.hidup = false; cancelAnimationFrame(this.rf); this.ro.disconnect(); }
  private ukur() { const w = this.c.clientWidth, h = this.c.clientHeight; if (!w || !h) return; this.s = Math.max(1, Math.round(Math.min(w / 190, h / 330) * 2) / 2); this.W = this.c.width = Math.ceil(w / this.s); this.H = this.c.height = Math.ceil(h / this.s); this.g.imageSmoothingEnabled = false; }
  protected get G() { return Math.round(this.H * this.rasio()); }
  private buka() { this.x = this.awal(); this.arah = 1; this.aksi = "-"; this.masuk(); this.kam = this.sasaran(); }
  tekan(k: string, ya: boolean) { if (ya) this.kunci.add(k); else this.kunci.delete(k); }
  geser(d: number) { this.tahan = d; }
  private sasaran() { const l = this.lebar(); return l <= this.W ? (l - this.W) / 2 : Math.max(0, Math.min(l - this.W, this.fokus())); }
  lakukan(l: A | null = this.bisa()) {
    if (!l || this.pindah || l !== this.bisa()) return; const p = this.pukul(l); if (p && this.ayun > 0) return; const T = this.laku(this.S, l); if (T === this.S) return;
    if (p) { this.ayun = 0.5; this.onBunyi(p, this.orang()); } else this.onBunyi("ambil");
    if (T.a !== this.S.a) { this.pindah = T; this.onAlur({ ...T, a: this.S.a }, l); } else { this.S = T; this.onAlur(T, l); }
  }
  private putar = (n: number) => {
    if (!this.hidup) return; this.rf = requestAnimationFrame(this.putar); const dt = Math.min(0.05, (n - this.lama) / 1000); this.lama = n; if (!this.W) return; this.t += dt;
    const kiri = this.kunci.has("ArrowLeft") || this.kunci.has("a") || this.tahan < 0, kanan = this.kunci.has("ArrowRight") || this.kunci.has("d") || this.tahan > 0; let jalan = false;
    if (!this.pindah && !this.tetap() && kiri !== kanan) { const v = kanan ? 1 : -1, lm = this.x; this.arah = v; this.x = Math.max(16, Math.min(this.batas(), this.x + v * dt * this.laju())); jalan = lm !== this.x; if (jalan) { this.onJalan(); if (Math.floor(this.x / 17) !== Math.floor(lm / 17)) this.onBunyi("langkah"); } }
    const dulu = this.ayun; this.ayun = Math.max(0, this.ayun - dt); this.tiap(dt, dulu > 0.28 && this.ayun <= 0.28);
    if (this.pindah && this.ayun <= 0) { this.gelap = Math.min(1, this.gelap + dt * 1.5); if (this.gelap >= 1) { this.S = this.pindah; this.pindah = null; this.buka(); this.onAlur(this.S, null); } } else if (!this.pindah) this.gelap = Math.max(0, this.gelap - dt * 1.1);
    const t = this.tempat(); if (t && t !== this.sudah) { this.sudah = t; this.onTempat(t); }
    this.kam += (this.sasaran() - this.kam) * (this.diam ? 1 : Math.min(1, dt * 4)); const a = this.pindah ? "" : this.bisa() ?? ""; if (a !== this.aksi) { this.aksi = a; this.onAksi((a || null) as A | null); }
    this.lukis(jalan); if (this.gelap > 0) { const g = this.g; g.globalAlpha = this.gelap; g.fillStyle = "#14121d"; g.fillRect(0, 0, this.W, this.H); g.globalAlpha = 1; }
  };
  protected sprite(n: string, x: number, y: number, o: { abu?: boolean; balik?: boolean; alfa?: number; dari2?: boolean } = {}) { const q = (o.dari2 ? L2 : L)[n]; if (!q) return; const g = this.g, im = o.dari2 ? this.im2 : o.abu ? this.abu : this.im, X = Math.round(x - this.kam); if (X < -130 || X > this.W + 130) return; if (o.alfa !== undefined) g.globalAlpha = o.alfa; if (o.balik) { g.save(); g.translate(X, 0); g.scale(-1, 1); g.drawImage(im, q[0], q[1], q[2], q[3], -q[4], Math.round(y - q[5]), q[2], q[3]); g.restore(); } else g.drawImage(im, q[0], q[1], q[2], q[3], X - q[4], Math.round(y - q[5]), q[2], q[3]); g.globalAlpha = 1; }
  /** `pulih` 0 sampai 1: langit dan bukit yang kembali berwarna. */
  protected langit(pulih: number) { if (pulih < 1) this.latar(true); if (pulih > 0) { this.g.globalAlpha = pulih; this.latar(false); this.g.globalAlpha = 1; } }
  protected latar(abu: boolean) {
    const g = this.g, { W, H, G } = this, gr = g.createLinearGradient(0, 0, 0, G); if (abu) { gr.addColorStop(0, "#c9c0ae"); gr.addColorStop(1, "#efe4cc"); } else { gr.addColorStop(0, "#9fd8ee"); gr.addColorStop(1, "#eaf6e6"); } g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // Galunggung di kejauhan, dengan kawah yang terbuka.
    const p = this.kam * 0.12, m = W * 0.62 - p + 20; g.fillStyle = abu ? "#a99f92" : "#7ba3a8"; for (let x = 0; x < W; x++) { const d = Math.abs(x - m), h = Math.max(0, 104 - d * 0.62 - (d < 17 ? (17 - d) * 0.75 : 0) + acak(Math.round((x + p) / 3)) * 4); g.fillRect(x, Math.round(G - 26 - h), 1, h + 4); }
    for (const [w, w2, t, f, r, z] of [[abu ? "#bdb19c" : "#8fc08a", abu ? "#9d917e" : "#5f9e74", 44, 57, 1, 0.3], [abu ? "#a8997f" : "#5fa86a", abu ? "#86775f" : "#3f8f6a", 26, 39, 3, 0.55]] as const) for (let x = 0; x < W; x++) { const u = x + this.kam * z, y = Math.round(G - t - 11 * Math.sin(u / f + r) - 5 * Math.sin(u / (f * 0.41) + r)); g.fillStyle = w; g.fillRect(x, y, 1, G - y); g.fillStyle = w2; g.fillRect(x, y, 1, 1); for (let k = 1; k < 6; k++) if ((Math.round(u) + k) % (k + 1) === 0) g.fillRect(x, y + k * k * 2 + 2, 1, 1); }
  }
  /** Tanah; `batas` memisahkan yang sudah berair (kiri) dari yang masih kering. */
  protected tanah(batas: number, abu: boolean) {
    const g = this.g, { W, H, G } = this; for (let x = 0; x < W; x++) { const u = x + Math.round(this.kam), hijau = u < batas || !abu, r = acak(u); g.fillStyle = hijau ? "#8cc152" : "#b7a685"; g.fillRect(x, G - 14, 1, 14); g.fillStyle = hijau ? (r > 0.6 ? "#5aa552" : "#a6d468") : r > 0.7 ? "#8e7d60" : "#c6b795"; g.fillRect(x, G - 14 + Math.floor(acak(u, 2) * 11), 1, 2); g.fillStyle = hijau ? "#b98654" : "#a08c6c"; g.fillRect(x, G, 1, H - G); g.fillStyle = hijau ? "#7f5a3a" : "#7f6d52"; g.fillRect(x, G, 1, 1); if (r > 0.5) g.fillRect(x, G + 14 + Math.floor(acak(u, 5) * (H - G - 14)), 2, 1); }
  }
  protected petak(x: number, w: number, isi: "kering" | "genang" | "padi") {
    const g = this.g, G = this.G, X = Math.round(x - this.kam); if (X > this.W || X + w < 0) return; g.fillStyle = "#1e1a29"; g.fillRect(X - 1, G - 1, w + 2, 15); g.fillStyle = isi === "kering" ? "#93805f" : isi === "genang" ? "#9d9a86" : "#7fbfd6"; g.fillRect(X, G, w, 13);
    if (isi === "kering") { g.fillStyle = "#6a5a42"; for (let i = 0; i < w; i += 9) { const h = Math.floor(acak(i, x) * 6); g.fillRect(X + i, G + 2 + h, 1, 5); g.fillRect(X + i, G + 4 + h, 6, 1); g.fillRect(X + i + 5, G + h, 1, 4); } } else { g.fillStyle = isi === "genang" ? "#d9d6c4" : "#fff6de"; for (let i = 0; i < w; i += 17) g.fillRect(X + ((i + Math.floor(this.t * 5)) % w), G + 3 + (i % 3) * 3, 6, 1); }
    if (isi !== "kering") for (let r = 0; r < 2; r++) for (let i = 5; i < w - 3; i += 9) { const b = isi === "padi" && !this.diam ? Math.round(Math.sin(this.t * 2 + (x + i) / 26)) : 0, X2 = X + i + r * 4, y = G + 3 + r * 7, h = isi === "padi" ? 13 : 4; g.fillStyle = isi === "padi" ? "#2f8f4e" : "#7d7a5c"; g.fillRect(X2, y - h, 1, h); g.fillStyle = isi === "padi" ? "#b7dd55" : "#8f8b6b"; g.fillRect(X2 - 2 + b, y - h, 1, 4); g.fillRect(X2 + 2 + b, y - h + 1, 1, 4); }
  }
  protected curug(x: number, atas: number, bawah: number) { const g = this.g, X = Math.round(x - this.kam); g.fillStyle = "#7fbfd6"; g.fillRect(X - 11, atas, 22, bawah - atas); g.fillStyle = "#fff6de"; for (let i = 0; i < 26; i++) { const u = ((i * 41 + this.t * (this.diam ? 0 : 150)) % (bawah - atas)); g.fillRect(X - 10 + ((i * 7) % 20), atas + u, 1 + (i % 2), 9); } for (let i = 0; i < 12; i++) g.fillRect(X - 16 + ((i * 11) % 32), bawah - 4 - Math.floor(acak(i, Math.floor(this.t * 6)) * 6), 3, 2); }
  protected bt!: HTMLCanvasElement; private bg!: HTMLCanvasElement;
  protected cadas(x: number, y: number, w: number, h: number, gelap = false) { const g = this.g, im = gelap ? this.bg : this.bt, K = Math.round(this.kam), x0 = Math.max(0, Math.round(x)), x1 = Math.min(this.W, Math.round(x + w)); if (x1 <= x0) return; g.save(); g.beginPath(); g.rect(x0, y, x1 - x0, h); g.clip(); for (let u = -(((K % 256) + 256) % 256); u < x1; u += 256) for (let v = Math.floor(y / 256) * 256; v < y + h; v += 256) g.drawImage(im, u, v); g.restore(); }
  /** Cahaya bulat di malam hari: menerangi tanpa menghapus gelapnya. */
  protected cahaya(x: number, y: number, r: number, k = 0.5) { const g = this.g, X = x - this.kam, q = g.createRadialGradient(X, y, 1, X, y, r); q.addColorStop(0, `rgba(255,214,110,${k})`); q.addColorStop(1, "rgba(255,194,46,0)"); g.globalCompositeOperation = "lighter"; g.fillStyle = q; g.fillRect(X - r, y - r, r * 2, r * 2); g.globalCompositeOperation = "source-over"; }
  protected malam(k: number) { const g = this.g; g.globalCompositeOperation = "multiply"; g.globalAlpha = k; g.fillStyle = "#3b4688"; g.fillRect(0, 0, this.W, this.H); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
}

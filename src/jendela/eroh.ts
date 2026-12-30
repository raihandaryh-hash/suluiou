// Air untuk Pasirkadu: adegan-adegan kisah Ma Eroh.
import { alurBaru, bolehHutan, JAMUR, laku, type Adegan, type Alur, type Laku } from "./alur";
import { acak, Panggung, type Bunyi } from "./panggung";
const LEBAR: Record<Adegan, number> = { kampung: 640, rumah: 200, hutan: 760, tebing: 900, gelang: 200, rt: 900, bersama: 900, air: 1100, kini: 640, akhir: 640 };
const JAMUR_X = [190, 330, 455], CURUG = 660, LANGKAH = 5, AWAL_TEBING = 70;
export class Eroh extends Panggung<Alur, Laku> {
  private pecah: Array<{ x: number; y: number; a: number; b: number; h: number }> = []; private maju = 0; private air = 0;
  constructor(c: HTMLCanvasElement, S: Alur | null, diam: boolean) { super(c, S ?? alurBaru(), diam); }
  protected laku(S: Alur, l: Laku) { return laku(S, l); } protected lebar() { return LEBAR[this.S.a]; }
  private get tebingan() { return this.S.a === "tebing" || this.S.a === "rt" || this.S.a === "bersama"; }
  private get ujung() { return AWAL_TEBING + this.S.hari * LANGKAH + (this.S.a === "bersama" ? (this.S.kali + this.S.bukit * 2) * 9 : 0); }
  protected rasio() { return this.tebingan ? 0.6 : 0.7; } protected tetap() { return this.tebingan || this.S.a === "akhir"; } protected laju() { return this.S.a === "air" ? 78 : 66; } protected fokus() { return this.tebingan ? this.maju - this.W * 0.56 : this.x - this.W * 0.42; }
  protected pukul(l: Laku): Bunyi | null { return l === "bareng" ? "banyak" : l === "ketuk" || l === "tunjuk" ? "pahat" : null; } protected orang() { return this.S.a === "bersama" ? (this.S.kali < 8 ? 19 : 10) : 1; }
  protected awal() { const a = this.S.a; return a === "kampung" ? (this.S.lihat.includes("suami") ? 330 : 40) : a === "rumah" || a === "hutan" ? 30 : a === "gelang" || a === "kini" || a === "akhir" ? 40 : a === "air" ? 60 : this.ujung - 15; }
  protected masuk() { this.maju = this.ujung; this.air = this.S.a === "air" ? 40 : 0; }
  protected batas() { const S = this.S; return S.a === "hutan" ? (S.jamur < JAMUR ? JAMUR_X[S.jamur] + 60 : CURUG - 46) : S.a === "kampung" ? 625 : S.a === "air" ? 1060 : S.a === "kini" ? 590 : 172; }
  protected tempat() { return this.S.a === "air" && this.x > 985 ? "tiba" : this.S.a === "kini" && this.x > 210 ? "kering" : ""; }
  protected tiap(dt: number, kena: boolean) {
    if (kena) for (let i = 0; i < 9; i++) this.pecah.push({ x: this.ujung - 3, y: this.G - 14 - Math.random() * 30, a: -20 - Math.random() * 46, b: -30 - Math.random() * 60, h: 1 });
    for (const p of this.pecah) { p.x += p.a * dt; p.y += p.b * dt; p.b += 240 * dt; p.h -= dt * 0.9; } this.pecah = this.pecah.filter((p) => p.h > 0);
    this.maju += (this.ujung - this.maju) * Math.min(1, dt * 7); if (this.tebingan) this.x = this.maju - 15; if (this.S.a === "air") this.air = Math.max(this.air, Math.min(1090, this.x - 20));
  }
  /** Yang bisa dilakukan di tempat tokoh berdiri. */
  protected bisa(): Laku | null {
    const S = this.S, x = this.x, d = (a: number, r = 34) => Math.abs(x - a) < r;
    switch (S.a) {
      case "kampung": return d(120, 56) && !S.lihat.includes("tetangga") ? "tetangga" : d(300, 46) && !S.lihat.includes("suami") ? "rumah" : d(450, 60) && !S.lihat.includes("sawah") ? "sawah" : x > 575 && bolehHutan(S) ? "hutan" : null;
      case "rumah": return d(70, 30) && !S.lihat.includes("suami") ? "suami" : d(146, 24) && !S.lihat.includes("anak") ? "anak" : S.lihat.includes("suami") ? "keluar" : null;
      case "gelang": return S.gelang ? "berangkat" : d(146, 34) ? "gelang" : null;
      case "hutan": return S.jamur < JAMUR ? (d(JAMUR_X[S.jamur], 26) ? "jamur" : null) : x > CURUG - 90 ? "curug" : null;
      case "tebing": return "ketuk"; case "rt": return "tunjuk"; case "bersama": return "bareng";
      case "air": return x > 1010 ? "rumahAir" : null; case "kini": return d(560, 46) ? "cangkul" : null; default: return null;
    }
  }
  private dia(x: number, y: number, jalan: boolean) { const b = this.arah < 0; if (this.tebingan) { const n = this.ayun > 0.3 ? "dia_naik" : this.ayun > 0 ? "dia_turun" : "dia"; this.sprite(n, x, y); } else this.sprite(jalan && Math.floor(this.t * 6) % 2 ? "dia_j" : "dia", x, y - (jalan && Math.floor(this.t * 12) % 2 ? 1 : 0), { balik: b }); }
  protected lukis(jalan: boolean) {
    const g = this.g, { W, H, G, S } = this, a = S.a;
    if (a === "rumah" || a === "gelang") this.dalam(jalan); else if (this.tebingan) this.tebing(); else {
      const hutan = a === "hutan", air = a === "air"; this.langit(air ? Math.max(0, Math.min(1, (this.air - 180) / 620)) : 0); this.tanah(air ? this.air : -9e9, true); const b = (x: number) => !(air && x < this.air);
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
  }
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

// Orang-orangku: siapa saja yang hidupnya sudah tersentuh siswa ini datang satu per satu lalu berjalan bersamanya. Semuanya dari catatannya sendiri di HP ini.
// Akar (Raihan 30 Des 2026 11.38): «they can be a big fish»; «Allah records everything … people can be silent, but they can make projects, they can help others».
// Kematian tidak digambarkan: halaman ini dibuka remaja, sebagian sedang berat. Yang tersisa intinya, orang-orang yang datang.
import { Panggung } from "./panggung";
export interface Datang { siapa: string; aksi: string }
export interface AlurO { a: "jalan"; n: number }
const JARAK = 130, AWAL = 190, RUPA = ["w0d", "m0", "w1d", "ibu", "w2d", "m3", "w3d", "anak_tanpa", "w4d", "m1", "dia", "w5d"];
export const lakuO = (S: AlurO, l: "sapa" | "pulang", jumlah: number): AlurO => (l === "sapa" && S.n < jumlah ? { ...S, n: S.n + 1 } : S);
export class Orangku extends Panggung<AlurO, "sapa"> {
  private jejak: number[] = [];
  constructor(c: HTMLCanvasElement, private D: Datang[], diam: boolean) { super(c, { a: "jalan", n: 0 }, diam); }
  protected laku(S: AlurO, l: "sapa") { return lakuO(S, l, this.D.length); } protected lebar() { return AWAL + this.D.length * JARAK + 320; } protected awal() { return 40; }
  private get berikut() { return AWAL + this.S.n * JARAK; }
  protected batas() { return this.S.n < this.D.length ? this.berikut - 16 : this.lebar() - 110; } protected bisa() { return this.S.n < this.D.length && this.x > this.berikut - 34 ? ("sapa" as const) : null; } protected tempat() { return this.S.n >= this.D.length && this.x > this.lebar() - 150 ? "ujung" : ""; } protected laju() { return 58; } protected fokus() { return this.x - this.W * (this.S.n ? 0.68 : 0.42); }
  protected tiap() { if (!this.jejak.length || Math.abs(this.jejak[0] - this.x) > 1) this.jejak = [this.x, ...this.jejak].slice(0, 500); }
  protected lukis(jalan: boolean) {
    const g = this.g, { W, G, S } = this, l = this.lebar(); this.langit(1); this.tanah(9e9, false); for (let i = 0; i < l / 96; i++) this.sprite(["pohon2", "kelapa", "pohon", "pisang"][i % 4], 30 + i * 96, G - 12); this.malam(0.92);
    g.fillStyle = "#fff6de"; for (let i = 0; i < 46; i++) if ((i + Math.floor(this.t)) % 9) g.fillRect((i * 97) % W, (i * 41) % Math.max(30, Math.round(G * 0.42)), 1, 1);
    const O = this.D.map((_, i) => ({ i, x: i < S.n ? Math.min(this.x - 12, (this.jejak[Math.min(this.jejak.length - 1, 16 * (i + 1))] ?? this.x) - 4) : AWAL + i * JARAK, y: G + 4 + (i % 3) * 3 }));
    for (const o of O) if (o.i <= S.n + 1) this.cahaya(o.x + 11, o.y - 18, o.i < S.n ? 52 : 30, o.i < S.n ? 0.42 : 0.2); this.cahaya(this.x, G - 12, 60 + S.n * 6, 0.4);
    for (const o of [...O].reverse()) { this.sprite(RUPA[o.i % RUPA.length], o.x, o.y - (o.i < S.n && jalan && Math.floor(this.t * 7 + o.i) % 2 ? 1 : 0), { balik: o.i >= S.n }); this.sprite("lentera", o.x + (o.i < S.n ? 11 : -11), o.y - 12); }
    this.sprite(jalan ? `aku${Math.floor(this.t * 7) % 3}` : "aku3", this.x, G + 10, { balik: this.arah < 0, dari2: true }); this.sprite("lentera", this.x + (this.arah < 0 ? -13 : 13), G - 6);
    // Di ujung jalan selalu ada yang masih menunggu.
    const u = l - 92; this.sprite("w3d", u, G + 4, { balik: true, alfa: 0.5 });
  }
}

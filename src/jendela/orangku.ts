// Orang-orangku: siapa saja yang hidupnya sudah tersentuh siswa ini datang satu per satu lalu berjalan bersamanya. Semuanya dari catatannya sendiri di HP ini.
// Akar (Raihan 30 Des 2026 11.38): «they can be a big fish»; «Allah records everything … people can be silent, but they can make projects, they can help others».
// Kematian tidak digambarkan: halaman ini dibuka remaja, sebagian sedang berat. Yang tersisa intinya, orang-orang yang datang.
import type { Lukis } from "./lukis";
import { acak, LANGIT, Panggung } from "./panggung";
export interface Datang { siapa: string; aksi: string }
export interface AlurO { a: "jalan"; n: number }
const JARAK = 130, AWAL = 190, RUPA = ["w0", "m0", "w1", "dia", "w2", "m3", "w3", "m2", "w4", "m1", "w5", "m4"];
export const lakuO = (S: AlurO, l: "sapa" | "pulang", jumlah: number): AlurO => (l === "sapa" && S.n < jumlah ? { ...S, n: S.n + 1 } : S);
export class Orangku extends Panggung<AlurO, "sapa"> {
  private jejak: number[] = [];
  constructor(c: HTMLCanvasElement, private D: Datang[], diam: boolean) { super(c, { a: "jalan", n: 0 }, diam); }
  protected laku(S: AlurO, l: "sapa") { return lakuO(S, l, this.D.length); } protected lebar() { return AWAL + this.D.length * JARAK + 320; } protected awal() { return 40; }
  private get berikut() { return AWAL + this.S.n * JARAK; }
  protected batas() { return this.S.n < this.D.length ? this.berikut - 16 : this.lebar() - 110; } protected bisa() { return this.S.n < this.D.length && this.x > this.berikut - 34 ? ("sapa" as const) : null; } protected tempat() { return this.S.n >= this.D.length && this.x > this.lebar() - 150 ? "ujung" : ""; } protected laju() { return 62; } protected fokus() { return this.x - this.W * (this.S.n ? 0.68 : 0.42); }
  protected tiap() { if (!this.jejak.length || Math.abs(this.jejak[0] - this.x) > 1) this.jejak = [this.x, ...this.jejak].slice(0, 500); }
  protected suasana() { return LANGIT.malam; } protected pendar() { return 0.9; } protected tanda(): [number, number] { return [this.berikut, -84]; } protected jauh() { return 1 + Math.min(0.55, this.S.n * 0.08); }
  protected lukis(p: Lukis, jalan: boolean) {
    const S = this.S, l = this.lebar(), t = this.t; p.langit(); p.bukit({ dasar: 34, tinggi: 26, rapat: 0.35, geser: 0.1, benih: 1, tajuk: 2, kawah: this.W * 0.3, kabut: [0.5, 130, 0.4], gelap: "#4a5080", terang: "#8088b8" }); p.bukit({ dasar: 22, tinggi: 24, rapat: 0.5, geser: 0.22, benih: 3, tajuk: 4, kabut: [0.3, 70, 0.5], gelap: "#3a4a78", terang: "#6878a8" }); p.kabut(-70, -28, -16, 6, 0.8, 0.3);
    for (let i = 0; i < l / 130; i++) { this.daun(["rindang1", "bambu", "tinggi0"][i % 3], i * 140 + acak(i) * 50, -13, { paralaks: 0.7, kabut: 0.5, bayang: false }); } p.tanah({ hijau: 9e6, daun: ["#2f5a48", "#7f9f58"], jalan: 1.2 }); for (let i = 0; i < l / 118; i++) this.daun(["rindang0", "kelapa", "rindang2", "pisang"][i % 4], 36 + i * 122, -12, { angin: 2 });
    const O = this.D.map((_, i) => ({ i, x: i < S.n ? Math.min(this.x - 18, (this.jejak[Math.min(this.jejak.length - 1, 22 * (i + 1))] ?? this.x) - 6) : AWAL + i * JARAK, y: 5 + (i % 3) * 5 })), lentera = (x: number, y: number, k: number, r: number) => { const g = 0.9 + Math.sin(t * 7 + x) * 0.06, Y = y + (this.diam ? 0 : Math.round(Math.sin(t * 3 + x * 0.1))); p.sprite("lentera", x, Y, { bayang: false }); p.pendar(x, Y - 5, 9, "#ffe9a8", 0.9 * k * g); p.pendar(x, Y - 5, r * 0.5, "#ffa940", 0.26 * k * g); p.lampu(x, Y - 5, r, "#ffb35a", 1.1 * k * g); };
    for (const o of [...O].reverse()) { const ikut = o.i < S.n, n = RUPA[o.i % RUPA.length]; this.orangnya(ikut && jalan ? `${n}_j${Math.floor(o.x / 11.5) % (n === "dia" ? 8 : 4)}` : n, o.x, o.y, { balik: !ikut, napas: jalan ? 0 : undefined }); if (ikut || o.i <= S.n + 1) lentera(o.x + (ikut ? 14 : -14), o.y - 15, ikut ? 1 : 0.7, ikut ? 80 : 58); else p.sprite("lentera", o.x - 14, o.y - 15, { bayang: false }); }
    this.tokoh("aku", this.x, 13, jalan); lentera(this.x + this.arah * 16, -4, 1.1, 104 + S.n * 7);
    // Di ujung jalan selalu ada yang masih menunggu.
    const u = l - 92; this.orangnya("w3", u, 5, { balik: true, alfa: 0.5 }); p.kabut(-40, -8, 10, 60, 0.35, 1, 5); this.depan(["ilalang", "semak0", "rumput"], 48, [0.12, 0.14, 0.26]); for (let i = 0; i < 14; i++) { const w = t * 0.5 + i * 2; p.pendar(this.kam + (((i * 61 + Math.sin(w) * 26 - this.kam * 0.9) % this.W) + this.W) % this.W, -10 - acak(i) * 80 + Math.cos(w * 1.3) * 10, 3, "#d8ff8a", 0.7 * Math.max(0, Math.sin(t * 1.6 + i * 1.9))); }
  }
}

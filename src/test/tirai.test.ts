import { beforeEach, describe, expect, it } from "vitest";
import { LINGKAR, TIRAI, TRIK, URUTAN_TIRAI, type IdAlat, type IdTrik } from "@/data/tiraiContent";
import { WAJAH } from "@/data/seratusContent";
import { bacaTrik, catatTrik, mainkan, MALAM, pinjam, ringkas, rupiah } from "@/lib/tirai";
const SEMUA: IdAlat[] = ["awal", "hampir", "rayakan"], gabungan = Array.from({ length: 8 }, (_, n) => new Set(SEMUA.filter((_, i) => n & (1 << i))));
describe("kursi bandar", () => {
  it("alat apa pun yang dipilih, sesudah sebulan bandar untung dan kebanyakan orang habis", () => { for (const a of gabungan) { const H = mainkan(a), r = ringkas(H[H.length - 1]); expect(H).toHaveLength(MALAM.length); expect(r.kas).toBeGreaterThan(3000); expect(r.habis).toBeGreaterThan(75); expect(r.untung + r.habis).toBeLessThanOrEqual(100); expect(mainkan(a)).toEqual(H); } });
  it("menang di malam pertama membuat uang bandar lebih sedikit dulu, supaya orang kembali", () => { expect(ringkas(mainkan(new Set(["awal"]))[1]).kas).toBeLessThan(ringkas(mainkan(new Set())[1]).kas); });
});
describe("pinjaman", () => {
  it("memperpanjang tidak mengurangi utang, menutup dengan utang baru melipatgandakannya", () => { expect(pinjam([])).toEqual({ utang: 1000, bayar: 0, untung: 0 }); expect(pinjam(["panjang", "panjang", "panjang", "panjang"])).toEqual({ utang: 1000, bayar: 1200, untung: 1200 }); expect(pinjam(["tutup", "tutup", "tutup", "tutup"])).toEqual({ utang: 4165, bayar: 0, untung: 2215 }); expect([rupiah(700), rupiah(4165)]).toEqual(["Rp700 ribu", "Rp4,17 juta"]); });
});
describe("isi tirai", () => {
  beforeEach(() => localStorage.clear());
  it("setiap tirai punya kalimat menolak, jalan keluar, orang yang bisa dituju, dan angka bersumber", () => { for (const id of URUTAN_TIRAI) { const x = TIRAI[id]; expect(x.w in WAJAH).toBe(true); expect(x.tawar.length).toBeGreaterThan(2); expect(x.rumah.isi.length).toBeGreaterThan(3); expect(x.bantu.some((b) => b.telp)).toBe(true); expect(x.kelas).toHaveLength(3); for (const a of x.angka) expect(a.u).toMatch(/^https:\/\//); if (x.main === "pesan") for (const p of x.pesan!) { expect(new Set([p.t, ...p.lain]).size).toBe(3); } } });
  it("semua trik bisa ditemukan dengan memainkan tirai", () => { const t = new Set<IdTrik>(["gratis", "hampir", "aman", "takut", ...URUTAN_TIRAI.flatMap((i) => (TIRAI[i].pesan ?? []).map((p) => p.t))]); expect(t.size).toBe(Object.keys(TRIK).length); });
  it("trik dicatat sekali", () => { catatTrik("semua"); catatTrik("semua"); expect(bacaTrik()).toEqual(["semua"]); });
  it("lingkaran bisa diputus di setiap titik", () => { for (const l of LINGKAR) { expect(l.potong.length).toBeGreaterThan(20); expect(l.ke).toBeTruthy(); } });
});

import { describe, expect, it } from "vitest";
import { LANGKAHKU } from "@/data/langkahkuContent";
import { bacaLangkah, larut } from "@/lib/langkahku";
import { tambahHari } from "@/lib/rencana30";
const D = "2026-12-30", T = { t_puncak: "usaha", t_kelas: "10", t_sejak: D, t_bidang: "jual" }, P = { id: "p", d: D, j: "peduli", w: "lain", o: "Pak Budi", s: "ngoprek", t: "", k: "Tanya kabarnya" };
const b = (r: object = {}, a: object = {}, x: object = {}) => bacaLangkah({ m: { a, b: {}, j: {}, r } as never, kini: D, ...x });
const u = (...q: Parameters<typeof b>) => b(...q)?.utama.id;
const hari = (n: number, lalu = 0) => ({ r30_apa: "catat pengeluaran", r30_mulai: tambahHari(D, -(n + lalu)), r30_hari: Array.from({ length: n }, (_, i) => tambahHari(D, -(n + lalu) + i)).join(",") });
describe("satu langkah berikutnya", () => {
  it("orang baru tidak ditebak", () => expect(b()).toBeNull());
  it("mengikuti keadaan: kampung, diri, tangga, jam, hari ini", () => {
    expect(u({}, {}, { desa: true })).toBe("kampung"); expect(u({ kisah: [P], obor: [{ id: "janji-lain-1", d: D, siapa: "Pak Budi", berat: "tanya", aksi: "Tanya kabarnya", hasil: "ringan" }] })).toBe("diri");
    expect(u({}, { d2_q1: "ngoprek radio", d3_q1: "telaten" })).toBe("bantu"); expect(u(T)).toBe("mulai30"); expect(u({ ...T, ...hari(4) })).toBe("hari");
  });
  it("janji ke orang didahulukan dari rencana sendiri", () => { expect(u({ ...T, ...hari(4), obor: [{ id: "1", d: D, siapa: "Bu Siti", berat: "tanya", aksi: "Antar obat" }] })).toBe("obor"); });
  it("yang berhenti disambut, yang sudah sering diminta buktinya", () => { expect(u({ ...T, ...hari(2, 5) })).toBe("jatuh"); expect(u({ ...T, ...hari(16) })).toBe("bukti"); expect(b({ ...T, ...hari(2, 23) })?.lama).toBe(true); });
  it("tantangan dan balasan tidak dikutip di beranda", () => { const x = b({ kisah: [{ id: "h", d: D, j: "hadang", r: "bicara", g: 1, t: "Bilang ke Ayah soal rahasia" }], proposal_jawaban: [{ v: 1, j: "jawab", id: "j", ke: "x", u: "ortu", n: "Ibu", s: "khawatir", c: "Ibu takut soal uang", d: D }] }); expect(x?.utama.id).toBe("hadang"); expect(JSON.stringify(x)).not.toMatch(/rahasia|takut soal uang/); expect(x?.lain[0].id).toBe("balasan"); });
  it("paling banyak dua pilihan lain, tidak menunjuk halaman yang sama", () => { const x = b({ ...T, ...hari(4), kisah: [P], obor: [{ id: "1", d: D, siapa: "Bu Siti", berat: "tanya", aksi: "Antar obat" }] }, {}, { hal: { h: "x", t: D } })!; expect(x.lain.length).toBeLessThanOrEqual(2); expect(new Set([x.utama, ...x.lain].map((y) => y.ke)).size).toBe(1 + x.lain.length); });
  it("guru disambut dengan murid yang menunggu kabar", () => { const x = b({}, {}, { guru: { v: 1, sekolah: "", nama: "", kelas: [], siswa: [{ k: { n: "Nisa" }, diterima: "2026-12-10", jawab: { d: "2026-12-12" }, kabar: [] }] } }); expect(x?.utama).toMatchObject({ id: "murid", apa: "Nisa" }); expect(x?.anda).toBe(true); });
  it("tiap langkah punya tujuan, dan tidak menegur", () => { for (const x of Object.values(LANGKAHKU)) { expect(x.ke).toMatch(/^\//); expect(`${x.sapa} ${x.kenapa}`).not.toMatch(/gagal|malas|bolos|harus/i); } expect([larut(23), larut(2), larut(4), larut(20)]).toEqual([true, true, false, false]); });
});

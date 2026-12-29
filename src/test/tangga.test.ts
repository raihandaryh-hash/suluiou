import { describe, expect, it } from "vitest";
import { ANAK_TANGGA, BEKAL_DUNIA, BIDANG, PUNCAK } from "@/data/tanggaContent";
import { barisTangga, intiTangga, kelasKini, semester, susunTangga, usulBidang } from "@/lib/tangga";
import { buka, kemas, susunKiriman, type KirimanLembar } from "@/lib/lingkar";
import { susunProposal } from "@/lib/proposalDiri";
import { hariIni } from "@/lib/penanggalan";
const F = { t_puncak: "kampus", t_kelas: "10", t_sejak: "2026-12-30", t_bidang: "kode" };
describe("tangga", () => {
  it("anak kelas 10 di akhir Desember punya lima semester, satu anak tangga tiap semester", () => {
    const t = susunTangga(F, "2026-12-30")!; expect(t.pijak.map((x) => x.kapan.nama)).toEqual(["Kelas 10, semester 2", "Kelas 11, semester 1", "Kelas 11, semester 2", "Kelas 12, semester 1", "Kelas 12, semester 2"]);
    expect(t.pijak[0].kapan.mulai).toBe("Januari 2027"); expect(t.pijak[1].kapan.mulai).toBe("Juli 2027"); expect(t.kini?.ke).toBe(0);
  });
  it("dari SMP waktunya lebih panjang, dari kelas 12 berlanjut sesudah lulus", () => {
    expect(susunTangga({ ...F, t_kelas: "7" }, "2026-08-10")!.pijak[4].kapan.nama).toBe("Kelas 11, semester 2");
    expect(semester(12, "2026-12-30").map((x) => x.nama)).toEqual(["Kelas 12, semester 2", "Sesudah lulus, tahun 1", "Sesudah lulus, tahun 1", "Sesudah lulus, tahun 2", "Sesudah lulus, tahun 2"]);
  });
  it("naik kelas sendiri saat tahun ajaran berganti", () => { expect(kelasKini(F, "2027-08-20")).toBe(11); expect(kelasKini(F, "2031-08-20")).toBe(13); expect(kelasKini({ t_kelas: "x" }, "2027-08-20")).toBe(0); });
  it("yang tertinggal dibagi ulang ke semester yang tersisa", () => { const t = susunTangga({ ...F, t_tahap: "3" }, "2028-01-10")!; expect(t.pijak.map((x) => x.keadaan)).toEqual(["sudah", "sudah", "sudah", "kini", "nanti"]); expect(t.pijak[3].kapan.nama).toBe("Kelas 11, semester 2"); });
  it("puncak tulisan sendiri menang; pilihan yang belum lengkap tidak menghasilkan apa pun", () => { expect(susunTangga({ ...F, t_puncak: "", t_lain: "Bikin pabrik sensor di Garut" }, "2027-01-02")!.puncak).toBe("Bikin pabrik sensor di Garut"); expect(susunTangga({ t_puncak: "kampus" }, "2027-01-02")).toBeNull(); expect(barisTangga({}, "2027-01-02")).toEqual([]); });
  it("ikut ke Proposal Diri dan ke lembar orang tua", async () => {
    const p = susunProposal({ a: {}, b: {}, j: {}, r: { ...F, t_sejak: hariIni() } } as never); expect(p.adaIsi).toBe(true); expect(p.tangga[0]).toContain("Puncaknya: Kuliah di kampus terbaik dunia");
    const k = (await buka(await kemas(susunKiriman(p, "Raka", "ortu", hariIni())))) as KirimanLembar; expect(k.p).toEqual(intiTangga({ ...F, t_sejak: hariIni() }, hariIni())); expect(k.p).toHaveLength(3);
  });
  it("bidang diusulkan dari bekal Jalan Bakti", () => { expect(usulBidang(["Bisa memperbaiki barang", "Halaman, kebun, atau sawah", "Sabar mengajari orang"])).toEqual(["benda", "ajar"]); expect(usulBidang([])).toEqual([]); });
  it("semua bidang lengkap, menyentuh AI, dan semua fakta bersumber", () => {
    for (const b of Object.values(BIDANG)) { expect(b.anak).toHaveLength(ANAK_TANGGA.length); for (const [x, l, u] of b.anak) { expect(x.endsWith(".")).toBe(true); expect(l).toHaveLength(3); expect(u.length).toBeGreaterThan(8); } expect(JSON.stringify(b)).toMatch(/AI|LLM|machine learning/); }
    for (const p of Object.values(PUNCAK)) for (const x of p.fakta) expect(x.u.startsWith("https://") || x.s === "Catatan Sulu").toBe(true);
    for (const x of BEKAL_DUNIA) expect(x.u).toMatch(/^(https:\/\/|\/)/);
  });
});
import { anakku, puncakUntukAI, simpanAnakku } from "@/lib/tangga";
describe("tangga khas", () => {
  const f = { t_puncak: "kampus", t_kelas: "10", t_sejak: "2026-12-30", t_bidang: "jual" }, A = [1, 2, 3, 4, 5].map((n) => ({ bangun: `Karya ${n}`, belajar: ["a", "b", "c"], ulang: "latih" })), g = { ...f, t_ai: simpanAnakku(f, A) };
  it("dipakai untuk puncak dan bidang yang sama, lalu kembali ke tangga umum bila diganti", () => { expect(susunTangga(g, "2026-12-30")!.kini!.bangun).toBe("Karya 1"); expect(anakku({ ...g, t_bidang: "kode" })).toBeNull(); expect(susunTangga({ ...g, t_bidang: "kode" }, "2026-12-30")!.kini!.bangun).not.toBe("Karya 1"); });
  it("simpanan rusak tidak merusak tangga", () => { for (const x of ["{", "null", '{"s":"kampus|jual","a":[{}]}']) expect(susunTangga({ ...f, t_ai: x }, "2026-12-30")!.pijak.length).toBe(5); });
  it("Jalan Bakti menerima puncak dan anak tangga sekarang; kosong bila belum memilih", () => { expect(puncakUntukAI(f, "2026-12-30")).toMatch(/kampus terbaik dunia.*kelas 10/i); expect(puncakUntukAI({}, "2026-12-30")).toBe(""); });
});
import { SUKA, type IdSuka } from "@/data/seratusContent";
import { bidangSuka } from "@/lib/tangga";
it("tiap kesukaan di kampung mengusulkan bidang", () => { for (const s of Object.keys(SUKA) as IdSuka[]) expect(bidangSuka([s]).length).toBeGreaterThan(0); });

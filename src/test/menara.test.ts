import { beforeEach, describe, expect, it } from "vitest";
import { BERKAS } from "@/data/berkasContent";
import { BAB, URUTAN_BAB, type Aku } from "@/data/menaraContent";
import { URUTAN } from "@/data/seratusContent";
import { babKini, babSelesai, bacaJejak, catatDengar, nyalaSuar } from "@/lib/menara";
import { ANGKA, cariRak, csvDaerah, istilah, sebaran } from "@/lib/rakBaca";
import type { Data } from "@/lib/seratus";
import kab from "../../public/data/seratus/kab.json";

const D = kab as unknown as Data, kosong = { janji: 0, kerja: 0, kelasGerak: 0 };
describe("suar di bukit", () => {
  beforeEach(() => localStorage.clear());
  it("gelap saat baru datang, dan menyala penuh hanya bila semua bab dijalani", () => {
    for (const a of Object.keys(URUTAN_BAB) as Aku[]) { expect(nyalaSuar(a, babSelesai(kosong))).toBe(0); expect(babKini(a, babSelesai(kosong))).toBe("dengar"); expect(nyalaSuar(a, new Set(URUTAN_BAB[a]))).toBe(1); expect(babKini(a, new Set(URUTAN_BAB[a]))).toBeNull(); for (const b of URUTAN_BAB[a]) expect(BAB[b]).toBeTruthy(); }
  });
  it("mendengar orang yang sama dua kali tetap satu orang", () => { catatDengar("uang"); catatDengar("uang"); catatDengar("air"); expect(babSelesai(kosong).has("dengar")).toBe(false); catatDengar("lansia"); expect(bacaJejak().dengar).toHaveLength(3); expect(babSelesai(kosong).has("dengar")).toBe(true); });
  it("satu perbuatan membuka 'mengerjakan', dua membuka 'sekali lagi'", () => { expect(babSelesai({ ...kosong, kerja: 1 }).has("lagi")).toBe(false); expect(babSelesai({ ...kosong, kerja: 2 }).has("lagi")).toBe(true); });
});
describe("rumah baca", () => {
  it("tiap orang punya berkas dengan sumber dan batasnya, dan istilahnya ada di kamus", () => { for (const w of URUTAN) { const b = BERKAS[w]; expect(b.bukti.length).toBeGreaterThan(0); for (const x of b.bukti) { expect(x.u).toMatch(/^https?:\/\//); expect(x.batas.length).toBeGreaterThan(10); } for (const i of b.istilah) expect(istilah(i), i).toBeTruthy(); } });
  it("semua angka membawa sumber, dan pencarian menemukan keempat jenis isi", () => { expect(ANGKA.length).toBeGreaterThan(20); expect(ANGKA.every((a) => a.sumber)).toBe(true); expect(new Set(ANGKA.map((a) => a.id)).size).toBe(ANGKA.length); expect(cariRak("stunting").some((x) => x.jenis === "Angka")).toBe(true); expect(cariRak("judi")[0].jenis).toBe("Berkas"); expect(cariRak("gig").some((x) => x.jenis === "Istilah")).toBe(true); expect(cariRak("empati").some((x) => x.jenis === "Skill")).toBe(true); expect(cariRak("zzzz")).toHaveLength(0); });
  it("sebaran menandai daerah pembaca, dan unduhannya memuat 514 daerah", () => { const s = sebaran(D, { kode: "3205" }, "uang")!; expect(s.nama).toBe("Kab. Garut"); expect(s.titik.length).toBe(490); expect(sebaran(D, null, "uang")!.nama).toBe("Indonesia"); expect(sebaran(D, null, "berhenti")!.prov).toBe(true); expect(sebaran(D, null, "judol")).toBeNull(); expect(csvDaerah(D).split("\n")).toHaveLength(515); });
});

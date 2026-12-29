import { describe, expect, it } from "vitest";
import { BEKAL, BEKAL_BIDANG } from "@/data/bekalContent";
import { PINTU, SINGKAT } from "@/data/kenaliPintuContent";
import { kenaliDirimuContent as C } from "@/data/kenaliDirimuContent";
import { SISI, TANYA } from "@/data/satuContent";
import { langkahBekal, usulBekal } from "@/lib/bekal";
import { barisTangga, sulitDariBakti } from "@/lib/tangga";
import { pilihTanya, susunSisi } from "@/lib/sintesis";
const D = "2026-12-30", T = { t_puncak: "usaha", t_kelas: "10", t_sejak: D, t_bidang: "jual" };
describe("bekal", () => {
  it("usul mengikuti anak tangga, lalu yang paling jarang, tanpa yang sudah sering", () => { expect(usulBekal({ komunikasi: "sering", profesionalisme: "sesekali", kerja_sama: "belum_pernah" }, T, D).map((x) => x.id)).toEqual(["profesionalisme", "kerja_sama"]); expect(usulBekal({}, {}, D)).toEqual([]); });
  it("waktu sempit mendapat langkah ringan", () => { expect(langkahBekal("komunikasi", {})).toBe(BEKAL.komunikasi.langkah); expect(langkahBekal("komunikasi", { t_sulit: "waktu" })).toBe(BEKAL.komunikasi.ringan); });
  it("tiap bidang memakai bekal yang ada", () => { for (const x of Object.values(BEKAL_BIDANG).flat()) expect(BEKAL[x]).toBeTruthy(); });
});
describe("kenali dirimu", () => {
  it("pintu dan pertanyaan singkat menunjuk pertanyaan yang ada", () => { const ada = new Set([...C.domains.flatMap((d) => d.prompts.map((p) => p.id)), ...C.achievement.prompts.map((p) => p.id), C.achievement.optional.prompt.id, C.abu.prompt.id, C.growthEdge.gap.id, C.growthEdge.mitigasi.id]); for (const x of [...Object.values(PINTU).flatMap((p) => p.isi), ...Object.keys(SINGKAT)]) expect(ada.has(x), x).toBe(true); for (const p of Object.values(PINTU)) for (const x of p.isi) expect(SINGKAT[x]).toBeTruthy(); });
});
describe("sintesis", () => {
  const m = (r: object = {}, a: object = {}, b: object = {}) => ({ a, b, j: {}, r } as never);
  it("pertanyaannya mengikuti yang sudah ada", () => { const q = (x: never, y: string[] = []) => pilihTanya(susunSisi(x, y, D)); expect(q(m())).toBe("kosong"); expect(q(m({}, { d2_q1: "memperbaiki radio" }))).toBe("diriSaja"); expect(q(m(), ["sumur kering"])).toBe("masalahSaja"); expect(q(m(T))).toBe("tanpaSiapa"); expect(q(m({}, { d2_q1: "memperbaiki radio" }), ["sumur kering"])).toBe("tanpaPuncak"); expect(q(m(T), ["sumur kering"])).toBe("lengkap"); });
  it("yang belum pernah dilakukan tidak ditulis sebagai kebisaan", () => { const x = susunSisi(m({}, {}, { pengalaman: { komunikasi: "sering", kerja_sama: "belum_pernah" }, selected: ["kerja_sama"] }), [], D).find((y) => y.id === "bisa")!; expect(x.isi).toEqual([BEKAL.komunikasi.nama]); });
  it("tiap sisi kosong punya jalan mengisinya", () => { for (const x of Object.values(SISI)) expect(x.ke).toMatch(/^\//); for (const x of Object.values(TANYA)) expect(x.endsWith("?")).toBe(true); });
});
it("keadaan di Jalan Bakti dibawa ke tangga dan tidak ke orang tua", () => { expect(sulitDariBakti(["Masih sekolah", "Harus segera punya penghasilan", "Biaya kuliah berat"])).toEqual(["uang"]); expect(barisTangga({ ...T, t_sulit: "uang" }, D).join(" ")).not.toContain("penghasilan"); });

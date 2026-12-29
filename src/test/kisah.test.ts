import { beforeEach, describe, expect, it } from "vitest";
import { aktif, bacaKisah, berikut, bukaPanggilan, hapusKisah, hitungKerja, kemasPanggilan, simpanKisah, susunBab, tingkat, type Catatan, type Hadang } from "@/lib/kisah";
import { simpanObor } from "@/lib/obor";
import { HADANG } from "@/data/kisahContent";
import { bekalKenali, muatPerjalanan, susunProposal } from "@/lib/proposalDiri";

const h = (id: string, x: Partial<Hadang> = {}): Hadang => ({ id, d: "2026-12-29", j: "hadang", r: "biaya", g: 0, t: HADANG.biaya.t[0], hasil: "tembus", ...x });
const L: Catatan = { id: "l", d: "2026-12-29", j: "lalu", r: "uang", c: ["akal", "jaga"] };
beforeEach(() => localStorage.clear());

describe("kisah", () => {
  it("tangga naik saat tembus, tetap saat sebagian, turun saat belum, dan mengenali puncaknya", () => {
    expect(tingkat([], "biaya")).toBe(0);
    expect(tingkat([h("a")], "biaya")).toBe(1);
    expect(tingkat([h("a"), h("b", { g: 1, hasil: "sebagian" })], "biaya")).toBe(1);
    expect(tingkat([h("a"), h("b", { g: 2, hasil: "belum" })], "biaya")).toBe(1);
    expect(tingkat([h("a"), h("b", { g: 2, hasil: "besar" })], "biaya")).toBe(2);
    expect(tingkat([h("a", { hasil: "belum" })], "biaya")).toBe(0);
    expect(tingkat([h("a", { g: 3 })], "biaya")).toBe(-1);
    expect(tingkat([h("a", { g: 3 })], "takut")).toBe(0);
  });
  it("bab hanya dari yang sungguh ada, dan selalu ada yang berikutnya", async () => {
    let m = await muatPerjalanan(null);
    expect(susunBab(m, [])).toEqual([]); expect(berikut([], [])[0]).toBe("lalu");
    await simpanKisah(L, null); await simpanKisah(h("a", { cerita: "Ternyata ada cicilan." }), null);
    await simpanObor({ id: "o", d: "2026-12-29", siapa: "Nenek", berat: "hp", aksi: "Menemaninya", hasil: "ringan", alat: [] }, null);
    m = await muatPerjalanan(null);
    const K = await bacaKisah(null), B = susunBab(m, K);
    expect(B.map((x) => x.id)).toEqual(["lalu", "hadang", "obor"]); expect(hitungKerja(m, K)).toBe(2);
    expect(B[0].baris[0]).toBe("Waktu uang di rumah nggak cukup, aku cari akal pakai yang ada dan tetap menjaga orang lain.");
    expect(berikut(B, K)[0]).toBe("untuk"); expect(berikut(B, K).length).toBeGreaterThan(2);
    expect(aktif([...K, h("z", { hasil: undefined })])?.id).toBe("z");
  });
  it("kesulitan pribadi tidak ikut ke bekal maupun lembar orang tua, hanya kekuatannya", async () => {
    await simpanKisah(L, null);
    const m = await muatPerjalanan(null), b = bekalKenali(m).join(" ");
    expect(b).toContain("Banyak akal"); expect(b).not.toMatch(/uang/i); expect(JSON.stringify(susunProposal(m))).not.toMatch(/uang di rumah/i);
  });
  it("tantangan yang berjalan tidak menutup bab lain, dan catatan bisa dihapus", async () => {
    await simpanKisah(L, null); await simpanKisah(h("x", { hasil: undefined }), null);
    const m = await muatPerjalanan(null), K = await bacaKisah(null);
    expect(berikut(susunBab(m, K), K)).toContain("obor");
    await hapusKisah("l", null); expect((await bacaKisah(null)).map((x) => x.id)).toEqual(["x"]);
  });
  it("panggilan utuh sampai ke siswa, dan yang rusak ditolak", async () => {
    const p = { v: 1 as const, j: "panggil" as const, id: "x", s: "Rani", n: "Bu Rina", l: "Cepat belajar", c: "", t: HADANG.biaya.t[1], r: "biaya" as const };
    expect(await bukaPanggilan("#" + (await kemasPanggilan(p)))).toEqual(p);
    expect(await bukaPanggilan(await kemasPanggilan({ ...p, n: "" }))).toBeNull();
    expect((await bukaPanggilan(await kemasPanggilan({ ...p, r: "asing" as never })))?.r).toBe("arah");
  });
});

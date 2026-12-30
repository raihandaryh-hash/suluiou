import { beforeEach, describe, expect, it } from "vitest";
import { BISA, HAL, TEKS_HAL, URUTAN_HAL } from "@/data/terlewatContent";
import { SKILL_KATA } from "@/data/kampungContent";
import { URUTAN } from "@/data/seratusContent";
import { bacaTemuan, catatTemuan, jumlahTemuan, orangHal } from "@/lib/terlewat";
describe("yang sering terlewat", () => {
  beforeEach(() => localStorage.clear());
  it("jumlah di kalimat pembuka sama dengan isinya: lima repot, tiga hangat", () => { expect(URUTAN_HAL).toHaveLength(8); expect(URUTAN_HAL.filter((h) => HAL[h].baik)).toHaveLength(3); expect(TEKS_HAL.isi).toContain("delapan"); });
  it("jawaban disimpan, dan membuka lagi tidak menghapusnya", () => { catatTemuan("keran", "ada"); catatTemuan("keran"); catatTemuan("buku"); expect(bacaTemuan()).toEqual({ keran: "ada", buku: "" }); expect(jumlahTemuan(bacaTemuan())).toBe(2); });
  it("simpanan yang rusak tidak merusak halaman", () => { localStorage.setItem("sulu_terlewat", '{"x":"ada","keran":5}'); expect(bacaTemuan()).toEqual({}); localStorage.setItem("sulu_terlewat", "{"); expect(bacaTemuan()).toEqual({}); });
  it("orangnya tetap ada walau siswa tidak menulis apa-apa", () => { expect(orangHal("lampu", "  ")).toBe(HAL.lampu.orang); expect(orangHal("lampu", " Tiangnya  ditabrak ")).toBe(`${HAL.lampu.orang}. Tiangnya ditabrak`); });
  it("setiap warga punya sesuatu yang bisa diajarkan, dengan skill yang dikenal kebun", () => { for (const w of URUTAN) { expect(BISA[w].isi.length).toBeGreaterThan(20); expect(SKILL_KATA[BISA[w].skill]).toBeDefined(); } });
});

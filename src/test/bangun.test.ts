import { describe, expect, it } from "vitest";
import { hariLayar, lamaLayar, umurTujuan, umurWali } from "@/lib/bangun";
import { TEKS_BANGUN } from "@/data/bangunContent";
import { HADANG } from "@/data/kisahContent";
describe("pembuka", () => {
  it("menghitung dari jawaban siswa", () => {
    expect(hariLayar(6)).toBe(91); expect(hariLayar(24)).toBe(365);
    expect(umurTujuan(17)).toBe(25); expect(lamaLayar(6, 17)).toBe("2 tahun"); expect(lamaLayar(7, 17)).toBe("2 tahun 4 bulan"); expect(lamaLayar(3, 21)).toBe("6 bulan");
    expect(umurWali(17, 45)).toEqual({ u: 30, w: 58 }); expect(umurWali(28, 60)).toEqual({ u: 33, w: 65 });
  });
  it("tiap jawaban jujur punya tangganya", () => { for (const x of TEKS_BANGUN.tahanPilihan) expect(HADANG[x.v].t).toHaveLength(4); });
});

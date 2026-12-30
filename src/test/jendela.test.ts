import { describe, expect, it } from "vitest";
import { EROH, SUMBER_EROH } from "@/data/jendelaContent";
import { alurBaru, HARI, laku, rapikanAlur, type Alur, type Laku } from "@/jendela/alur";
import { barisUntuk } from "@/pages/Jendela";
const jalankan = (S: Alur, ...L: Laku[]) => L.reduce(laku, S), ulang = (l: Laku, n: number) => Array.from({ length: n }, () => l);
describe("Jendela: kisah Ma Eroh", () => {
  it("bisa dijalani sampai tamat, dan gelangnya hanya sekali diminta", () => {
    let S = jalankan(alurBaru(), "hutan"); expect(S.a).toBe("kampung");
    S = jalankan(S, "tetangga", "rumah", "suami", "keluar", "sawah", "hutan"); expect(S.a).toBe("hutan"); expect(laku(S, "curug").a).toBe("hutan");
    S = jalankan(S, "jamur", "jamur", "jamur", "curug", ...ulang("ketuk", 16)); expect(S.a).toBe("gelang"); expect(laku(S, "berangkat").a).toBe("gelang");
    S = jalankan(S, "gelang", "berangkat"); let n = S.hari; while (S.a === "tebing") { S = laku(S, "ketuk"); n++; } expect([S.a, n]).toEqual(["rt", HARI]);
    S = jalankan(S, ...ulang("tunjuk", 3), ...ulang("bareng", 16)); expect(S.a).toBe("air"); expect(jalankan(S, "rumahAir", "cangkul").a).toBe("akhir");
  });
  it("simpanan rusak tidak menjatuhkan kisah", () => { expect(rapikanAlur({ a: "x" })).toBeNull(); expect(rapikanAlur(null)).toBeNull(); expect(rapikanAlur({ ...alurBaru(), a: "tebing", hari: 900 })?.hari).toBe(HARI); });
  it("kutipan selalu menyebut siapa yang mengatakannya, dan sumbernya terbuka", () => {
    const B = [...Object.values(EROH.tebing), ...Object.values(EROH.rumah), ...Object.values(EROH.kampung)]; for (const b of B) if (b.t.includes("“")) expect("oleh" in b && b.oleh).toBeTruthy(); for (const [, u] of SUMBER_EROH) expect(u).toMatch(/^https:/);
    expect(barisUntuk({ ...alurBaru(), a: "tebing", hari: 21 }, "ketuk")?.t).toBe(EROH.tebing[21].t);
  });
});

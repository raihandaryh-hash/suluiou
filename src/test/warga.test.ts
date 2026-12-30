import { describe, expect, it } from "vitest";
import { URUTAN } from "@/data/seratusContent";
import { BENANG, benangDari, WARGA } from "@/data/wargaContent";
describe("warga dan benangnya", () => {
  it("tiap warga punya cerita yang berubah dan paling sedikit satu benang", () => { for (const w of URUTAN) { const x = WARGA[w]; expect(new Set([x.janji, x.satu[0], x.dua[0]]).size).toBe(3); expect(x.satu[1].length).toBeGreaterThan(40); expect(benangDari(w).length, w).toBeGreaterThan(0); } expect(new Set(URUTAN.map((w) => WARGA[w].nama)).size).toBe(URUTAN.length); });
  it("semua orang di kampung terhubung satu sama lain", () => { const lihat = new Set([URUTAN[0]]), antre = [URUTAN[0]]; while (antre.length) for (const b of benangDari(antre.pop()!)) for (const x of [b.dari, b.ke]) if (!lihat.has(x)) { lihat.add(x); antre.push(x); } expect(lihat.size).toBe(URUTAN.length); });
  it("benang bersumber punya tautan, dan tidak ada benang kembar", () => { for (const b of BENANG) { expect(b.dari).not.toBe(b.ke); expect(b.lalu).not.toBe(b.isi); if (b.s) expect(b.u).toMatch(/^https:/); } expect(new Set(BENANG.map((b) => b.dari + b.ke)).size).toBe(BENANG.length); });
});

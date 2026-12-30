import { describe, expect, it } from "vitest";
import { BABAK, bagiRegu, ORANG_KELAS } from "@/data/sekaliDatangContent";
describe("sekali datang", () => {
  it("satu kelas terbagi habis, dan kisah yang berat tidak dibagikan otomatis", () => {
    for (let n = 1; n <= 60; n++) { const R = bagiRegu(n); expect(R.reduce((a, r) => a + r.n, 0)).toBe(n); expect(new Set(R.map((r) => r.w)).size).toBe(R.length); expect(Math.max(...R.map((r) => r.n)) - Math.min(...R.map((r) => r.n))).toBeLessThan(2); }
    expect(BABAK.reduce((a, b) => a + b.menit, 0)).toBe(45); for (const w of ["korban", "pinjol", "judol", "nikah", "berhenti", "pulang"] as const) expect(ORANG_KELAS).not.toContain(w);
  });
});

import { expect, it } from "vitest";
import { DASAR_TUMBUH, TUMBUH } from "@/data/tumbuhContent";
it("enam tahun, enam lingkaran yang berbeda, tanpa menyuruh anak memilih pekerjaan", () => {
  expect(Object.keys(TUMBUH)).toEqual(["4", "5", "6", "7", "8", "9"]); expect(new Set(Object.values(TUMBUH).map((x) => x.lingkar)).size).toBe(6);
  for (const x of Object.values(TUMBUH)) { expect(x.langkah.length).toBe(3); expect(JSON.stringify(x)).not.toMatch(/cita-cita|mau jadi apa/i); }
  for (const x of DASAR_TUMBUH) expect(x.u).toMatch(/^https:/);
});

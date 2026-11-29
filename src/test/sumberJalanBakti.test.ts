// Uji sumber Jalan Bakti: tiap rujukan yang dipakai ada di registri dan bertautan, indeks intro sejajar.
import { describe, it, expect } from "vitest";
import { references } from "@/data/references";
import { jalanBaktiContent as C } from "@/data/jalanBaktiContent";

describe("sumber Jalan Bakti tampil di layar", () => {
  it("introCite sejajar dengan paragraf intro", () => {
    expect(C.gerakan3.introCite.length).toBe(C.gerakan3.intro.length);
  });
  it("tiap rujukan yang dipakai ada dan punya URL https", () => {
    const dipakai = [
      ...C.gerakan3.introCite.filter((x): x is string => !!x),
      ...C.klaster.flatMap((k) => k.subTantangan.map((s) => ("detailCite" in s ? (s as { detailCite?: string }).detailCite : undefined))).filter((x): x is string => !!x),
    ];
    expect(dipakai.length).toBe(3);
    for (const id of dipakai) {
      const r = references.find((x) => x.id === id);
      expect(r, id).toBeTruthy();
      expect(r?.url, id).toMatch(/^https:\/\//);
    }
  });
});

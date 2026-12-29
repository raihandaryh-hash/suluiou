import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { UJUNG, type IdUjung } from "@/data/ujungContent";
import { ambilHal, bacaHal, lepasHal } from "@/lib/hal";
const DI: Record<IdUjung, string> = { insight: "Insight", compass: "Compass", skill: "SkillMap", berkas: "Berkas", tirai: "Tirai", kamus: "Glossary", program: "Programs" };
describe("ujung halaman bacaan (INTENT_KANON butir 9)", () => {
  beforeEach(() => localStorage.clear());
  it("tiap halaman bacaan berakhir di satu perbuatan", () => { for (const [k, f] of Object.entries(DI)) expect(readFileSync(`src/pages/${f}.tsx`, "utf8")).toContain(`<Ujung di="${k}"`); });
  it("perbuatan ditawarkan sebelum bacaan berikutnya", () => { for (const [f, l] of [["Berkas", "to={`/baca/${lanjut}`} className={cn(tinta, \"block"], ["Tirai", "to={`/tirai/${lanjut}`}"]]) { const s = readFileSync(`src/pages/${f}.tsx`, "utf8"); expect(s.indexOf("<Ujung ")).toBeLessThan(s.indexOf(l)); expect(s.indexOf(l)).toBeGreaterThan(0); } });
  it("tiga ukuran berbeda di tiap halaman, dan hanya satu yang dipegang", () => { for (const x of Object.values(UJUNG)) expect(new Set(Object.values(x)).size).toBe(3); ambilHal("satu", "2026-12-30"); ambilHal("dua", "2026-12-30"); expect(bacaHal()?.h).toBe("dua"); lepasHal(); expect(bacaHal()).toBeNull(); });
});

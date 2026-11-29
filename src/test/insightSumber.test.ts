import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tautanPerSumber } from "@/data/tautanSumber";

// Kunci tautanPerSumber dicari persis sebagai nilai source/badge (string berkutip) di berkas konten Insight.
const konten = readFileSync("src/data/insightContent.ts", "utf8");

function adaSebagaiNilai(kunci: string): boolean {
  const mentah = [`'${kunci.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`, `"${kunci.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`, `'${kunci}'`];
  // Teks bisa memuat tanda kutip ganda di dalam string berkutip tunggal.
  return mentah.some((m) => konten.includes(m));
}

describe("insightContent dan tautanSumber", () => {
  it("tiap kunci tautanPerSumber muncul persis sebagai nilai source di insightContent.ts", () => {
    const tanpaPasangan = Object.keys(tautanPerSumber).filter((k) => !adaSebagaiNilai(k));
    expect(tanpaPasangan).toEqual([]);
  });
  it("tiap URL tautanPerSumber berawalan https dan tiap kunci punya tautan", () => {
    for (const [kunci, urls] of Object.entries(tautanPerSumber)) {
      expect(urls.length, kunci).toBeGreaterThan(0);
      for (const u of urls) expect(u, kunci).toMatch(/^https:\/\//);
    }
  });
});

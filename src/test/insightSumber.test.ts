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

// Koreksi 29 Nov 2026: tabel primer BPS (Proyeksi 2020-2050 Hasil SP2020, Tabel 1.2) menempatkan rasio ketergantungan
// terendah pada 2020 dan menutup jendela (di atas 50) pada 2041. Angka "puncak 2030" dan "201 juta / 294 juta" tidak boleh kembali.
describe("bonus demografi satu versi di seluruh Sulu", () => {
  const berkas = [
    "src/data/insightContent.ts",
    "src/data/mukadimahBabakContent.ts",
    "src/data/glossaryContent.ts",
    "src/data/macroContext.ts",
    "supabase/functions/generate-projection/index.ts",
  ];
  for (const f of berkas) {
    it(`${f} tidak menyebut 2030 sebagai puncak, dan tidak memakai 201 atau 294 juta`, () => {
      const teks = readFileSync(f, "utf8").split("\n").filter((b) => !b.trim().startsWith("//")).join("\n");
      expect(teks).not.toMatch(/puncak bonus demografi[^.\n]{0,40}2030|2030[^.\n]{0,60}puncak bonus demografi|Puncak bonus demografi: 20/i);
      expect(teks).not.toMatch(/\b201 juta\b|\b294 juta\b/);
    });
  }
});

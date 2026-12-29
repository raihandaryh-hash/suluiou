import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MUSIM, TAHUN, URUTAN_MUSIM } from "@/data/tahunGuruContent";
import type { Momen } from "@/lib/bahanBK";
import { KAL } from "@/lib/penanggalan";
describe("setahun Guru BK", () => {
  it("tiap musim cerita punya tanggalnya di kalender, tahun ini dan tahun-tahun berikutnya", () => { for (const T of [2026, 2027, 2028]) { const M = KAL.semuaM("bk", T) as Momen[]; expect(M.map((m) => m.id)).toEqual(URUTAN_MUSIM.map((k) => `bk${k}`)); for (let i = 1; i < M.length; i++) expect(M[i].mulai > M[i - 1].mulai).toBe(true); } });
  it("dua pilihan dengan akibat berbeda, dan satu hal nyata untuk dikerjakan", () => { for (const k of URUTAN_MUSIM) { const x = MUSIM[k]; expect(x.pilih[0][1]).not.toBe(x.pilih[1][1]); expect(x.kerja.length).toBeGreaterThan(30); expect(x.tombol[1]).toMatch(/^[#/]/); } expect(TAHUN.akhirIsi(8)).not.toBe(TAHUN.akhirIsi(0)); });
  it("tujuan di halaman yang sama memang ada", () => { const H = readFileSync("src/pages/GuruBK.tsx", "utf8"); for (const k of URUTAN_MUSIM) { const t = MUSIM[k].tombol[1]; if (t.startsWith("#")) expect(H).toContain(`id="${t.slice(1)}"`); } });
});
describe("suara kampung", () => { it("hanya bunyi alam: tidak ada pembangkit nada atau berkas musik", () => { const s = readFileSync("src/kampung/suara.ts", "utf8"); expect(s).not.toMatch(/createOscillator|OscillatorNode|\.mp3|\.ogg|\.wav/); }); });

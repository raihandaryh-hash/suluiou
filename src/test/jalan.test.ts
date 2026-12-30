import { describe, expect, it } from "vitest";
import LETAK from "@/jalan/gambar.json";
import { AKHIR, HAL_X, LOKASI_X, ORANG_X, susunLatar, SUNGAI_X } from "@/jalan/letak";
import { BABAK, bagiRegu, ORANG_KELAS } from "@/data/sekaliDatangContent";
import { URUTAN_HAL } from "@/data/terlewatContent";
import { RUPA } from "@/kampung/rupa";
import { WAJAH } from "@/data/seratusContent";
const L = LETAK as unknown as Record<string, number[]>;
describe("jalan kampung", () => {
  it("setiap warga, tempat, hal kecil, dan benda punya gambar dan letak", () => {
    for (const w of Object.keys(WAJAH)) { expect(L[`orang_${w}`]).toBeTruthy(); expect(ORANG_X[w as keyof typeof ORANG_X]).toBeGreaterThan(0); }
    for (const h of URUTAN_HAL) { expect(L[`hal_${h}`]).toBeTruthy(); expect(HAL_X[h]).toBeTruthy(); } for (const r of RUPA) expect(L[`rupa_${r}`]).toBeTruthy();
    for (const gaya of ["biasa", "gonjong", "joglo", "julang", "panggung", "honai", "menara"] as const) for (const balai of [true, false]) for (const b of susunLatar({ gaya, balai, pesisir: true, kota: false })) expect(L[b.n], b.n).toBeTruthy();
  });
  it("orangnya tidak bertumpuk dan tidak berdiri di sungai", () => {
    const X = Object.values(ORANG_X).sort((a, b) => a - b); X.forEach((x, i) => { if (i) expect(x - X[i - 1]).toBeGreaterThan(80); expect(Math.abs(x - SUNGAI_X)).toBeGreaterThan(70); expect(x).toBeLessThan(AKHIR); }); expect(Math.max(...Object.values(LOKASI_X))).toBeLessThan(AKHIR);
  });
  it("satu kelas terbagi habis, dan kisah yang berat tidak dibagikan otomatis", () => {
    for (let n = 1; n <= 60; n++) { const R = bagiRegu(n); expect(R.reduce((a, r) => a + r.n, 0)).toBe(n); expect(new Set(R.map((r) => r.w)).size).toBe(R.length); expect(Math.max(...R.map((r) => r.n)) - Math.min(...R.map((r) => r.n))).toBeLessThan(2); }
    expect(BABAK.reduce((a, b) => a + b.menit, 0)).toBe(45); for (const w of ["korban", "pinjol", "judol", "nikah", "berhenti", "pulang"] as const) expect(ORANG_KELAS).not.toContain(w);
  });
});

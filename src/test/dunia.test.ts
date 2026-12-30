import { describe, expect, it } from "vitest";
import ATLAS from "@/dunia/dunia.json";
import { bawaan, duniaBaru, HARGA, kayuDekat, rapikanDunia, selesai, terap, TUGAS, URUTAN_TUGAS, type Dunia, type IdTugas } from "@/dunia/aturan";
import { susunBenda, LOKASI, ORANG } from "@/dunia/letak";
import { RUPA } from "@/kampung/rupa";
const A = ATLAS as unknown as Record<string, number[]>;
const kerjakan = (D: Dunia, t: IdTugas): Dunia => { while (!selesai(D, t)) { const b = D.barang.find((x) => x.j === TUGAS[t].butuh[0] && !x.oleh); if (!b) return D; D = terap(D, { k: "ambil", id: b.id, p: "a" }); D = terap(D, { k: "setor", id: b.id, p: "a", t }); } return D; };
describe("dunia kampung", () => {
  it("bahan awal tidak cukup untuk semua, tetapi tiap urutan bisa sampai selesai", () => {
    const D0 = duniaBaru(), langsung = URUTAN_TUGAS.filter((t) => D0.barang.filter((b) => b.j === TUGAS[t].butuh[0]).length >= TUGAS[t].butuh[1]); expect(langsung.length).toBeGreaterThan(2); expect(langsung.length).toBeLessThan(URUTAN_TUGAS.length);
    for (const awal of langsung) { let D = kerjakan(D0, awal); for (let i = 0; i < 9; i++) for (const t of URUTAN_TUGAS) if (D.barang.filter((b) => b.j === TUGAS[t].butuh[0]).length + D.isi[t] >= TUGAS[t].butuh[1]) D = kerjakan(D, t); expect(D.urut.length, awal).toBe(URUTAN_TUGAS.length); expect(D.urut[0]).toBe(awal); }
  });
  it("tidak pernah buntu walau semua kayu dihabiskan untuk membangun", () => {
    let D = duniaBaru(); for (let i = 0; i < 9; i++) { const K = D.barang.filter((b) => b.j === "kayu").slice(0, HARGA).map((b) => b.id); if (K.length === HARGA) D = terap(D, { k: "bangun", id: `x${i}`, p: "a", r: "saung", x: i * 2 - 8, z: 0, pakai: K }); }
    expect(D.bangun.length).toBeGreaterThan(1); for (let h = 2; h < 9; h++) { D = terap(D, { k: "pagi", h }); for (const t of URUTAN_TUGAS) if (D.barang.filter((b) => b.j === TUGAS[t].butuh[0]).length + D.isi[t] >= TUGAS[t].butuh[1]) D = kerjakan(D, t); } expect(D.urut.length).toBe(URUTAN_TUGAS.length);
  });
  it("dua orang berebut satu barang: hasilnya sama di semua HP, apa pun urutan datangnya", () => {
    const D = duniaBaru(), id = D.barang[0].id, a = { k: "ambil", id, p: "a" } as const, b = { k: "ambil", id, p: "b" } as const; expect(bawaan(terap(terap(D, a), b), "a")?.id).toBe(id); expect(bawaan(terap(terap(D, b), a), "a")?.id).toBe(id);
  });
  it("kiriman yang aneh tidak merusak dunia", () => {
    const D = duniaBaru(); expect(terap(D, { k: "setor", id: "x", p: "a", t: "sumur" })).toBe(D); expect(terap(D, { k: "taruh", id: D.barang[0].id, p: "a", x: NaN, z: 0 })).toBe(D); expect(terap(D, { k: "bangun", id: "q", p: "a", r: "saung", x: 0, z: 0, pakai: ["1", "2", "3"] })).toBe(D); expect(rapikanDunia({ barang: "x" })).toBeNull(); expect(rapikanDunia(D)).toBe(D); expect(kayuDekat(D, "a", 0, 0)).toHaveLength(0);
  });
  it("semua gambar ada dan tidak ada orang di dalam bangunan", () => {
    for (const r of RUPA) expect(A[`rupa_${r}`]).toBeTruthy(); for (const t of URUTAN_TUGAS) if (TUGAS[t].jadi) expect(A[TUGAS[t].jadi], t).toBeTruthy(); for (const j of ["kayu", "batu", "buku", "sayur", "sampah", "bibit", "tiang"]) expect(A[`b_${j}`]).toBeTruthy();
    for (const gaya of ["biasa", "joglo", "gonjong"] as const) { const B = susunBenda({ gaya, balai: false, kota: false, pesisir: true }); for (const b of B) expect(A[b[0]], b[0]).toBeTruthy(); for (const [w, [x, z]] of [...Object.entries(ORANG), ...URUTAN_TUGAS.map((t) => [t, TUGAS[t].di] as const), ...duniaBaru().barang.map((b) => [b.id + b.j, [b.x, b.z]] as const)]) for (const b of B) if (b[3]) expect(Math.abs(b[1] - x) > b[3] || Math.abs(b[2] - z) > b[4], `${w} di ${b[0]}`).toBe(true); } expect(Object.keys(LOKASI)).toHaveLength(8);
  });
});

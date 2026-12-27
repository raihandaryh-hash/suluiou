// Uji aturan kunci umur Tonggak 2a (manifest v0.6 A.3, A.9; §6.1).
import { describe, it, expect } from "vitest";
import { putuskanTulisan, type MetaUmur } from "../../supabase/functions/_shared/umur";

const t0 = new Date("2026-11-12T08:00:00Z");
const nanti = (ms: number) => new Date(t0.getTime() + ms);

describe("kunci umur", () => {
  it("tulisan pertama bebas lalu terkunci", () => {
    const h = putuskanTulisan({}, { peran: "umum", menyatakan18: true }, t0);
    expect(h.ok && h.meta.dewasa && h.meta.umur_terkunci && h.meta.umur_sumber === "diri").toBe(true);
  });
  it("siswa selalu di bawah 18 walau mencentang 18+", () => {
    const h = putuskanTulisan({}, { peran: "siswa", jenjang: "kelas_12", menyatakan18: true }, t0);
    expect(h.ok && h.meta.dewasa).toBe(false);
  });
  it("boleh diubah sendiri kapan saja, ke arah mana pun, tanpa tanda atau kunci tersisa", () => {
    for (const awal of [{}, { dewasa: false, umur_terkunci: true, umur_sumber: "aktivasi_peserta", umur_ditulis_pada: t0.toISOString() }] as MetaUmur[]) {
      const a = putuskanTulisan(awal, { peran: "siswa", menyatakan18: false }, t0);
      if (!a.ok) throw new Error();
      const b = putuskanTulisan(a.meta, { peran: "umum", menyatakan18: true }, nanti(3_600_000));
      if (!b.ok) throw new Error();
      expect(b.meta.dewasa && b.meta.peran === "umum").toBe(true);
      expect("asesmen_perlu_cek" in b.meta).toBe(false);
      const k = putuskanTulisan(b.meta, { peran: "siswa", menyatakan18: false }, nanti(7_200_000));
      expect(k.ok && k.meta.dewasa).toBe(false);
    }
  });
  it("peran tidak dikenal ditolak", () => {
    expect(putuskanTulisan({}, { peran: "admin" as never, menyatakan18: true }, t0)).toEqual({ ok: false, alasan: "peran_tidak_dikenal" });
  });
});

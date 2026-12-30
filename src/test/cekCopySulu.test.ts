import { describe, expect, it } from "vitest";
import { periksaBaris } from "../../skrip/cek-copy-sulu.mjs";

const kini = new Date("2026-12-30T00:00:00Z");
const periksa = (baris: string): string[] => periksaBaris(baris, kini);

describe("pemeriksa tulisan Sulu", () => {
  it("jadwal yang sudah lewat di teks biasa tetap ditolak", () => {
    expect(periksa('  isi: "Pendaftaran dibuka Mei–Juni 2026.",')).toHaveLength(1);
    expect(periksa('  isi: "Daftar sebelum Maret 2026", u: "https://contoh.id",')).toHaveLength(1);
    expect(periksa('  isi: "Pendaftaran dibuka Mei 2026.", sumber: [["Kompas, jadwal pendaftaran, 3 Mei 2026", "https://contoh.id"]],')).toHaveLength(1);
  });
  it("tanggal terbit di label sumber bukan jadwal", () => {
    expect(periksa('  sumber: [["Kompas, jadwal pendaftaran, 3 Mei 2026", "https://contoh.id"]],')).toEqual([]);
    expect(periksa('  { t: "Batas daftar menurut BPS, Maret 2026.", u: "https://contoh.id" },')).toEqual([]);
    expect(periksa("  { id: 'a', label: 'Jadwal resmi, rilis Maret 2026', url: 'https://contoh.id' },")).toEqual([]);
  });
  it("jadwal yang belum lewat boleh tampil, dan teks draf tetap ditolak", () => {
    expect(periksa('  isi: "Pendaftaran dibuka Januari 2027.",')).toEqual([]);
    expect(periksa('  isi: "DRAF: halo",')).toHaveLength(1);
  });
});

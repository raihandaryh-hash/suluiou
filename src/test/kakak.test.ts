import { describe, expect, it } from "vitest";
import { PERTEMUAN } from "@/data/kakakContent";
import { SUKA, URUTAN, WAJAH } from "@/data/seratusContent";
import { TOKOH } from "@/kampung/adegan";
import { jamTotal, laporanKakak, type BukuKakak } from "@/lib/kakak";
import { kodeBaru, kodeSah } from "@/lib/kampungBersama";
import { angka, hitungWarga, judolDari, type Data } from "@/lib/seratus";
import kab from "../../public/data/seratus/kab.json";

const D = kab as unknown as Data;
const buku: BukuKakak = { kode: "ABC234", nama: "XI IPS 2", tempat: "", jumlah: 30, catat: {} };
describe("kakak kampung", () => {
  it("kode kelas selalu sah dan tulisan bebas ditolak", () => {
    for (let i = 0; i < 200; i++) { const k = kodeBaru(); expect(kodeSah(k)).toBe(k); }
    expect(kodeSah(" abc234 ")).toBe("ABC234"); expect(kodeSah("kelas pak budi")).toBe(""); expect(kodeSah("ABC10O")).toBe("");
  });
  it("laporan hanya memuat yang dicatat dan jamnya dijumlahkan apa adanya", () => {
    expect(laporanKakak(buku, null)).toBe("");
    const b = { ...buku, catat: { dengar: { d: "2026-12-10", jam: 1.5, hadir: 28, c: "Ramai." }, datang: { d: "2026-12-03", jam: 0.75, hadir: 30, c: "" } } }, x = laporanKakak(b, [{ w: "judol", rupa: "lapangan", n: 3 }] as never);
    expect(jamTotal(b)).toBe(2.25); expect(x).toContain(`2 dari ${PERTEMUAN.length} pertemuan`);
    expect(x.indexOf(PERTEMUAN[0].judul)).toBeLessThan(x.indexOf(PERTEMUAN[1].judul)); expect(x).toContain("3 kali"); expect(x).not.toContain(PERTEMUAN[2].judul);
  });
});
describe("judi dan pinjaman online", () => {
  it("angkanya memakai wilayah yang benar-benar punya data", () => {
    expect(judolDari(D, { kode: "3215" })).toMatchObject({ di: "Kab. Karawang" }); expect(judolDari(D, { kode: "3205" }).di).toBe("Jawa Barat"); expect(judolDari(D, { kode: "1101" }).di).toBe("Indonesia");
    expect(Math.round(judolDari(D, { kode: "3215" }).n)).toBe(7); expect(angka(D, { kode: "3201" }, "judol")).toContain("6 dari 100");
    expect(hitungWarga(D, { kode: "3205" }).warga.judol).toBe(5);
  });
  it("tiap orang punya tokoh dan ide untuk semua kesukaan", () => { for (const w of URUTAN) { expect(TOKOH[w]).toBeTruthy(); for (const s of Object.keys(SUKA)) expect(WAJAH[w].ide[s as keyof typeof SUKA]).toHaveLength(2); } expect(URUTAN).toHaveLength(Object.keys(WAJAH).length); });
});

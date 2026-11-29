import { describe, expect, it } from "vitest";
import { buangKlaimDitarik } from "./klaimDitarik";
import { tautanPerSumber, tautanPerSimpul } from "./tautanSumber";
import { readFileSync } from "node:fs";

describe("klaim ditarik", () => {
  it("membuang butir guru madrasah 16.223 dan menyisakan lainnya", () => {
    const hasil = buangKlaimDitarik(["Kekurangan 16.223 guru madrasah di Jawa Barat", "13.005 pesantren"]);
    expect(hasil).toEqual(["13.005 pesantren"]);
  });
});

describe("tautan sumber", () => {
  it("semua tautan https dan tidak kosong", () => {
    const semua = [...Object.values(tautanPerSumber), ...Object.values(tautanPerSimpul)].flat();
    expect(semua.length).toBeGreaterThan(20);
    for (const u of semua) expect(u).toMatch(/^https?:\/\//);
  });
  it("tiap kunci teks sumber masih ada di berkas konten (tautan tidak basi)", () => {
    const konten = ["insightContent.ts"].map((f) => readFileSync(`src/data/${f}`, "utf8")).join("\n");
    const basi = Object.keys(tautanPerSumber).filter((k) => !konten.includes(k.replace(/'/g, "\\'")) && !konten.includes(k));
    expect(basi).toEqual([]);
  });
});

describe("lapis rujukan hidup", () => {
  it("tiap sumber bertanggal cek punya tautan", async () => {
    const { dicekPerSumber, dicekUntuk } = await import("./tautanSumber");
    const tanpaTautan = Object.keys(dicekPerSumber).filter((k) => !tautanPerSumber[k]);
    expect(tanpaTautan).toEqual([]);
    expect(dicekUntuk("BPS Sakernas Agustus 2024")).toBe("Nov 2026");
    expect(dicekUntuk("Executive Workshop SEVIMA, Jakarta, 12 Februari 2026")).toBe("");
  });
});

// Insight 29 Nov 2026 (riset sumber gelombang 2): klaim yang tidak ditemukan sumbernya atau sudah usang tidak boleh kembali.
describe("klaim Insight yang ditarik atau dibetulkan", () => {
  const teks = ["insightContent.ts", "glossaryContent.ts", "references.ts", "macroContext.ts", "skillMapContent.ts", "mukadimahBabakContent.ts"]
    .map((f) => readFileSync(`src/data/${f}`, "utf8"))
    .join("\n")
    .split("\n")
    .filter((b) => !b.trim().startsWith("//"))
    .join("\n");
  const ditarik: Array<[RegExp, string]> = [
    [/35,77/, "rincian gender NEET tidak ditemukan di sumber"],
    [/7,2 juta pekerja lepas/, "7,2 juta adalah jumlah penganggur, bukan pekerja lepas"],
    [/1:30\.000\+/, "acuan WHO untuk psikiater, bukan rasio psikolog"],
    [/Tanjung Uncang|299 penolakan|Fardi/, "kisah tanpa sumber yang bisa dilacak, atau bukan kisah Indonesia"],
    [/nol panggilan/, "Putri sempat dipanggil wawancara dan psikotes"],
    [/484\.737|60,8%/, "angka guru madrasah 2024 sudah usang"],
    [/Kurang dari 20% lulusan ekonomi syariah/, "tidak ditemukan di KNEKS"],
    [/16,89%/, "tidak ditemukan"],
    [/Rp ?2-2,5 juta|Rp2 sampai 2,5 juta/, "tidak bersumber; diganti upah BPS usia 20-24"],
    [/1,7 juta posisi admin di Indonesia/, "angka ILO itu untuk Filipina"],
    [/±72\.000/, "tidak terkonfirmasi"],
    [/turun 20% sejak 2024|12,42%|9,47%|World Bank Indonesia 2024; ISEAS|1:570|242 ribu/, "angka lama yang sudah diganti sumber primer"],
    [/naik dari 23–25%/, "dua angka HVC memakai metode berbeda"],
  ];
  for (const [pola, alasan] of ditarik) it(`${pola} tidak kembali (${alasan})`, () => expect(teks).not.toMatch(pola));
});

// Urutan orang dan tempat di sepanjang jalan, dari rumah siswa sampai suar. Satuannya titik gambar.
import type { IdHal } from "@/data/terlewatContent";
import type { IdLokasi, IdTokoh } from "@/kampung/adegan";
import type { Bentang } from "@/kampung/gaya";

export const RUMAH_X = 130, KEBUN_X = 330, SUNGAI_X = 560, AKHIR = 4100, WARUNG_X = 1915;
export const ORANG_X: Record<IdTokoh, number> = { lain: 218, air: 458, lansia: 700, korban: 902, difabel: 1090, nikah: 1520, pinjol: 1700, uang: 1945, jalanan: 2090, kerja: 2520, gizi: 2790, berhenti: 3000, judol: 3110, pulang: 3310, bencana: 3530 };
export const LOKASI_X: Record<IdLokasi, number> = { masjid: 1190, baca: 1398, penunjuk: 1800, angkot: 2215, sekolah: 2420, posyandu: 2740, ronda: 3065, menara: 3930 };
export const HAL_X: Record<IdHal, [number, number]> = { sampah: [520, 20], keran: [800, -8], kendi: [985, 14], buku: [1462, -8], sayur: [2016, 13], lampu: [2890, -10], jemur: [3215, 14], bibit: [3420, -8] };
/** Bentuk ragi tiap orang: jumlah kelopak, dalamnya lekuk, jarak bingkai, dan susunan warnanya. */
export const MOTIF: Record<string, [number, number, number, number]> = { aku: [2, 1.4, 6, 2], air: [2, 2.2, 7, 1], lansia: [4, 1.2, 6, 2], korban: [1, 2, 8, 1], difabel: [3, 1.6, 6, 1], nikah: [2, 2.6, 6, 0], pinjol: [4, 2, 8, 0], uang: [3, 2.2, 7, 0], jalanan: [1, 1.2, 6, 2], kerja: [2, 1.8, 9, 3], gizi: [4, 1.6, 7, 3], berhenti: [3, 1.2, 9, 1], judol: [1, 2.6, 7, 0], pulang: [2, 1, 8, 2], bencana: [4, 2.4, 6, 3] };
export interface Benda { n: string; x: number; y: number; goyang?: boolean; lampu?: [number, number] }
export function susunLatar(b: Bentang): Benda[] {
  const B: Benda[] = [], r = (i: number, x: number) => B.push({ n: b.gaya === "biasa" || b.kota ? `rumah${i}` : `rumah_${b.gaya}`, x, y: -24, lampu: [18, 30] }), t = (n: string, x: number, y = -30) => B.push({ n, x, y, goyang: true });
  t("kelapa", 26); t("rindang", 236, -34); t("kelapa2", 424); t("kelapa", 640); t("rindang2", 838, -34); t("pisang", 960); t("rindang", 1010, -36); t("rindang2", 1310, -36); t("kelapa", 1606); t("rindang", 1822, -36); t("pisang", 1652); t("kelapa2", 2052); t("rindang", 2296, -36); t("rindang2", 2600, -36); t("kelapa", 2660); t("rindang", 2850, -36); t("kelapa2", 2950); t("pisang", 3170); t("rindang", 3390, -36); t("kelapa", 3480); t("kelapa2", 3640); t("rindang2", 3720, -34); t("rindang", 3800, -36); t("kelapa", 4060);
  B.push({ n: "rumahku", x: RUMAH_X, y: -24, lampu: [18, 30] }); B.push({ n: "jamban", x: 494, y: -20 }); r(1, 726); r(2, 902); r(3, 1545); r(4, 1712); r(5, 2610); r(0, 3300); r(1, 3560);
  if (b.balai) B.push({ n: `balai_${b.gaya}`, x: LOKASI_X.masjid, y: -26, lampu: [0, 40] }); else B.push({ n: "masjid", x: LOKASI_X.masjid, y: -26, lampu: [0, 40] });
  B.push({ n: "baca", x: LOKASI_X.baca, y: -24, lampu: [18, 30] }, { n: "penunjuk", x: LOKASI_X.penunjuk, y: -8 }, { n: "warung", x: WARUNG_X, y: -20 }, { n: "angkot", x: LOKASI_X.angkot, y: -8, lampu: [30, 18] }, { n: "sekolah", x: LOKASI_X.sekolah, y: -26, lampu: [-20, 34] }, { n: "posyandu", x: LOKASI_X.posyandu, y: -24, lampu: [18, 30] }, { n: "ronda", x: LOKASI_X.ronda, y: -18, lampu: [0, 34] }, { n: "menara", x: LOKASI_X.menara, y: -12 }, { n: "jemuran", x: 1622, y: -18 }, { n: "bangku", x: 664, y: 14 });
  for (const x of [252, 266 + 128]) B.push({ n: "pagar", x, y: -10 }); for (const x of [180, 1640, 2360, 3340]) B.push({ n: "ayam", x, y: 11 }); if (b.pesisir) B.push({ n: "perahu", x: 3650, y: -16 });
  return B.sort((p, q) => p.y - q.y);
}

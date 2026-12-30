// Peta dunia kampung: tempat yang sama dengan model aslinya, direnggangkan supaya ada ruang berjalan. Satuan: langkah.
import type { IdHal } from "@/data/terlewatContent";
import type { IdLokasi, IdTokoh } from "@/kampung/adegan";
import type { Bentang } from "@/kampung/gaya";
export type T2 = [number, number];
const K = 1.55, k = (x: number, z: number): T2 => [x * K, z * K];
export const JARI = 22, RUMAH: T2 = k(-7.6, 2.6), PINTU: T2 = [RUMAH[0] + 0.4, RUMAH[1] + 3], KEBUN: T2 = k(-6.9, -2.2), JEMBATAN: T2 = k(-1.9, 6.45);
export const SUNGAI: T2[] = [k(-15.4, 6.2), k(-10.5, 7.2), k(-6, 5.8), k(-1.9, 6.45), k(3, 9), k(6, 12), k(7.6, 15.4)], JALAN: T2[] = [k(-15, -1.1), k(-8, 0.3), k(-2.5, 1.2), k(3, 0.4), k(8, 1.4), k(15, 0.4)], JALAN2: T2[] = [k(0.2, 0.9), k(0.9, -4), k(-0.2, -8.4), k(0.6, -10.6)], JALAN3: T2[] = [k(-1.4, 1.2), k(-1.7, 3.6), k(-1.9, 6.45), k(-2.1, 8.6), k(-3.4, 10)], JALAN4: T2[] = [k(7.4, 1.2), k(7, 4), k(7.6, 7), k(9.2, 9.4)];
export const ORANG: Record<IdTokoh, T2> = { lain: k(-0.7, 2.9), uang: k(4.4, -1.9), lansia: k(-3.4, 4), berhenti: k(9.6, 3.7), gizi: k(8.7, -3), air: k(-9.8, 5), difabel: k(-1.6, -2.3), nikah: k(0.6, 4.9), kerja: k(6.6, 0.1), judol: k(10.8, -0.6), pinjol: k(3.6, 5.3), jalanan: k(2.4, -0.9), korban: k(-5.2, 8.9), pulang: k(12.4, 2.3), bencana: k(6.2, 7.9) };
export const LOKASI: Record<IdLokasi, T2> = { masjid: k(-2.8, -5.5), sekolah: k(6.4, -8.2), ronda: k(11.4, 4.2), posyandu: k(10, -5.2), penunjuk: k(1.7, 1.9), menara: k(0.6, -12.4), baca: k(2.7, 3), angkot: k(-12.2, -0.4) };
const H: Record<IdHal, T2> = { sampah: k(-7.6, 6.2), keran: k(-4.9, 1.9), lampu: k(8.8, 5), jemur: k(10.2, 7.8), buku: k(1.1, 4), sayur: k(6.4, -2.9), kendi: k(-1, 9.6), bibit: k(11.6, 6.6) };
export const HAL_DI = H;
/** [gambar, x, z, setengah lebar, setengah dalam]. Ukuran nol: tidak menghalangi. */
export type Benda = [string, number, number, number, number];
export function susunBenda(b: Bentang): Benda[] {
  const B: Benda[] = [], a = (n: string, p: T2, w = 1.6, d = 1.35) => B.push([n, p[0], p[1], w, d]), rmh = (i: number, x: number, z: number) => a(b.gaya === "biasa" || b.kota ? `rumah${i}` : `rumah_${b.gaya}`, k(x, z));
  a("rumahku", RUMAH, 1.7); a("baca", LOKASI.baca); a(b.balai ? `balai_${b.gaya}` : "masjid", LOKASI.masjid, 2.9, 2.3); a("sekolah", LOKASI.sekolah, 3.5, 1.7); a("warung", k(4.4, -3.3), 1.4, 1); a("posyandu", LOKASI.posyandu, 1.7); a("ronda", LOKASI.ronda, 1.3, 1); a("menara", LOKASI.menara, 1.7, 1.5); a("angkot", LOKASI.angkot, 1.4, 0.8); a("penunjuk", LOKASI.penunjuk, 0.3, 0.2);
  rmh(1, -11.2, 2.4); rmh(3, -4.2, 2.4); rmh(4, 6.2, 5.4); rmh(5, 4, -6.3); rmh(0, 12.6, -2.6); rmh(2, 9.6, 6.9); rmh(5, -11.4, 10); rmh(1, -6.2, 10.8); rmh(0, 0.9, 11.6); a("jamban", k(-9.7, 7), 0.6, 0.5); a("jemuran", k(-9.4, 3.2), 1, 0.1); a("jemuran", k(3.2, 6.5), 1, 0.1); a("tong", [-8.4, 6.1], 0.35, 0.3);
  const poh = (n: string, L: T2[]) => L.forEach(([x, z]) => a(n, k(x, z), 0.3, 0.25));
  poh("kelapa", [[-13.4, -4.4], [13.2, 5.6], [-13, 3.8], [8.4, 11], [-3.4, 13]]); poh("kelapa2", [[7.6, -11.6], [-8.6, 12.6], [12.6, -7.6]]); poh("rindang", [[0.7, -3.4], [-13.2, 7.9], [10.6, -10], [-5.6, -8.6], [3.4, -9.6], [-3.6, 11.9]]); poh("rindang2", [[13.4, -0.4], [2.4, 9.9], [-0.8, -9.8], [-9.6, -6.2], [4.2, 1.9]]); poh("pisang", [[7.6, 3], [12.2, 8.4], [-8, 9.3]]);
  if (b.pesisir) { a("perahu", [16, 17], 0, 0); a("perahu", [-19, 13], 0, 0); }
  return B;
}
/** Petak sawah, tambak, atau taman kota; hanya hiasan tanah. */
export const PETAK: Array<[number, number, number, number]> = [[-12.6, -6.6, 3, 2.2], [-9, -9.6, 3, 2.2], [-12, -9.6, 2.4, 2.2], [-8.6, -5.4, 2.6, 1.7], [-5.8, -11.8, 3, 1.8]].map(([x, z, w, d]) => [x * K, z * K, w * K, d * K]);
export const garisHalus = (L: T2[], n = 90): T2[] => { const o: T2[] = [], m = L.length - 1; for (let i = 0; i <= n; i++) { const u = (i / n) * m, j = Math.min(m - 1, Math.floor(u)), t = u - j, p = (q: number) => L[Math.max(0, Math.min(m, q))], [a, b, c, d] = [p(j - 1), p(j), p(j + 1), p(j + 2)], f = (s: 0 | 1) => 0.5 * (2 * b[s] + (c[s] - a[s]) * t + (2 * a[s] - 5 * b[s] + 4 * c[s] - d[s]) * t * t + (3 * b[s] - a[s] - 3 * c[s] + d[s]) * t * t * t); o.push([f(0), f(1)]); } return o; };

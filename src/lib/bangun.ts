// Hitungan pembuka. Semuanya dari jawaban siswa sendiri dan tidak disimpan; yang diingat hanya halangan yang ia sebut, selama tab terbuka.
export const LS_BANGUN = "sulu_bangun";
/** Hari penuh (24 jam) dalam setahun. */
export const hariLayar = (jam: number) => Math.round((jam * 365) / 24);
export const umurTujuan = (umur: number) => (umur < 22 ? 25 : umur + 5);
export function lamaLayar(jam: number, umur: number): string {
  const bulan = Math.round(((umurTujuan(umur) - umur) * jam * 12) / 24);
  if (bulan < 12) return `${bulan} bulan`;
  const t = Math.floor(bulan / 12), b = bulan % 12;
  return b ? `${t} tahun ${b} bulan` : `${t} tahun`;
}
/** Umur orang yang membesarkannya ketika ia dewasa. */
export const umurWali = (umur: number, wali: number) => { const u = umur < 27 ? 30 : umur + 5; return { u, w: wali + (u - umur) }; };

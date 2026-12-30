// Satu kali datang, 45 menit, satu kelas. Dirancang untuk sekolah yang membatasi HP: satu HP per kelompok, atau tanpa HP sama sekali.
// Dasar: SE Mendikdasmen 18/2026 membatasi, tidak melarang, gawai untuk belajar dengan pengawasan guru.
import type { IdWajah } from "./seratusContent";
export type CaraHP = "satu" | "tanpa";
/** Urutan orang untuk dibagi. Kisah yang berat (kekerasan, utang, judi, pernikahan anak) tidak dibagikan otomatis; pendamping yang memilih bila kelasnya siap. */
export const ORANG_KELAS: IdWajah[] = ["lansia", "uang", "air", "difabel", "gizi", "kerja", "bencana", "jalanan"];
export const bagiRegu = (anak: number): Array<{ w: IdWajah; n: number }> => { const m = Math.max(1, Math.min(60, Math.round(anak) || 1)), r = Math.max(1, Math.min(ORANG_KELAS.length, Math.ceil(m / 5))); return ORANG_KELAS.slice(0, r).map((w, i) => ({ w, n: Math.floor(m / r) + (i < m % r ? 1 : 0) })); };
export interface Babak { menit: number; judul: string; isi: Record<CaraHP, string>; hp: Record<CaraHP, string> }
export const BABAK: Babak[] = [
  { menit: 5, judul: "Jalan bareng", isi: { satu: "Susuri kampungnya di layar, dari rumah sampai suar. Berhenti di tiap orang, jangan ceritakan dulu.", tanpa: "Tempel kartu orangnya di dinding, berurutan. Anak-anak berjalan melewatinya tanpa bicara." }, hp: { satu: "Di tas", tanpa: "Tidak dipakai" } },
  { menit: 10, judul: "Jadi dia", isi: { satu: "Tiap kelompok mendapat satu orang. Satu anak membacakan kartunya sebagai \"aku\", yang lain menutup mata.", tanpa: "Tiap kelompok mengambil satu kartu. Satu anak membacakannya sebagai \"aku\", yang lain menutup mata." }, hp: { satu: "Di tas", tanpa: "Tidak dipakai" } },
  { menit: 10, judul: "Cari yang mirip", isi: { satu: "Yang paling berat buat dia apa? Siapa yang mirip dia di sekitar sekolah ini? Tulis di balik kartu, tanpa nama aslinya.", tanpa: "Yang paling berat buat dia apa? Siapa yang mirip dia di sekitar sekolah ini? Tulis di balik kartu, tanpa nama aslinya." }, hp: { satu: "Di tas", tanpa: "Tidak dipakai" } },
  { menit: 10, judul: "Datangi dia", isi: { satu: "Satu HP per kelompok. Temui orangnya di jalan, pilih yang kalian suka, lalu lihat sepuluh tahun lagi.", tanpa: "Tulis satu hal yang bisa selesai minggu ini, dari hal yang kalian suka. Gambar tempatnya sepuluh tahun lagi." }, hp: { satu: "Satu per kelompok", tanpa: "Tidak dipakai" } },
  { menit: 10, judul: "Satu janji di depan", isi: { satu: "Tiap kelompok maju ke tempat orangnya di layar. Satu menit: siapa dia, apa janjinya, kapan.", tanpa: "Tiap kelompok berdiri di samping kartunya. Satu menit: siapa dia, apa janjinya, kapan." }, hp: { satu: "Di tas", tanpa: "Tidak dipakai" } },
];
export const SEKALI = {
  judul: "Cuma bisa sekali datang?", isi: "Satu jam pelajaran cukup untuk membawa satu kelas ke kampungnya. Isi jumlah anaknya, kelompoknya langsung dibagi.",
  jumlah: "Jumlah anak", hp: "HP di kelas", satu: "Satu per kelompok", tanpa: "Tanpa HP", menit: (n: number) => `${n} menit`,
  regu: (r: number) => `${r} kelompok, ${r} orang`, anak: (n: number) => `${n} anak`, cetak: "Cetak kartunya", layar: "Buka jalannya di layar",
  sesudah: "Sesudah itu", sesudahIsi: "Janji dikerjakan di luar jam sekolah. Waktu satu anak melapor, tempat orangnya di jalan kelas kembali berwarna dan satu ragi di kainnya terisi. Buka lagi seminggu kemudian.",
  berat: "Kisah kekerasan, utang, judi, dan menikah muda tidak ikut dibagi. Bukalah kalau kelasnya sudah saling percaya dan ada orang dewasa yang siap mendengarkan.",
  kartuBisa: "Yang dia bisa", kartuTulis: "Yang mirip dia di sekitar kita (tanpa nama):", kartuJanji: "Minggu ini kami akan:",
};

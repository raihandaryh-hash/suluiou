// Satu kali datang, 45 menit, satu kelas. Dirancang untuk sekolah yang membatasi HP: satu HP per kelompok, atau tanpa HP sama sekali.
// Dasar: SE Mendikdasmen 18/2026 membatasi, tidak melarang, gawai untuk belajar dengan pengawasan guru.
import type { IdWajah } from "./seratusContent";
export type CaraHP = "satu" | "tanpa";
/** Urutan orang untuk dibagi. Kisah yang berat (kekerasan, utang, judi, pernikahan anak) tidak dibagikan otomatis; pendamping yang memilih bila kelasnya siap. */
export const ORANG_KELAS: IdWajah[] = ["lansia", "uang", "air", "difabel", "gizi", "kerja", "bencana", "jalanan"];
export const bagiRegu = (anak: number): Array<{ w: IdWajah; n: number }> => { const m = Math.max(1, Math.min(60, Math.round(anak) || 1)), r = Math.max(1, Math.min(ORANG_KELAS.length, Math.ceil(m / 5))); return ORANG_KELAS.slice(0, r).map((w, i) => ({ w, n: Math.floor(m / r) + (i < m % r ? 1 : 0) })); };
export interface Babak { menit: number; judul: string; isi: Record<CaraHP, string>; hp: Record<CaraHP, string> }
export const BABAK: Babak[] = [
  { menit: 5, judul: "Masuk ke kampung yang sama", isi: { satu: "Buka kampungnya di layar, tekan \"Lihat semua\". Tiap kelompok masuk dengan kode kelas dan memilih baju. Biarkan mereka berlarian dulu.", tanpa: "Tempel kartu orangnya di dinding, berurutan. Anak-anak berjalan melewatinya tanpa bicara." }, hp: { satu: "Satu per kelompok", tanpa: "Tidak dipakai" } },
  { menit: 8, judul: "Jadi dia", isi: { satu: "HP ditelungkupkan. Satu anak membacakan kartu orangnya sebagai \"aku\", yang lain menutup mata.", tanpa: "Tiap kelompok mengambil satu kartu. Satu anak membacakannya sebagai \"aku\", yang lain menutup mata." }, hp: { satu: "Telungkup", tanpa: "Tidak dipakai" } },
  { menit: 7, judul: "Siapa dulu?", isi: { satu: "Bahannya nggak cukup buat semua orang. Tiap kelompok membela orangnya satu menit, lalu sekelas memutuskan urutannya.", tanpa: "Tulis di papan: kayu 6, batu 3, buku 2. Bahannya nggak cukup buat semua. Tiap kelompok membela orangnya satu menit, lalu sekelas memutuskan urutannya." }, hp: { satu: "Telungkup", tanpa: "Tidak dipakai" } },
  { menit: 15, judul: "Kerjakan bareng", isi: { satu: "Kembali ke kampung. Angkut, sambungkan jembatannya, bangun yang kalian mau. Lihat apa yang terbuka karena pilihan kalian.", tanpa: "Gambar kampungnya sesudah pilihan itu dijalankan. Siapa yang ikut terbantu, siapa yang masih menunggu?" }, hp: { satu: "Satu per kelompok", tanpa: "Tidak dipakai" } },
  { menit: 10, judul: "Yang sungguhan", isi: { satu: "HP disimpan. Siapa yang mirip dia di sekitar sekolah ini? Tiap kelompok maju, sebutkan satu hal yang selesai minggu ini.", tanpa: "Siapa yang mirip dia di sekitar sekolah ini? Tiap kelompok maju, sebutkan satu hal yang selesai minggu ini." }, hp: { satu: "Di tas", tanpa: "Tidak dipakai" } },
];
export const SEKALI = {
  judul: "Cuma bisa sekali datang?", isi: "Satu jam pelajaran cukup untuk membawa satu kelas ke kampungnya. Isi jumlah anaknya, kelompoknya langsung dibagi.",
  jumlah: "Jumlah anak", hp: "HP di kelas", satu: "Satu per kelompok", tanpa: "Tanpa HP", menit: (n: number) => `${n} menit`,
  regu: (r: number) => `${r} kelompok, ${r} orang`, anak: (n: number) => `${n} anak`, cetak: "Cetak kartunya", layar: "Buka kampungnya di layar",
  sesudah: "Sesudah itu", sesudahIsi: "Janji dikerjakan di luar jam sekolah. Waktu satu anak melapor, di kampung kelas muncul lingkaran emas di sekeliling orangnya. Yang dikerjakan di permainan memberi warna, yang sungguhan memberi emas. Buka lagi seminggu kemudian.",
  berat: "Kisah kekerasan, utang, judi, dan menikah muda tidak ikut dibagi. Bukalah kalau kelasnya sudah saling percaya dan ada orang dewasa yang siap mendengarkan.",
  kartuBisa: "Yang dia bisa", kartuTulis: "Yang mirip dia di sekitar kita (tanpa nama):", kartuJanji: "Minggu ini kami akan:",
};

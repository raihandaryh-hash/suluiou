// Kampung 100 orang: daerah siswa sendiri menjadi satu kampung yang bisa didatangi, lalu ia berjalan ke satu orang di sana.
// Akar (Raihan): 30 Nov 2026, sosok tanpa wajah dengan kepala dan badan terpisah; 29 Des 2026 «how they find jalan baktinya ya lewat yang ada SDGs, PPKS, … ada fakir miskin … kita punya data».
// Golongan zakat, kelompok yang dibantu negara, dan tujuan dunia dipakai sebagai tiga cara melihat orang yang sama.
import type { IdSuka, IdWajah } from "@/data/seratusContent";

export const UCAP: Record<IdWajah, string> = {
  uang: "Hari ini belum laku", lansia: "Mampir, Nak", berhenti: "Gabut banget", gizi: "Lapar, Bu", air: "Jauh ambil airnya", difabel: "Ini naiknya gimana?", nikah: "Dulu aku juga sekolah", kerja: "Kerupuk, Kak!", bencana: "Hujan lagi…",
};
/** Yang terjadi sesudah setahun, menurut kesukaan. Dibaca sebagai bayangan, tanpa janji. */
export const SETAHUN: Record<IdSuka, string> = {
  ngobrol: "Kamu sudah hafal cerita dia. Tetangga lain mulai ikut mampir, dan kamu tahu persis apa yang dibutuhkan kampung ini.",
  gambar: "Karyamu sudah dilihat orang sekampung. Ada yang datang minta dibuatkan juga.",
  ngoprek: "Buatanmu yang pertama rusak dua kali. Yang ketiga dipakai tiap hari.",
  jualan: "Kamu sudah tahu mana yang laku dan mana yang nggak. Sekarang ada lima keluarga yang ikut.",
  hitung: "Catatanmu sudah setahun. Pak RT mulai bertanya ke kamu sebelum memutuskan sesuatu.",
  ajar: "Muridmu yang pertama sekarang ikut mengajar.",
  alam: "Sudah panen beberapa kali. Bibitnya dibagi ke tetangga.",
  kumpul: "Awalnya lima orang. Sekarang ada jadwal tetap, dan tetap jalan waktu kamu nggak datang.",
};
export const SAPA = ["Assalamu'alaikum!", "Eh, mau ke mana?", "Pagi!", "Sudah makan?", "Lagi nyari siapa?", "Anak mana, ya?", "Hati-hati licin", "Mari…"];
export const KAMPUNG = {
  buka: (n: string, p: string) => ({ besar: n, isi: `${p} orang tinggal di sini. Kalau cuma ada 100 orang, begini kampungnya.` }),
  lansia: (a: string) => ({ besar: `${a} sudah 60 tahun ke atas`, isi: "Dulu mereka yang menjaga orang tuamu." }),
  uang: (a: string) => ({ besar: `${a} uangnya nggak cukup`, isi: "Buat makan dan kebutuhan paling dasar. Yang hidupnya pas-pasan belum ikut dihitung." }),
  kamu: { besar: "Yang kuning ini kamu", isi: "Kamu warga sini juga. Jalan-jalan dulu, dengarkan mereka." },
  lanjut: "Lanjut", keliling: "Keliling kampung", lewati: "Lewati",
  petunjuk: "Geser untuk keliling, ketuk siapa saja.",
  lihat: "Siapa yang perlu ditolong? Lihat dari sisi:", kembali: "Kembali", tutup: "Tutup", suara: "Suara", tulisan: "Versi tulisan",
  lensa: { zakat: "Zakat", negara: "Negara", dunia: "Dunia" },
  lensaIsi: { zakat: "Delapan golongan yang berhak atas zakat.", negara: "Kelompok yang didahulukan negara untuk dibantu.", dunia: "Tujuan yang disepakati semua negara, SDGs." },
  belum: "Belum kelihatan di kampung ini. Mungkin kamu yang tahu orangnya.", kenal: "Aku tahu orangnya", semua: "Lihat semua kelompok",
  sama: "Dia termasuk yang ini. Ketuk untuk melihat yang lain.", nyala: (n: string) => `${n}. Ketuk orangnya.`,
  bantu: "Aku mau bantu dia", suka: "Kamu suka apa?", ganti: "Ganti kesukaan", lain: "Orangnya nggak ada di sini",
  masa: ["Minggu ini", "Setahun lagi", "Sepuluh tahun lagi"], bayang: "Bayangkan", jalan: "Ini jalanku",
};

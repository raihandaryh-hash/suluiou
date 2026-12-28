// Pembuka: angka dari hidup siswa sendiri, lalu satu pertanyaan, lalu terang.
// Raihan 11 Mei 2026: «kita juga butuh ditampar, supaya hati-hati yang telah mati dan keras itu bisa kembali hidup».
// Raihan 8 Jun 2026: penampar «yang singkat lagi menohok». 6 Jun: jangan sampai membuat «freeze».
// Raihan 29 Des 2026: «how can someone go and explore if they don't have that enough drive?» «something that really pierces their heart».
// Karena itu angkanya sedikit, dihitung dari jawabannya sendiri, dan ditutup dengan jalan keluar.
// Dasar: Bryan dkk. 2016 (kemandirian sebagai nilai remaja); Bigsby & Albarracín 2022 (peringatan bekerja lebih kuat bila jalan keluarnya disebut).
import type { IdHadang } from "@/data/kisahContent";

export const TEKS_BANGUN = {
  lanjut: "Lanjut", lewati: "Lewati",
  umur: "Umurmu?", umurSatuan: "tahun",
  layar: "Berapa jam sehari kamu memegang HP?", layarSatuan: "jam", layarBantu: "Tebakan jujur saja. Tidak ada yang menyimpannya.",
  wali: "Siapa yang membesarkanmu, dan berapa umurnya?", waliLewat: "Lewati yang ini",
  siapa: ["Ibu", "Ayah", "Nenek", "Kakek"],
  hari: (h: number) => ({ besar: `${h} hari`, isi: "Selama itu kamu memegang HP dalam setahun. Siang dan malam, tanpa tidur." }),
  nanti: (u: number, t: string) => ({ besar: t, isi: `Sebanyak itu lagi yang akan habis sebelum kamu berumur ${u}, kalau tidak ada yang berubah.` }),
  digaji: { besar: "Ada orang yang digaji supaya kamu tidak berhenti menggulir.", isi: "Malam ini mereka pulang membawa gaji. Kamu membawa apa?" },
  sedikit: { besar: "Waktumu tidak habis di layar.", isi: "Itu sudah jarang. Sekarang pertanyaannya, waktu itu sedang kamu bangun menjadi apa?" },
  waliNanti: (s: string, u: number, w: number) => ({ besar: `Waktu kamu ${u}, ${s} ${w}.`, isi: "Siapa yang akan ia andalkan?" }),
  limaBesar: "1 dari 5",
  limaIsi: "anak muda Indonesia tidak sekolah, tidak bekerja, dan tidak sedang berlatih. Banyak yang memang tidak diberi jalan. Ada juga yang sudah diberi, lalu tidak berangkat.",
  limaSumber: "BPS, Sakernas 2025, umur 15 sampai 24 tahun: 19,44 persen",
  jemputMuda: "Kalau besok pagi ada tempat belajar atau magang untukmu, jauh dari rumah, kamu berangkat?",
  jemput: "Kalau besok pagi ada pekerjaan untukmu, jauh dari rumah, kamu berangkat?",
  ya: "Berangkat", ragu: "Belum tentu",
  tahan: "Terima kasih sudah jujur. Apa yang menahanmu?",
  tahanPilihan: [
    { v: "keluar", label: "Terlalu jauh dari rumah" },
    { v: "bicara", label: "Tidak kenal siapa-siapa di sana" },
    { v: "takut", label: "Takut tidak bisa" },
    { v: "tunda", label: "Berat memulainya" },
  ] as Array<{ v: IdHadang; label: string }>,
  terang: "Kamu belum terlambat.",
  terangYa: "Kalau begitu, jangan tunggu dijemput.",
  terangRagu: "Yang menahanmu bisa dilatih. Mulainya sepuluh menit dari rumah.",
  terangIsi: "Kamu berharga sebelum berhasil apa pun. Karena itu waktumu terlalu mahal untuk lewat begitu saja.",
  buka: "Buka bukuku",
};

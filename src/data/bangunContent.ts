// Pembuka: angka dari hidup siswa sendiri, lalu satu pertanyaan, lalu terang.
// Raihan 11 Mei 2026: «kita juga butuh ditampar, supaya hati-hati yang telah mati dan keras itu bisa kembali hidup».
// Raihan 8 Jun 2026: penampar «yang singkat lagi menohok». 6 Jun: jangan sampai membuat «freeze».
// Raihan 29 Des 2026: «how can someone go and explore if they don't have that enough drive?» «something that really pierces their heart».
// Karena itu angkanya sedikit, dihitung dari jawabannya sendiri, dan ditutup dengan jalan keluar.
// Dasar: Bryan dkk. 2016 (kemandirian sebagai nilai remaja); Bigsby & Albarracín 2022 (peringatan bekerja lebih kuat bila jalan keluarnya disebut).
import type { IdHadang } from "@/data/kisahContent";

export const TEKS_BANGUN = {
  lanjut: "Lanjut", lewati: "Lewati", kembali: "Kembali",
  umur: "Kamu umur berapa?", umurSatuan: "tahun",
  layar: "Sehari, kamu pegang HP berapa jam?", layarSatuan: "jam", layarBantu: "Kira-kira saja. Jawabanmu nggak disimpan, kok.",
  wali: "Siapa yang membesarkan kamu? Sekarang umurnya berapa?", waliLewat: "Lewati pertanyaan ini",
  siapa: ["Ibu", "Ayah", "Nenek", "Kakek", "Kakak"],
  hari: (h: number) => ({ besar: `${h} hari`, isi: "Kalau dijumlah, segitu lamanya kamu pegang HP dalam setahun. Siang malam, nggak pakai tidur." }),
  ingat: { besar: "Coba ingat satu video yang kamu tonton tiga hari lalu.", isi: "Satu saja. Susah, ya?" },
  digaji: { besar: "Ada orang yang digaji supaya kamu susah berhenti scroll.", isi: "Kerjaan mereka berhasil." },
  sedikit: { besar: "Kamu jarang pegang HP. Keren.", isi: "Nggak banyak yang bisa begitu. Sekarang, waktumu mau kamu pakai buat apa?" },
  waliNanti: (s: string, u: number, w: number) => ({ besar: `Waktu kamu ${u}, ${s} ${w}.`, isi: `Nanti, siapa yang jagain ${s}?` }),
  limaBesar: "1 dari 5",
  limaIsi: "anak muda Indonesia nggak sekolah, nggak kerja, dan nggak ikut pelatihan. Banyak yang memang belum dapat kesempatan. Tapi ada juga yang sudah dapat, lalu nggak datang.",
  limaSumber: "BPS, Sakernas 2025, umur 15 sampai 24 tahun: 19,44 persen",
  jemputMuda: "Besok pagi ada tempat magang buat kamu. Tempatnya jauh dari rumah. Kamu berangkat?",
  jemput: "Besok pagi ada kerjaan buat kamu. Tempatnya jauh dari rumah. Kamu berangkat?",
  ya: "Berangkat", ragu: "Hmm, belum tentu",
  tahan: "Makasih sudah jujur. Apa yang bikin berat?",
  // Dua yang terakhir sering di luar kuasanya, jadi jawabannya tidak menyuruh ia "melatih diri".
  tahanPilihan: [
    { v: "keluar", label: "Kejauhan", isi: "Wajar. Nggak usah langsung jauh, mulai dari sepuluh menit dari rumah dulu." },
    { v: "bicara", label: "Nggak kenal siapa-siapa di sana", isi: "Wajar. Semua orang pernah jadi orang baru. Mulai dari menyapa satu orang dulu." },
    { v: "takut", label: "Takut nggak bisa", isi: "Wajar. Yang sekarang jago, dulunya juga nggak bisa. Mulai dari sepuluh menit dulu." },
    { v: "tunda", label: "Malas mulainya", isi: "Memang mulainya yang paling berat. Coba lima menit dulu." },
    { v: "biaya", label: "Nggak ada ongkosnya", isi: "Itu bukan salahmu. Yuk, kita hitung dulu butuhnya berapa, lalu cari jalannya." },
    { v: "restu", label: "Nggak diizinkan orang rumah", isi: "Itu bukan salahmu. Yuk, cari tahu dulu apa yang bikin mereka khawatir." },
  ] as Array<{ v: IdHadang; label: string; isi: string }>,
  terang: "Belum telat, kok.",
  terangYa: "Mantap. Kalau begitu, jangan tunggu dijemput.",
  terangIsi: "Kamu itu berharga, bahkan sebelum kamu berhasil apa-apa. Sayang kalau waktumu lewat begitu saja.",
  buka: "Yuk, mulai",
};

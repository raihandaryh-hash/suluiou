// Isi penanggalan sekolah: tanggal resmi yang sudah terbit, momen tiap kelas, dan rancangan layanan satu jam.
// Di tiap layanan: s dan p tampil di layar kelas untuk siswa; u, x, dan i untuk rancangan Guru BK.
// Tanggal tahun berikutnya dihitung src/lib/penanggalan.ts dari riwayat ini. Menambah tanggal resmi cukup di sini.
// Sumber: SNPMB dan PMB PTKIN (jadwal seleksi), Kemendikdasmen (TKA), SKB 3 Menteri (libur 2027),
// Permendikbud 111 Tahun 2014 (komponen, bidang, porsi waktu, rasio).
export const PENANGGALAN = {
 "peristiwa": {
  "ta": {
   "n": "Tahun ajaran baru",
   "r": ["2025-07-14", "2026-07-13"],
   "s": "Kalender pendidikan"
  },
  "tkad0": {
   "n": "Pendaftaran TKA dibuka",
   "r": ["2026-07-27"],
   "s": "Kemendikdasmen"
  },
  "tkad1": {
   "n": "Pendaftaran TKA ditutup",
   "r": ["2026-09-27"],
   "s": "Kemendikdasmen"
  },
  "tka0": {
   "n": "TKA kelas 12 dimulai",
   "r": ["2025-11-03", "2026-10-26"],
   "s": "Kemendikdasmen"
  },
  "tka1": {
   "n": "TKA kelas 12 selesai",
   "r": ["2025-11-06", "2026-11-08"],
   "s": "Kemendikdasmen"
  },
  "lib1": {
   "n": "Libur semester ganjil",
   "r": ["2026-12-19"],
   "s": "Kalender pendidikan"
  },
  "kuota": {
   "n": "Kuota SNBP tiap sekolah diumumkan",
   "r": ["2023-12-28", "2024-12-28", "2025-12-29", "2026-12-29"],
   "s": "SNPMB"
  },
  "smt2": {
   "n": "Sekolah masuk lagi",
   "r": ["2026-01-05", "2027-01-04"],
   "s": "Kalender pendidikan",
   "geser": {
    "32": 7
   }
  },
  "pdss1": {
   "n": "Batas sekolah mengisi data SNBP",
   "r": ["2024-02-09", "2025-01-31", "2026-02-02", "2027-02-01"],
   "s": "SNPMB"
  },
  "snbp0": {
   "n": "Pendaftaran SNBP dibuka",
   "r": ["2024-02-14", "2025-02-04", "2026-02-03", "2027-02-02"],
   "s": "SNPMB"
  },
  "snbp1": {
   "n": "Pendaftaran SNBP ditutup",
   "r": ["2024-02-28", "2025-02-18", "2026-02-18", "2027-02-16"],
   "s": "SNPMB"
  },
  "snbpU": {
   "n": "Pengumuman SNBP",
   "r": ["2024-03-26", "2025-03-18", "2026-03-31", "2027-03-30"],
   "s": "SNPMB"
  },
  "spanU": {
   "n": "Pengumuman SPAN-PTKIN",
   "r": ["2027-04-07"],
   "s": "PMB PTKIN"
  },
  "utbk0": {
   "n": "Ujian SNBT dimulai",
   "r": ["2024-04-30", "2025-04-23", "2026-04-21", "2027-04-20"],
   "s": "SNPMB"
  },
  "utbk1": {
   "n": "Ujian SNBT selesai",
   "r": ["2024-05-20", "2025-05-03", "2026-04-30", "2027-04-29"],
   "s": "SNPMB"
  },
  "lulus": {
   "n": "Pengumuman kelulusan SMA",
   "r": ["2025-05-05", "2026-05-04"],
   "s": "Dinas pendidikan"
  },
  "snbtU": {
   "n": "Pengumuman SNBT",
   "r": ["2024-06-13", "2025-05-28", "2026-05-25", "2027-06-01"],
   "s": "SNPMB"
  },
  "umU": {
   "n": "Pengumuman UM-PTKIN",
   "r": ["2027-06-30"],
   "s": "PMB PTKIN"
  },
  "ramadan": {
   "n": "Awal Ramadan",
   "h": [9, 1]
  },
  "idulfitri": {
   "n": "Idulfitri",
   "h": [10, 1]
  }
 },
 "libur": {
  "2027": {
   "2027-01-01": "Tahun Baru",
   "2027-01-05": "Isra Mikraj",
   "2027-02-05": "cuti bersama Imlek",
   "2027-03-08": "Nyepi",
   "2027-03-25": "cuti bersama",
   "2027-03-26": "Wafat Yesus Kristus",
   "2027-05-06": "Kenaikan Yesus Kristus",
   "2027-05-17": "Iduladha",
   "2027-05-18": "cuti bersama",
   "2027-05-19": "cuti bersama",
   "2027-05-20": "Waisak",
   "2027-06-01": "Hari Lahir Pancasila",
   "2027-08-17": "Hari Kemerdekaan"
  }
 },
 "momen": {
  "10": [
   ["a", "ta", "ta+62", 1, "Baru masuk", "Menyesuaikan diri dengan sekolah, teman, dan cara belajar yang baru.", "Saling mengenal dan melihat kelebihan diri.", "Bicara soal kampus dulu."],
   ["b", "ta+63", "lib1-1", 2, "Mengenal diri", "Mulai tahu apa yang disukai, tetapi belum tahu gunanya.", "Menghubungkan yang ia sukai dengan keadaan di sekitarnya.", "Hasil tes yang terdengar seperti vonis."],
   ["c", "smt2'", "naik'-1", 3, "Memilih mata pelajaran kelas 11", "Memilih mata pelajaran kelas 11. Ini keputusan nyata yang pertama, dan banyak yang ikut teman atau menuruti orang tua karena bingung.", "Membandingkan pilihan dengan minat dan hal yang ingin ia kerjakan, lalu membicarakannya di rumah.", "Memutuskan untuknya."]
  ],
  "11": [
   ["a", "ta", "ta+62", 2, "Menjalani pilihan", "Merasakan apakah mata pelajarannya cocok. Sebagian ingin pindah.", "Menimbang: isinya tidak cocok, atau hanya belum terbiasa?", "Menganggap pilihannya salah."],
   ["b", "ta+63", "lib1-1", 3, "Melihat dunia nyata", "Sering belum pernah berbicara dengan orang yang menjalani pekerjaan yang ia bayangkan.", "Bertemu orang yang menjalaninya, dan turun melihat satu masalah di sekitar.", "Ceramah satu arah."],
   ["c", "smt2'", "naik'-1", 3, "Merancang jalan", "Sudah punya beberapa bayangan, belum bisa menjelaskannya.", "Menyusun rancangan jalan sendiri: masalah yang ingin dibantu, bekal yang perlu dipelajari, dan cara menghidupinya.", "Menunggu kelas 12."]
  ],
  "12": [
   ["a", "ta", "tkad1", 3, "Memutuskan arah", "Memilih mata pelajaran TKA, jadi arah kuliahnya mulai menyempit.", "Menetapkan satu jalan utama dan satu cadangan, lalu membicarakannya dengan orang tua.", "Menunda sampai Januari."],
   ["b", "tkad1+1", "tka1", 0, "Menghadapi TKA", "Pikirannya tertuju ke ujian.", "Beri ruang dan jaga istirahatnya.", "Menambah keputusan baru."],
   ["c", "tka1+1", "lib1-1", 2, "Sesudah TKA", "Lebih longgar sebelum libur semester.", "Meninjau ulang jalan utama dan cadangannya.", "Mengulang dari nol."],
   ["d", "lib1", "snbp1'", 2, "Memilih kampus", "Menimbang SNBP. Yang tidak masuk kuota bisa merasa tertinggal.", "Memperlihatkan bahwa jalannya masih banyak, lengkap dengan tanggalnya.", "Membandingkan dengan temannya."],
   ["e", "snbp1'+1", "snbpU'-1", 1, "Menunggu SNBP", "Ujian sekolah, sambil menunggu hasil SNBP.", "Menjaga ritme belajar dan jalan cadangannya.", "Membahas kemungkinan gagal terus-menerus."],
   ["f", "snbpU'", "utbk1'", 1, "Mengejar SNBT", "Yang belum lolos SNBP belajar keras untuk SNBT.", "Membantu memilih jurusan bila ia meminta.", "Menambah tekanan."],
   ["g", "utbk1'+1", "snbtU'-1", 0, "Menunggu hasil", "Sudah lulus dan menunggu hasil SNBT.", "Menemani, dan mengisi waktunya dengan satu langkah kecil.", "Bertanya kabar hasil setiap hari."],
   ["h", "snbtU'", "snbtU'+13", 0, "Hasil baru keluar", "Hasil baru keluar. Sebagian kecewa berat.", "Mendengarkan dulu. Pilihan berikutnya dibahas saat ia siap.", "Buru-buru menawarkan jalan lain."],
   ["i", "snbtU'+14", "ta'-1", 0, "Mencari pilihan lain", "Lebih siap menimbang pilihan yang tersisa.", "Membuka lagi rancangannya dan memilih dua jalan yang masuk akal.", "Menekan dengan tenggat."]
  ],
  "bk": [
   ["a", "ta-14", "ta+27", 3, "Menyusun program setahun", "Program tahunan dan pendataan kebutuhan siswa sedang disusun.", "Masukkan sembilan kegiatan di bawah ke program tahunan. Drafnya bisa langsung disalin.", ""],
   ["b", "ta+28", "tkad1", 2, "Layanan berjalan", "Kelas 12 sedang memilih mata pelajaran TKA.", "Pakai kegiatan “Satu jalan utama, satu cadangan” sebelum pendaftaran ditutup.", ""],
   ["c", "tkad1+1", "tka1", 1, "Mengurus TKA", "Persiapan dan pelaksanaan TKA menyita waktu.", "Kegiatan kelas 10 dan 11 sudah siap pakai, termasuk bila guru lain yang mengisi.", ""],
   ["d", "tka1+1", "kuota-1", 2, "Menutup semester", "Catatan layanan semester ini perlu dirapikan.", "Laporan semester bisa disusun dari kegiatan yang sudah Anda catat di sini.", ""],
   ["e", "kuota", "pdss1'", 0, "Mengisi data SNBP", "Pengisian data SNBP. Salah satu data bisa membuat siswa gagal mendaftar.", "Tunda kegiatan baru. Kegiatan kelas 10 dan 11 bisa diisi guru lain dengan bahan di bawah.", ""],
   ["f", "pdss1'+1", "snbpU'-1", 3, "Peminatan kelas 10", "Ratusan siswa kelas 10 perlu dibantu memilih mata pelajaran kelas 11.", "Pakai kegiatan “Memilih mata pelajaran dengan alasanku sendiri”, lalu undang orang tua membaca lembarnya.", ""],
   ["g", "snbpU'", "utbk1'", 2, "Mendampingi yang belum lolos", "Siswa dan orang tua kelas 12 yang belum lolos perlu didampingi.", "Panduan bicara “Tidak diterima” ada di bawah.", ""],
   ["h", "utbk1'+1", "ta'-15", 2, "Menilai setahun", "Laporan dan evaluasi setahun sedang disusun.", "Susun laporannya dari kegiatan yang tercatat, lalu salin program tahun depan.", ""]
  ]
 },
 "porsi": [
  [
   "Layanan dasar",
   [45, 55],
   [35, 45],
   [25, 35]
  ],
  [
   "Peminatan dan perencanaan individual",
   [5, 10],
   [15, 25],
   [25, 35]
  ],
  [
   "Layanan responsif",
   [20, 30],
   [25, 35],
   [15, 25]
  ],
  [
   "Dukungan sistem",
   [10, 15],
   [10, 15],
   [10, 15]
  ]
 ],
 "rasio": 150,
 "layanan": {
  "10a": {
   "s": "Hari ini kita mencari kelebihan yang sudah kamu bawa ke sekolah ini.",
   "p": ["Tulis tiga hal yang pernah kamu kerjakan dengan baik, sekecil apa pun.", "Berpasangan. Ceritakan salah satunya, lalu dengarkan kelebihan yang temanmu lihat padamu.", "Kita petakan bersama: siapa bisa membantu apa di kelas ini."],
   "k": "Layanan dasar",
   "b": "Pribadi",
   "f": "Penyesuaian",
   "t": "Kelebihan yang sudah kubawa",
   "u": "Siswa mengenali kelebihannya dan berani memakainya di sekolah baru.",
   "x": ["Menyebutkan tiga hal yang ia kerjakan dengan baik.", "Menerima bahwa kelebihan tiap orang berbeda.", "Menawarkan satu kelebihannya untuk membantu kelas."],
   "i": ["Tiap siswa menulis tiga hal yang pernah ia kerjakan dengan baik, sekecil apa pun.", "Berpasangan, ceritakan salah satunya. Teman menyebutkan kelebihan yang ia lihat.", "Kelas memetakan siapa yang bisa membantu apa."],
   "q": ["Hal apa yang orang lain sering minta bantuanmu?", "Kapan terakhir kali kamu lupa waktu karena asyik mengerjakan sesuatu?", "Apa yang dikatakan temanmu tentang kelebihanmu?", "Satu hal yang mau kamu bantu di kelas ini?"],
   "buka": "/kenali-dirimu"
  },
  "10b": {
   "s": "Hari ini kita menghubungkan yang kamu suka dengan yang mengusikmu di sekitar.",
   "p": ["Tulis kegiatan yang membuatmu lupa waktu, dan alasannya.", "Tulis satu masalah di rumah, sekolah, atau kampungmu yang menurutmu seharusnya lebih baik.", "Berkelompok. Cari hubungan antara yang kamu suka dan masalah itu."],
   "k": "Peminatan dan perencanaan individual",
   "b": "Karier",
   "f": "Pemahaman",
   "t": "Yang kusukai dan yang mengusikku",
   "u": "Siswa mengenali minatnya dan menghubungkannya dengan keadaan di sekitarnya.",
   "x": ["Mengenali kegiatan yang ia sukai dan alasannya.", "Memaknai minatnya sebagai bekal untuk berguna.", "Memilih satu masalah di sekitar yang ingin ia pahami."],
   "i": ["Siswa mengisi lembar minat, atau kegiatan Sulu bila sudah dibuka untuk sekolah.", "Siswa menulis satu masalah di rumah, sekolah, atau kampungnya yang mengusiknya.", "Kelompok kecil mencari hubungan antara keduanya."],
   "q": ["Pelajaran atau kegiatan apa yang membuatmu ingin tahu lebih banyak?", "Keadaan apa di sekitarmu yang menurutmu seharusnya lebih baik?", "Siapa yang paling merasakan akibatnya?", "Apa yang sudah kamu bisa, yang mungkin berguna untuk itu?"],
   "buka": "/kenali-dirimu"
  },
  "10c": {
   "s": "Hari ini kamu menyusun pilihan mata pelajaran dengan alasanmu sendiri.",
   "p": ["Lihat pilihan yang tersedia di sekolah kita.", "Nilai tiap pilihan: aku suka, aku mampu, berguna untuk arahku.", "Berpasangan. Tanyakan: “Kalau temanmu tidak memilih ini, apakah kamu tetap memilihnya?”"],
   "k": "Peminatan dan perencanaan individual",
   "b": "Karier",
   "f": "Penyaluran",
   "t": "Memilih mata pelajaran dengan alasanku sendiri",
   "u": "Siswa memilih mata pelajaran kelas 11 berdasarkan minat, kemampuan, dan arahnya.",
   "x": ["Mengetahui pilihan mata pelajaran di sekolahnya dan jurusan yang terkait.", "Membedakan alasannya sendiri dari alasan teman atau orang tua.", "Menyusun pilihan beserta alasannya untuk dibicarakan di rumah."],
   "i": ["Guru BK menjelaskan pilihan yang tersedia di sekolah dan daya tampungnya.", "Siswa menilai tiap pilihan: suka, mampu, dan berguna untuk arahnya.", "Berpasangan, saling bertanya: “Kalau temanmu tidak memilih ini, apakah kamu tetap memilihnya?”"],
   "q": ["Tiga mata pelajaran yang paling ingin kamu dalami, dan alasannya?", "Bagaimana nilaimu di sana, dan apa yang membuatnya begitu?", "Pekerjaan atau masalah apa yang membutuhkan pelajaran itu?", "Apa yang akan kamu katakan kepada orang tuamu?"],
   "buka": "/skill-map"
  },
  "11a": {
   "s": "Hari ini kita memeriksa pilihan yang sedang kamu jalani.",
   "p": ["Tandai tiap mata pelajaran: menikmati, biasa, atau berat.", "Untuk yang berat, tulis sebabnya: isinya, cara belajarnya, atau suasananya.", "Ingin membicarakannya lebih lanjut? Tandai di lembarmu."],
   "k": "Peminatan dan perencanaan individual",
   "b": "Belajar",
   "f": "Penyesuaian",
   "t": "Cocok, atau belum terbiasa?",
   "u": "Siswa menilai pilihan mata pelajarannya dengan jernih.",
   "x": ["Mengenali apa yang terasa berat dan sebabnya.", "Membedakan kesulitan sementara dari ketidakcocokan.", "Memutuskan bertahan dengan rencana, atau berkonsultasi untuk pindah."],
   "i": ["Siswa menandai tiap mata pelajaran: menikmati, biasa, atau berat.", "Untuk yang berat, tulis sebabnya: isinya, cara belajarnya, atau suasananya.", "Yang ingin pindah membuat janji dengan Guru BK."],
   "q": ["Mata pelajaran mana yang paling kamu tunggu? Mengapa?", "Yang paling berat, apa yang sudah kamu coba?", "Kalau diberi waktu sebulan lagi, apa yang mungkin berubah?", "Bantuan siapa yang kamu perlukan?"],
   "buka": "/skill-map"
  },
  "11b": {
   "s": "Hari ini kita mengenal pekerjaan dari orang yang menjalaninya.",
   "p": ["Dengarkan ceritanya. Catat satu hal yang mengejutkanmu.", "Siapkan lima pertanyaan untuk orang yang ingin kamu temui.", "Pilih siapa yang akan kamu temui pekan ini: bidan, petani, ketua RT, pemilik usaha, guru, atau siapa pun."],
   "k": "Layanan dasar",
   "b": "Karier",
   "f": "Pemahaman",
   "t": "Bertemu orang yang menjalaninya",
   "u": "Siswa mengenal pekerjaan dan peran nyata dari orang yang menjalaninya.",
   "x": ["Mengetahui keseharian satu pekerjaan dari pelakunya.", "Menghargai peran yang jarang terlihat.", "Mewawancarai satu orang di sekitarnya dalam sepekan."],
   "i": ["Seorang mahasiswa atau alumni bercerita tentang kesehariannya, termasuk yang berat.", "Siswa menyiapkan lima pertanyaan untuk orang yang ingin mereka temui.", "Tentukan siapa yang akan diwawancarai pekan ini: ketua RT, bidan, petani, pemilik usaha, guru, atau siapa pun."],
   "q": ["Siapa di sekitarmu yang pekerjaannya membuatmu penasaran?", "Masalah apa yang ia selesaikan setiap hari?", "Apa yang harus ia pelajari untuk sampai ke sana?", "Bagian mana yang ingin kamu coba sendiri?"],
   "buka": "/jalan-bakti"
  },
  "11c": {
   "s": "Hari ini kamu mulai merancang jalanmu sendiri.",
   "p": ["Tulis satu kalimat: masalah apa, dialami siapa, di mana.", "Rancang dua cara untuk membantu. Salah satunya boleh belum ada pekerjaannya.", "Untuk tiap cara, tulis apa yang perlu kamu pelajari dan di mana."],
   "k": "Peminatan dan perencanaan individual",
   "b": "Karier",
   "f": "Pengembangan",
   "t": "Rancangan jalanku",
   "u": "Siswa menyusun rancangan jalannya sendiri untuk ikut menyelesaikan masalah yang ia pedulikan.",
   "x": ["Merumuskan masalah yang ingin ia bantu selesaikan.", "Meyakini bahwa jalan yang belum ada pun boleh dirancang.", "Menulis rancangan awal: masalah, peran, bekal, dan langkah pertama."],
   "i": ["Siswa menulis satu kalimat: masalah apa, dialami siapa, di mana.", "Siswa merancang dua cara untuk membantu. Salah satunya boleh belum ada pekerjaannya.", "Dari tiap cara, turunkan apa yang perlu dipelajari dan di mana mempelajarinya."],
   "q": ["Masalah apa yang ingin kamu bantu selesaikan, dan siapa yang mengalaminya?", "Dengan cara apa? Tulis dua.", "Apa yang harus kamu pelajari untuk itu?", "Bagaimana jalan itu bisa menghidupimu?"],
   "buka": "/jalan-bakti"
  },
  "12a": {
   "s": "Hari ini kamu menetapkan satu jalan utama dan satu cadangan.",
   "p": ["Tulis jalan utama dan cadanganmu, lengkap dengan syarat, biaya, dan tanggalnya.", "Berpasangan. Berlatih menyampaikannya seperti kepada orang tuamu.", "Cocokkan mata pelajaran TKA-mu dengan kedua jalan itu."],
   "k": "Peminatan dan perencanaan individual",
   "b": "Karier",
   "f": "Penyaluran",
   "t": "Satu jalan utama, satu cadangan",
   "u": "Siswa menetapkan arah sesudah lulus dan membicarakannya dengan orang tua.",
   "x": ["Mengetahui syarat jalan yang ia pilih, termasuk mata pelajaran TKA-nya.", "Menerima bahwa jalan cadangan sama berharganya.", "Menyampaikan rancangannya kepada orang tua."],
   "i": ["Siswa menulis jalan utama dan cadangan, lengkap dengan syarat, biaya, dan tenggatnya.", "Berpasangan, berlatih menyampaikannya kepada orang tua.", "Siswa mencocokkan mata pelajaran TKA dengan kedua jalan itu."],
   "q": ["Apa jalan utamamu, dan alasannya?", "Kalau itu tertutup, apa jalan berikutnya?", "Berapa biayanya, dan dari mana?", "Apa yang paling dikhawatirkan orang tuamu, dan jawabanmu?"],
   "buka": "/proposal-diri"
  },
  "12c": {
   "s": "Hari ini kita meninjau ulang rencanamu sebelum Januari.",
   "p": ["Susun tanggal pendaftaran yang berlaku untukmu.", "Tandai berkas yang sudah ada dan yang belum.", "Masih bingung? Bergabung dengan kelompok kecil bersama Guru BK."],
   "k": "Peminatan dan perencanaan individual",
   "b": "Karier",
   "f": "Pemeliharaan",
   "t": "Meninjau ulang sebelum Januari",
   "u": "Siswa memeriksa kembali arahnya sebelum pendaftaran kampus dibuka.",
   "x": ["Mengetahui urutan tanggal pendaftaran.", "Tenang menghadapi hasil yang belum pasti.", "Melengkapi berkas yang diperlukan."],
   "i": ["Siswa menyusun tanggal pendaftarannya sendiri dari kalender kelas.", "Siswa menandai berkas yang sudah dan belum ada.", "Yang masih bingung bertemu Guru BK dalam kelompok kecil."],
   "q": ["Apa yang berubah dari rencanamu sejak awal tahun ajaran?", "Berkas apa yang belum ada?", "Siapa yang bisa kamu tanyai soal jurusan itu?", "Apa rencanamu selama libur?"],
   "buka": "/proposal-diri"
  },
  "12d": {
   "s": "Ada banyak jalan sesudah lulus. Hari ini kamu memilih dua yang paling masuk akal untukmu.",
   "p": ["Tulis apa yang sedang kamu rasakan tentang rencanamu. Tidak perlu dibacakan.", "Lihat semua jalannya: SNBP, SNBT, kampus Islam negeri, kampus swasta, kuliah daring, bekerja, berwirausaha.", "Pilih dua, lalu tulis tanggal dan syarat masing-masing."],
   "k": "Layanan responsif",
   "b": "Karier",
   "f": "Perbaikan",
   "t": "Jalanku tidak hanya satu",
   "u": "Siswa yang tidak masuk kuota SNBP tetap punya arah yang jelas.",
   "x": ["Mengetahui jalan lain: SNBT, seleksi kampus Islam negeri, kampus swasta, kuliah daring, bekerja, atau berwirausaha.", "Memandang dirinya tetap berharga.", "Memilih langkah berikutnya beserta tanggalnya."],
   "i": ["Mulai dari yang mereka rasakan. Beri waktu.", "Perlihatkan semua jalan beserta tanggal, biaya, dan syaratnya.", "Tiap siswa memilih dua jalan dan menulis langkah pekan ini."],
   "q": ["Apa yang paling kamu khawatirkan sekarang?", "Dari semua jalan ini, mana dua yang paling masuk akal untukmu?", "Apa langkah pertamamu pekan ini?", "Siapa yang akan menemanimu?"],
   "buka": "/jalan-bakti"
  }
 },
 "pakai": {
  "12b": "12a",
  "12e": "12d",
  "12f": "12d",
  "12g": "12d",
  "12h": "12d",
  "12i": "12d"
 }
};

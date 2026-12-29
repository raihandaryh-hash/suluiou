// Satu tahun bersama mereka: cerita Guru BK yang mengikuti kalender sekolah sungguhan.
// Akar (Raihan): 28 Des 2026 BK «salah satu … soul dari Sulu»; 29 Des 2026 22.44 «Every game must have a story, right?»; 6 Jul «implemented by Guru BK, that fosters co-agency between the students, and their teachers, and their parents».
// Delapan musimnya sama dengan momen Guru BK di penanggalanData.ts, jadi tanggalnya selalu ikut tahun berjalan.
// Bentuk ditiru dari kalender tahunan ASCA (konselor sekolah Amerika) dan cerita bercabang: dua pilihan yang sama-sama masuk akal, lalu akibatnya. Tidak ada nilai atau kalah.
export type IdMusim = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h";
export interface Musim { judul: string; adegan: string[]; pilih: [[string, string], [string, string]]; kerja: string; tombol: [string, string]; bukti?: { t: string; s: string; u: string } }
export const MUSIM: Record<IdMusim, Musim> = {
  a: { judul: "Nama tanpa catatan", adegan: ["Daftar siswa baru sudah di meja Anda. Kepala sekolah minta program setahun selesai Jumat.", "Di daftar kelas 10 ada nama Dimas. Di sebelahnya kosong."],
    pilih: [["Selesaikan programnya dulu", "Programnya rapi dan tepat waktu. Nama Dimas tetap tanpa catatan sampai September."], ["Keliling kelas 10 satu jam, hafalkan sepuluh nama", "Programnya baru selesai Sabtu. Dimas salah satu dari sepuluh nama itu. Ia duduk paling belakang dan menggambar di meja."]],
    kerja: "Program setahun Anda sudah tersusun dengan tanggalnya. Tinggal disalin, supaya jamnya bisa dipakai untuk hafal nama.", tombol: ["Lihat kegiatan pertama", "#kegiatan"] },
  b: { judul: "Surat sakit keempat", adegan: ["Dimas sudah empat hari tidak masuk. Suratnya selalu ada: sakit.", "Wali kelasnya bilang, “Tunggu lima dulu, Bu. Aturannya begitu.”"],
    pilih: [["Tunggu surat kelima", "Surat kelima tidak pernah datang. Dimas berhenti mengirim surat."], ["Kirim pesan ke ibunya: “Dimas sudah empat hari tidak masuk. Kami menunggunya.”", "Ibunya kaget. Ia mengira baru sekali. Besoknya Dimas datang. Terlambat, tetapi datang."]],
    kerja: "Pilih satu siswa yang mulai sering tidak masuk. Sebutkan jumlah harinya ke orang tuanya, tanpa menuduh.", tombol: ["Buka panduan bicara", "#bicara"],
    bukti: { t: "Di Amerika, surat yang memberi tahu orang tua jumlah absen anaknya yang sebenarnya menurunkan absen kronis sedikitnya 10 persen. Banyak orang tua mengira angkanya jauh lebih kecil.", s: "Rogers & Feller (2018), Nature Human Behaviour", u: "https://www.hks.harvard.edu/publications/reducing-student-absences-scale-targeting-parents-misbeliefs" } },
  c: { judul: "Yang berputar di pojok kelas", adegan: ["Semua orang mengurus ujian kelas 12. Jam BK kelas 10 kosong dua minggu.", "Dimas dan tiga temannya menunduk ke satu HP. Anda mengenal gambar yang berputar itu."],
    pilih: [["Sita HP-nya", "HP disita. Besoknya mereka pindah ke belakang kantin."], ["Pakai jam kosong itu untuk “Duduk di kursi bandar”", "Kelasnya ramai. Dimas yang menghitung paling cepat. Di akhir ia bertanya, “Jadi ayah saya pelanggan terbaiknya, ya, Bu?”"]],
    kerja: "Satu jam di kelas, tanpa persiapan panjang. Kelas menjadi bandarnya, lalu melihat sendiri siapa yang habis.", tombol: ["Buka tirai judi online", "/tirai/judol"] },
  d: { judul: "Pintu yang terbuka sedikit", adegan: ["Laporan semester harus masuk sore ini.", "Dimas berdiri di pintu sesudah bel pulang. Ia tidak duduk. “Ibu sibuk?”"],
    pilih: [["“Sebentar, ya. Ibu selesaikan ini dulu.”", "Waktu Anda menoleh, pintunya kosong. Laporannya masuk tepat waktu."], ["Tutup laptopnya", "Empat puluh menit. Ia bercerita tentang ayahnya, utang, dan adiknya. Laporannya masuk besok pagi, dan tidak ada yang bertanya."]],
    kerja: "Laporan semester bisa disusun dari yang sudah Anda catat di sini, supaya pintunya bisa tetap terbuka.", tombol: ["Catat satu kegiatan", "#sesudah"] },
  e: { judul: "Pesan jam sebelas malam", adegan: ["Satu angka yang salah bisa membuat seorang anak gagal mendaftar. Anda masih mencocokkan nilai.", "Nisa, kelas 12, mengirim pesan: “Bu, saya kayaknya nggak usah daftar aja. Di rumah butuh saya kerja.”"],
    pilih: [["Balas besok pagi, sesudah datanya aman", "Paginya ia menjawab, “Nggak apa-apa, Bu. Sudah saya putuskan.” Datanya aman. Namanya tidak ada di sana."], ["Balas satu kalimat: “Namamu Ibu masukkan dulu. Besok kita bicarakan dengan ibumu.”", "Namanya masuk. Dua hari kemudian ibunya datang, masih memakai celemek warung, dan bertanya soal KIP Kuliah."]],
    kerja: "Jaga datanya. Kelas 10 dan 11 bisa diisi guru lain dengan bahan yang sudah jadi.", tombol: ["Ambil bahan untuk guru lain", "#kegiatan"] },
  f: { judul: "Jembatan di sudut kertas", adegan: ["Dimas mengumpulkan pilihan mata pelajarannya. Isinya sama persis dengan teman sebangkunya.", "Di sudut kertas ada gambar jembatan. Rapi sekali."],
    pilih: [["Terima lembarnya. Masih ada dua ratus lagi", "Ia masuk pilihan yang sama dengan temannya. Dua bulan kemudian temannya pindah kelas."], ["“Ini kamu yang gambar?”", "“Itu jembatan dekat rumah, Bu. Hampir ambruk.” Hari itu ia mengganti dua pilihannya, dan bisa menjelaskan kenapa."]],
    kerja: "Bawa satu kelas 10 ke kampungnya sendiri. Yang mengusik mereka di sana sering lebih jelas daripada hasil tes.", tombol: ["Buat kampung kelas", "/kakak"] },
  g: { judul: "Yang tidak membalas pesan", adegan: ["Pengumuman keluar pukul tiga. Grup guru penuh ucapan selamat.", "Nisa tidak membalas pesan siapa pun."],
    pilih: [["Kumpulkan yang lolos di aula, foto bersama", "Fotonya bagus. Nisa melihatnya dari kamar."], ["Hubungi yang tidak lolos lebih dulu, satu per satu", "Dua puluh tiga telepon. Nisa mengangkat di dering terakhir. Ia belum mau membicarakan rencana cadangan. Ia hanya ingin ada yang tahu."]],
    kerja: "Mulai dari mereka yang diam. Kalimat pertamanya ada di panduan “Tidak diterima”.", tombol: ["Buka panduan bicara", "#bicara"] },
  h: { judul: "Kolom yang tidak ada", adegan: ["Lembar evaluasi bertanya berapa layanan yang terlaksana.", "Di laci Anda ada kertas dari Dimas. Gambar jembatan yang sama, kali ini dengan ukuran."],
    pilih: [["Isi angkanya", "Angkanya lengkap. Tidak ada kolom untuk gambar jembatan."], ["Isi angkanya, lalu tulis tiga nama yang berubah tahun ini", "Tahun depan, daftar itulah yang pertama Anda baca."]],
    kerja: "Tulis satu hal baik yang Anda lihat pada seorang siswa, lalu kirimkan kepadanya sebelum libur.", tombol: ["Tulis untuknya", "/panggil"] },
};
export const URUTAN_MUSIM: IdMusim[] = ["a", "b", "c", "d", "e", "f", "g", "h"];
export const TAHUN = {
  judul: "Satu tahun bersama mereka", isi: "Delapan musim menurut kalender sekolah Anda. Di tiap musim ada satu kejadian, dua pilihan yang sama-sama masuk akal, dan satu hal yang bisa dikerjakan pekan ini.",
  kini: "Sekarang", pilih: "Apa yang Anda lakukan?", ganti: "Lihat pilihan yang lain", pekan: "Pekan ini, sungguhan", berikut: "Musim berikutnya", dasar: "Dasarnya",
  akhir: "Akhir tahun", akhirIsi: (n: number) => (n >= 5 ? "Dimas naik kelas. Ia masih sering terlambat. Di kelas 11 ia memimpin empat temannya mengukur jembatan itu, dan suratnya sampai ke kelurahan. Nisa kuliah sambil menjaga warung, dan ibunya menyimpan nomor Anda dengan nama “Bu Guru”." : "Dimas naik kelas dengan catatan. Nisa bekerja di toko, dan masih menyimpan brosur kampusnya. Cerita mereka belum selesai. Tahun depan nama mereka ada di daftar Anda lagi."),
  jujur: "Dimas dan Nisa rekaan. Tidak ada pilihan yang salah di sini. Indonesia baru punya sekitar 67.000 Guru BK dari 157.802 yang dibutuhkan (ABKIN dari Dapodik, akhir 2025), jadi yang disarankan tiap musim selalu satu hal kecil.",
};

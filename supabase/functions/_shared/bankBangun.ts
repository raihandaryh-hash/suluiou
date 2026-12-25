// Contoh hal yang pernah dibangun orang per tantangan (id sama dengan subTantangan di src/data/jalanBaktiContent.ts).
// Ringkasan bank mesin v2: hal yang dibangun + dua pekerjaan nyata (KBJI) yang membangunnya. Hanya pembuka pikiran model;
// tidak pernah ditampilkan mentah ke pengguna.
export const BANK_BANGUN: Record<string, string[]> = {
  k1a: [
    "Jalur konsultasi jarak jauh, supaya petugas di pelosok bisa bertanya ke dokter lain saat menghadapi kasus sulit (Dokter spesialis penyakit dalam, Pengembang aplikasi)",
    "Klinik di daerah terpencil yang dikelola cukup baik sehingga tenaganya betah bertahan (Administrator kesehatan, Perawat kesehatan masyarakat)",
    "Rantai pasok obat dan alat yang sampai sebelum stok habis (Apoteker, Manajer rantai pasokan)",
    "Peta kebutuhan tenaga kesehatan yang dipakai untuk menentukan penempatan (Ahli epidemiologi, Analis kebijakan)",
  ],
  k1b: [
    "Layanan curhat yang aman dan mudah dijangkau remaja, tersambung ke tenaga ahli (Konselor anak dan remaja, Psikolog klinis)",
    "Program di sekolah yang mengenali murid yang diam-diam kesulitan (Psikolog pendidikan, Pekerja sosial)",
    "Kelas untuk orang tua agar rumah menjadi tempat pertama untuk bercerita (Konselor keluarga, Penulis media interaktif)",
    "Perawatan lanjutan yang tidak putus bagi remaja dengan gangguan berat (Psikiater, Terapis okupasi)",
  ],
  k1c: [
    "Makanan bergizi dari bahan setempat yang murah dan disukai balita (Ahli teknik bahan makanan dan minuman, Ahli gizi kesehatan masyarakat)",
    "Sistem yang menemukan balita berisiko sebelum terlambat (Ahli epidemiologi, Analis basis data)",
    "Pendampingan ibu sejak hamil sampai anak berusia dua tahun (Bidan, Dokter spesialis anak)",
    "Air dan jamban sehat di lingkungan balita, karena sakit berulang ikut menghambat tumbuh (Sanitarian, Ahli teknik penyehatan lingkungan)",
  ],
  k2a: [
    "Alat yang memangkas pekerjaan administrasi guru (Analis bisnis teknologi, Pemrogram perangkat lunak)",
    "Sekolah yang mengatur beban kerja gurunya dengan adil (Analis organisasi dan metode, Psikolog organisasi)",
    "Bahan ajar siap pakai yang bagus, sehingga guru tidak selalu mulai dari nol (Koordinator kurikulum, Pengembang metode pendidikan)",
    "Aturan jam kerja dan upah guru yang lebih baik (Analis kebijakan, Advokat)",
  ],
  k2b: [
    "Kelas membaca Al-Qur'an untuk orang dewasa yang malu memulai (Penceramah agama, Manajer pusat komunitas masyarakat)",
    "Metode belajar membaca Al-Qur'an yang diuji dan mudah diikuti (Pengembang metode pendidikan, Dosen ilmu keagamaan)",
    "Aplikasi yang mendengarkan bacaan dan menunjukkan letak kelirunya, lalu menyambungkan ke guru (Perancang perangkat lunak, Perancang antarmuka web dan digital)",
    "Mushaf dan bahan belajar yang bisa dipakai penyandang disabilitas (Guru bagi murid tunanetra, Juru bahasa isyarat)",
  ],
  k2c: [
    "Ruang belajar di kampung dengan pembimbing yang tetap (Manajer lembaga bimbingan belajar, Guru sekolah dasar)",
    "Bimbingan arah studi bagi murid yang tidak punya tempat bertanya (Penasihat karier, Psikolog pendidikan)",
    "Bahan belajar mandiri yang bisa dipakai tanpa internet (Programmer multimedia, Desainer multimedia)",
    "Perpustakaan kecil yang hidup dan dikunjungi (Pustakawan, Arsitek gedung)",
  ],
  k3a: [
    "Rumah aman dan keluarga pengganti bagi anak yang kehilangan pengasuhan (Pekerja sosial, Manajer pelayanan keluarga)",
    "Pemulihan bagi anak yang pernah mengalami luka batin (Psikolog klinis, Terapis seni)",
    "Bantuan hukum supaya anak punya akta, wali, dan perlindungan (Advokat, Paralegal)",
    "Sistem yang mencatat anak yang luput dari sekolah dan layanan (Analis basis data, Penasihat kebijakan anak dan paud)",
  ],
  k3b: [
    "Perawatan di rumah bagi lansia yang tinggal sendiri (Spesialis perawat geriatri, Koordinator perawatan lansia)",
    "Pusat kegiatan harian tempat lansia bertemu dan tetap berkegiatan (Manajer pusat komunitas masyarakat, Terapis lansia)",
    "Rumah dan lingkungan yang aman bagi langkah yang melambat (Arsitek gedung, Desainer produk)",
    "Aturan dan pembiayaan perawatan lansia untuk jangka panjang (Penasihat kebijakan geriatri, Aktuaris)",
  ],
  k3c: [
    "Alat bantu gerak yang pas di badan dan harganya terjangkau (Prostetis, Ahli teknik biomedis)",
    "Tempat kerja dan usaha yang terbuka bagi penyandang disabilitas (Ahli penempatan kerja, Manajer personalia)",
    "Informasi yang bisa diakses semua orang (Juru bahasa isyarat, Perancang antarmuka web dan digital)",
    "Terapi yang bisa dilanjutkan di rumah (Terapis okupasi, Ahli terapi bicara)",
  ],
  k4a: [
    "Sistem angkut dan pilah sampah yang menjangkau rumah di tepi sungai (Perencana pengelolaan sampah, Kepala fasilitas pengelolaan sampah)",
    "Pabrik daur ulang kecil yang untung dari sampah setempat (Operator mesin pres daur ulang, Desainer produk)",
    "Pemantauan mutu sungai yang hasilnya terbuka bagi warga (Analis mutu air, Auditor lingkungan)",
    "Pemulihan bantaran sungai (Spesialis restorasi lingkungan, Arsitek lanskap)",
  ],
  k4b: [
    "Listrik surya untuk desa, sekolah, atau perahu nelayan (Ahli teknik sistem energi surya, Teknisi listrik)",
    "Pembangkit skala kecil dari air, panas bumi, atau limbah tani (Ahli teknik pembangkit listrik, Ahli panas bumi)",
    "Usaha energi yang sanggup hidup tanpa terus bergantung pada bantuan (Manajer pengembangan bisnis, Analis ekonomi)",
    "Jaringan dan penyimpanan yang menjaga listrik bersih tetap stabil (Ahli teknik jaringan listrik, Ahli teknik listrik (umum))",
  ],
  k4c: [
    "Peringatan dini yang benar-benar sampai dan dipahami warga (Ahli hidrometeorologi, Insinyur telekomunikasi)",
    "Peta risiko sampai tingkat kampung (Ahli pemetaan digital (SIG), Ahli geologi)",
    "Rumah dan bangunan umum yang tahan guncangan (Ahli teknik konstruksi bangunan, Inspektur bangunan)",
    "Rencana tata ruang yang menjauhkan warga dari bahaya (Perencana lahan, Analis kebijakan)",
  ],
  k5a: [
    "Pembukuan sederhana yang membuat pemilik usaha tahu untung ruginya (Akuntan manajemen, Pengembang aplikasi)",
    "Merek, kemasan, dan jalur jual baru untuk produk tetangga (Spesialis pemasaran digital, Desainer grafis)",
    "Modal bagi hasil yang adil untuk usaha kecil (Manajer koperasi, Konsultan bisnis)",
    "Produksi bersama supaya usaha kecil sanggup melayani pesanan besar (Manajer rantai pasokan, Ahli teknik efisiensi industri)",
  ],
  k5b: [
    "Bimbingan keluar dari utang, langkah demi langkah (Perencana keuangan, Konselor keluarga)",
    "Koperasi syariah tempat keluarga meminjam tanpa bunga (Manajer koperasi, Auditor)",
    "Perlindungan bersama ketika sakit atau gagal panen (Aktuaris, Pengembang aplikasi)",
    "Pembelaan bagi keluarga yang terjerat pinjaman ilegal (Advokat, Spesialis forensik digital)",
  ],
  k5c: [
    "Wakaf produktif: tanah yang menghasilkan untuk umat (Manajer properti, Notaris)",
    "Penyaluran zakat yang membantu penerima berdaya (Ahli statistik terapan, Pekerja sosial)",
    "Lembaga zakat yang laporannya bisa dibaca siapa pun (Auditor, Perancang sistem)",
    "Layanan yang memudahkan orang menunaikan zakat dan wakaf (Perancang antarmuka web dan digital, Dosen ilmu keagamaan)",
  ],
  k5d: [
    "Pelatihan singkat yang disusun bersama perusahaan yang butuh orang (Spesialis pengembangan tenaga kerja, Analis pekerjaan)",
    "Usaha baru yang mempekerjakan pemuda setempat (Direktur usaha, Manajer pengembangan bisnis)",
    "Jalan kembali bagi yang putus sekolah (Konselor anak dan remaja, Guru pendidikan kejuruan menengah atas)",
    "Layanan yang mempertemukan pemuda dan pekerjaan di daerahnya (Ahli penempatan kerja, Pengembang aplikasi)",
  ],
  k6a: [
    "Pertanian yang hasilnya sepadan, sehingga anak muda mau kembali (Manajer pertanian tanaman pangan, Ahli agronomi)",
    "Alat dan mesin kecil yang meringankan kerja di sawah (Ahli teknik pertanian, Teknisi pertanian presisi)",
    "Lahan tidur yang digarap bersama dengan bagi hasil yang adil (Manajer koperasi, Notaris)",
    "Jalur jual langsung dari petani ke pembeli (Manajer rantai pasokan, Pengembang aplikasi)",
  ],
  k6b: [
    "Pengolahan hasil bumi di desa asalnya (Ahli teknik bahan makanan dan minuman, Manajer produksi dan operasional industri pengolahan)",
    "Produk baru dari bagian panen yang selama ini terbuang (Manajer pengembangan produk, Ilmuwan riset ekonomi sirkular)",
    "Merek daerah yang dikenal dan terlindungi (Spesialis kekayaan intelektual, Spesialis pemasaran)",
    "Jalan ekspor bagi kelompok tani (Manajer mutu, Agen pengiriman ekspor)",
  ],
  k6c: [
    "Benih unggul yang cocok dengan tanah dan iklim setempat (Ahli agronomi, Ahli penelitian tanah)",
    "Pangan pokok lokal yang enak dan praktis dimasak (Ahli teknik bahan makanan dan minuman, Chef masakan nusantara)",
    "Budidaya ikan dan ternak yang efisien (Manajer produksi budidaya ikan, Ahli nutrisi satwa)",
    "Lumbung dan cadangan pangan daerah yang dikelola modern (Manajer gudang, Analis ekonomi)",
  ],
  k6d: [
    "Jaringan air bersih desa yang sanggup dirawat warganya (Ahli teknik pengairan, Operator mesin pengolahan air)",
    "Penyaring air murah untuk rumah dan sekolah (Ahli teknik kimia, Desainer produk)",
    "Pencarian dan perlindungan mata air (Ahli hidrologi, Manajer konservasi air)",
    "Pengujian air yang bisa diminta warga (Analis mutu air, Sanitarian)",
  ],
  k7a: [
    "Pekerjaan baru di desa yang membuat orang terdidik mau pulang (Direktur usaha, Koordinator operasional desa wisata)",
    "Rencana desa yang dibuat dari data dan suara warga (Perencana lahan, Ahli pemetaan digital (SIG))",
    "Internet dan layanan digital yang membuka kerja jarak jauh (Administrator jaringan, Konsultan sistem)",
    "Jaringan perantau yang menanam ilmu dan modal di kampungnya (Manajer investasi, Ahli sosiologi)",
  ],
  k7b: [
    "Masjid dan yayasan dengan keuangan yang rapi dan terbuka (Akuntan keuangan, Auditor)",
    "Rencana jangka panjang lembaga (Manajer perencanaan strategis, Analis organisasi dan metode)",
    "Usaha milik lembaga yang membiayai layanannya (Manajer pengembangan bisnis, Konsultan bisnis)",
    "Sistem data jamaah dan program yang dipakai bersama (Perancang sistem, Spesialis tata kelola keamanan siber)",
  ],
  k7c: [
    "Saluran aduan warga yang dijawab dan bisa dipantau (Analis bisnis teknologi, Pengembang web)",
    "Liputan mendalam tentang masalah yang jarang diberitakan (Wartawan media digital, Sutradara film dokumenter)",
    "Survei dan data warga yang tidak bisa diabaikan (Ahli statistik terapan, Ahli sosiologi)",
    "Pendampingan hukum dan usulan aturan bersama warga (Advokat, Analis kebijakan)",
  ],
};

// Tangga: dari satu masalah di kampung sampai ke puncak yang dipilih siswa, dihitung mundur per semester.
// KEPUTUSAN (arah) Raihan 30 Des 2026 01.24: «antara impact, antara local, antara suar itu … tidak saling meniadakan dengan aiming high»; «act local, think global»;
// «harus ada something that is sustainable for the future … like AI»; contohnya portofolio sejak kelas 1 SMA, aplikasi untuk UMKM yang awalnya gratis lalu berbayar, kemudian beasiswa.
// Tiap anak tangga berguna sendiri: kalau pintu puncaknya tidak terbuka, yang sudah dibangun tetap milik siswa. Menambah bidang atau puncak cukup di berkas ini.
export type IdPuncak = "kampus" | "dunia" | "usaha" | "temu" | "pimpin";
export type IdBidang = "kode" | "benda" | "jual" | "ajar" | "rawat" | "tanam" | "cerita" | "hitung" | "ilmu" | "coba";
export interface Fakta { t: string; s: string; u: string }
export interface Puncak { judul: string; arti: string; dicari: string; tertutup: string; fakta: Fakta[] }
/** [yang dibangun, yang dipelajari, latihan sepuluh menit yang bisa diulang] */
export type Anak = [string, string[], string];
export interface Bidang { label: string; arah: string; anak: [Anak, Anak, Anak, Anak, Anak] }
export const ANAK_TANGGA = [
  { judul: "Bisa", isi: "Satu karya kecil yang jadi.", bukti: "Foto atau video sebelum dan sesudahnya." },
  { judul: "Dipakai orang", isi: "Satu orang sungguhan terbantu.", bukti: "Nama pemakainya dan satu kalimat darinya." },
  { judul: "Dibayar", isi: "Ada yang mau membayar, karena memang berguna.", bukti: "Catatan uang masuk dan keluar." },
  { judul: "Sampai jauh", isi: "Orang di luar daerahmu melihat dan memakainya.", bukti: "Satu halaman portofolio berbahasa Inggris." },
  { judul: "Menyalakan yang lain", isi: "Kamu kembali membawa ilmu, uang, atau jaringannya ke tempat asalmu.", bukti: "Nama orang-orang yang jalannya kamu buka." },
] as const;
const MIT_BIAYA = "https://sfs.mit.edu/undergraduate-students/how-we-calculate-aid/what-we-consider", MIT_SYARAT = "https://mitadmissions.org/apply/firstyear/deadlines-requirements/", MIT_ANGKA = "https://mitadmissions.org/apply/process/stats/", NIST = "https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards", GARUDA = "https://pendidikan.harianjogja.com/r-1280016/beasiswa-garuda-2027-dibuka-cek-13-syarat-dan-jadwal-seleksinya", WEF = "https://www.weforum.org/publications/the-future-of-jobs-report-2025/in-full/3-skills-outlook/";
export const PUNCAK: Record<IdPuncak, Puncak> = {
  kampus: { judul: "Kuliah di kampus terbaik dunia, dibiayai penuh", arti: "Belajar di tempat ilmunya dibuat, lalu pulang membawanya.", dicari: "Nilai yang kuat sejak kelas 10, bahasa Inggris, dan karya yang sudah dipakai orang.",
    tertutup: "Rapor, bahasa Inggris, dan karyamu tetap berlaku untuk kampus lain di dalam dan luar negeri, dan orang yang kamu bantu tetap terbantu.",
    fakta: [
      { t: "Beasiswa Garuda dari pemerintah membiayai S1 di luar negeri. Rata-rata rapor semester 1 sampai 4 minimal 85, jadi nilai kelas 10 sudah dihitung.", s: "Harian Jogja, seleksi 2027", u: GARUDA },
      { t: "Syarat lainnya: IELTS 6,5, SAT 1.200 atau Tes Bakat Skolastik 1.000, dan skor IQ 120. Diajukan waktu kelas 12.", s: "Harian Jogja, seleksi 2027", u: GARUDA },
      { t: "MIT memilih tanpa melihat kemampuan membayar, lalu menutup seluruh kebutuhan biayanya, termasuk untuk pelajar dari luar Amerika.", s: "MIT Student Financial Services", u: MIT_BIAYA },
      { t: "MIT meminta SAT atau ACT. Portofolio karya boleh disertakan: untuk pembuat alat, peneliti, dan seniman.", s: "MIT Admissions", u: MIT_SYARAT },
      { t: "Pintunya sempit: 6.469 pelajar dari luar Amerika melamar ke angkatan 2030, 122 diterima. Lamar juga ke beberapa kampus lain.", s: "MIT Admissions", u: MIT_ANGKA },
    ] },
  dunia: { judul: "Kerja untuk dunia, tinggal di kampung sendiri", arti: "Pekerjaanmu dipakai orang di negara lain, hidupmu tetap dekat keluarga.", dicari: "Karya yang bisa dilihat siapa saja, bahasa Inggris tertulis, dan janji yang ditepati tanpa diawasi.",
    tertutup: "Orang yang bisa menunjukkan karyanya juga dicari di kotamu sendiri.",
    fakta: [
      { t: "Alat kerja pembuat perangkat lunak dibuka gratis untuk pelajar umur 13 tahun ke atas, termasuk siswa sekolah menengah.", s: "GitHub Student Developer Pack", u: "https://education.github.com/pack/join" },
      { t: "Pemberi kerja memperkirakan 39 persen keterampilan inti pekerja berubah sebelum 2030. Yang tumbuh paling cepat: AI dan data, keamanan jaringan, dan paham teknologi.", s: "World Economic Forum (2025)", u: WEF },
      { t: "Komputer kuantum kelak bisa membuka kunci yang menjaga data hari ini. Kunci penggantinya sudah dibakukan tahun 2024, dan perlu banyak orang untuk memasangnya.", s: "NIST, lembaga standar Amerika", u: NIST },
      { t: "Sebelum umur 18, kontrak dan uangnya diurus bersama orang tuamu.", s: "Catatan Sulu", u: "" },
    ] },
  usaha: { judul: "Punya usaha yang menggaji orang", arti: "Masalah yang kamu selesaikan menjadi nafkah bagi keluarga lain.", dicari: "Pelanggan yang kembali, catatan uang yang rapi, dan orang yang mau bekerja bersamamu.",
    tertutup: "Yang pernah menjual, menghitung, dan jatuh sekali jarang kehabisan cara mencari nafkah.",
    fakta: [
      { t: "Pemberi kerja memperkirakan 39 persen keterampilan inti pekerja berubah sebelum 2030. Usaha yang belajar memakai AI sejak sekarang punya waktu lebih panjang untuk menyesuaikan diri.", s: "World Economic Forum (2025)", u: WEF },
    ] },
  temu: { judul: "Menemukan sesuatu yang belum ada", arti: "Obat, alat, atau pengetahuan yang belum pernah ditemukan siapa pun.", dicari: "Rasa ingin tahu yang dicatat, matematika yang kuat, dan percobaan yang diulang.",
    tertutup: "Cara berpikir peneliti dipakai di mana saja: bertanya, menguji, dan mengaku kalau salah.",
    fakta: [
      { t: "Pelajaran komputasi kuantum tingkat universitas dari IBM bisa diikuti gratis. Bekal awalnya aljabar dan matematika SMA yang kuat.", s: "IBM Quantum Learning", u: "https://www.ibm.com/quantum/blog/iql-migration" },
      { t: "MIT menerima portofolio penelitian buatan siswa sebagai bahan tambahan lamaran.", s: "MIT Admissions", u: MIT_SYARAT },
    ] },
  pimpin: { judul: "Memimpin perubahan di daerahku", arti: "Desa, sekolah, atau lembaga yang membaik karena kamu memilih tinggal, atau pulang.", dicari: "Orang yang percaya padamu, masalah yang kamu pahami sampai angkanya, dan janji yang sudah kamu tepati.",
    tertutup: "Orang yang bisa mengajak orang bekerja bersama dibutuhkan di tempat mana pun.",
    fakta: [
      { t: "Pendidikan terakhir 56,4 persen kepala desa dan lurah adalah SMA. Ilmu yang kamu bawa pulang sangat terasa di sini.", s: "BPS, Podes 2025, lewat GoodStats", u: "https://data.goodstats.id/statistic/mayoritas-kepala-desa-di-indonesia-lulusan-sma-gzrXP" },
    ] },
};
export const BIDANG: Record<IdBidang, Bidang> = {
  kode: { label: "Ngoprek komputer dan HP", arah: "AI sudah bisa menulis banyak kode. Yang dicari orang yang tahu masalah mana yang pantas dipecahkan, bisa memeriksa hasil AI, dan dipercaya pemakainya.", anak: [
    ["Kalkulator laba untuk satu warung, jalan di HP.", ["logika dasar", "HTML dan JavaScript", "menyimpan karya di GitHub"], "tulis kode sepuluh menit"],
    ["Dipasang di satu warung sungguhan. Betulkan tiap kali pemiliknya bingung.", ["bertanya ke pemakai", "basis data", "merapikan tampilan"], "perbaiki satu hal kecil di aplikasiku"],
    ["Ditawarkan ke lima UMKM: gratis sebulan, lalu berlangganan.", ["menentukan harga", "menjaga data orang", "menjelaskan ke orang awam"], "tanya satu pemakai apa yang masih susah"],
    ["AI yang membaca nota dari foto. Kodenya terbuka di GitHub, ceritanya berbahasa Inggris.", ["cara kerja LLM dan API", "Python", "menulis teknis dalam bahasa Inggris"], "pelajari satu bagian kursus LLM"],
    ["Tim kecil: tiga adik kelas yang kamu latih, masing-masing memegang beberapa UMKM.", ["meninjau kode orang", "memimpin tim kecil", "mengelola uang bersama"], "tinjau satu hasil kerja adik kelas"] ] },
  benda: { label: "Membetulkan dan merakit barang", arah: "Alat di sekitarmu makin banyak berisi sensor dan program. Tukang servis yang paham kode bisa merancang alatnya sendiri.", anak: [
    ["Tiga barang rusak yang hidup lagi.", ["listrik dasar", "membaca skema", "keselamatan kerja"], "bongkar dan gambar satu bagian alat"],
    ["Pompa atau kipas satu tetangga. Datang lagi sebulan kemudian, tanya apa masih jalan.", ["mencari sebab kerusakan", "menyolder", "mencatat riwayat alat"], "catat satu kerusakan dan sebabnya"],
    ["Servis tiap Sabtu, dengan daftar harga dan garansi seminggu.", ["menghitung biaya", "mengatur suku cadang", "melayani pelanggan"], "rapikan catatan servis"],
    ["Pompa yang mengabari lewat HP sebelum rusak. Cara membuatnya kamu tulis dalam bahasa Inggris.", ["mikrokontroler dan sensor", "pemrograman", "AI untuk membaca pola"], "coba satu rangkaian sensor kecil"],
    ["Satu teknisi muda di tiap RT, dan kamu pelatihnya.", ["menyusun panduan", "melatih orang", "merancang produk"], "ajari satu orang memakai satu alat"] ] },
  jual: { label: "Jualan dan menawarkan", arah: "AI membuat iklan jadi murah, jadi iklan ada di mana-mana. Yang tersisa untuk dimenangkan: kepercayaan dan pelanggan yang kembali.", anak: [
    ["Satu barang terjual ke sepuluh orang, tiap rupiahnya tercatat.", ["mencatat uang", "menentukan harga", "menawarkan dengan jujur"], "catat uang masuk dan keluar"],
    ["Satu warung yang penjualannya naik karena satu perubahanmu.", ["mengamati pembeli", "memotret barang", "membaca catatan jualan"], "amati satu pembeli dan catat"],
    ["Toko online tiga UMKM yang kamu urus, dibayar dari kenaikannya.", ["iklan digital", "akad dan bagi hasil", "melayani pelanggan"], "balas dan catat pertanyaan pembeli"],
    ["Katalog dua bahasa yang dibuat bersama AI, dan satu contoh barang yang dikirim ke pembeli luar negeri.", ["bahasa Inggris niaga", "syarat ekspor", "riset pasar dengan AI"], "tulis satu kalimat jualan berbahasa Inggris"],
    ["Usaha bersama yang sebagian untungnya menjadi modal warung lain.", ["laporan keuangan", "merekrut orang", "koperasi dan zakat usaha"], "tanya kabar satu usaha yang kubantu"] ] },
  ajar: { label: "Mengajari dan mendampingi orang", arah: "AI bisa menjawab hampir semua soal. Guru yang bisa membuat anak mau belajar, dan tahu kapan AI salah, makin berharga.", anak: [
    ["Satu anak yang jadi bisa satu hal karena kamu.", ["menjelaskan pelan", "bertanya balik", "mengamati"], "ajari satu anak sepuluh menit"],
    ["Lima anak selama sebulan, dan kamu mengukur bedanya.", ["membuat soal", "mencatat kemajuan", "mengatur kelas kecil"], "catat kemajuan satu anak"],
    ["Kelas sore berbayar, dengan kursi gratis bagi yang tidak mampu.", ["menyusun materi", "menentukan biaya", "bicara dengan orang tua"], "siapkan satu soal bagus"],
    ["Tutor AI untuk pelajaran tersulit di sekolahmu, diuji ke lima puluh anak.", ["cara kerja LLM", "memeriksa jawaban AI", "menulis hasil uji dalam bahasa Inggris"], "uji satu jawaban AI dan catat salahnya"],
    ["Sepuluh pengajar muda dari desa lain yang kamu latih.", ["melatih pelatih", "mengelola tim", "mencari dana"], "kirim satu tips ke sesama pengajar"] ] },
  rawat: { label: "Merawat orang", arah: "AI membantu membaca hasil pemeriksaan. Yang memegang tangan pasien, menenangkan, dan memutuskan bersama keluarganya tetap manusia.", anak: [
    ["Pertolongan pertama yang benar-benar kamu kuasai, dipraktikkan di rumah.", ["P3K", "biologi dasar", "mendengarkan"], "baca satu halaman tentang tubuh manusia"],
    ["Satu lansia atau ibu hamil yang kamu dampingi sebulan, dengan izin keluarganya.", ["mengukur tekanan darah", "mencatat", "tahu kapan harus ke Puskesmas"], "tanya kabar orang yang kudampingi"],
    ["Jasa menemani lansia kontrol ke Puskesmas.", ["menjaga rahasia orang", "mengatur waktu", "bicara dengan keluarga"], "rapikan catatan pendampingan"],
    ["Data Posyandu tanpa nama yang kamu olah: siapa yang perlu didatangi lebih dulu. Diikutkan ke lomba riset.", ["statistik", "AI kesehatan dan batasnya", "menulis penelitian"], "pelajari satu istilah kesehatan berbahasa Inggris"],
    ["Layanan jemput bola bersama Puskesmas, dan sekolah kesehatan untuk menguatkannya.", ["bekerja dengan pemerintah", "memimpin relawan", "ilmu kesehatan"], "latih satu relawan"] ] },
  tanam: { label: "Tani, ternak, dan alam", arah: "Cuaca makin sulit ditebak, orang tetap harus makan. Petani yang membaca data punya keputusan yang lebih baik.", anak: [
    ["Satu petak yang kamu rawat dan catat tiap hari.", ["tanah dan air", "hama", "mencatat"], "catat satu hal di kebun"],
    ["Dua cara di dua petak milik petani yang kamu kenal, lalu hasilnya dibandingkan.", ["percobaan sederhana", "kompos", "menghitung hasil panen"], "ukur dan catat satu tanaman"],
    ["Hasil panen yang sampai langsung ke sepuluh rumah.", ["pengemasan", "menentukan harga", "mengatur waktu tanam"], "hubungi satu pelanggan"],
    ["Sensor tanah dan AI yang mengenali penyakit daun. Datanya kamu buka untuk umum.", ["sensor", "AI untuk gambar", "menulis laporan berbahasa Inggris"], "potret dan beri nama satu penyakit daun"],
    ["Kelompok tani muda yang berbagi alat dan data.", ["koperasi", "melatih petani", "ilmu iklim"], "bagikan satu temuan ke petani lain"] ] },
  cerita: { label: "Menulis, menggambar, dan video", arah: "AI bisa membuat ribuan gambar dalam sejam. Cerita yang kamu lihat sendiri, dari orang yang percaya padamu, tidak bisa ia buat.", anak: [
    ["Video semenit tentang satu orang di kampungmu, dengan izinnya.", ["menulis naskah", "merekam", "menyunting"], "tulis lima kalimat"],
    ["Satu UMKM yang jadi dikenal lewat ceritamu.", ["wawancara", "desain", "mengukur hasil"], "gambar atau potret satu hal"],
    ["Paket konten bulanan untuk tiga pelanggan.", ["kontrak", "mengatur waktu", "melayani klien"], "kumpulkan satu ide cerita"],
    ["Ceritamu dalam bahasa Inggris, dibantu AI dan kamu periksa sendiri, dikirim ke media atau festival luar.", ["menulis bahasa Inggris", "memakai dan memeriksa AI", "hak cipta"], "terjemahkan satu paragraf ke bahasa Inggris"],
    ["Studio kecil yang melatih anak putus sekolah.", ["melatih orang", "mengelola uang", "mencari proyek"], "beri masukan untuk satu karya teman"] ] },
  hitung: { label: "Angka dan data", arah: "AI menghitung lebih cepat dari siapa pun. Yang ia butuhkan orang yang tahu pertanyaan mana yang penting, dan angka mana yang bohong.", anak: [
    ["Satu masalah di kampungmu yang akhirnya punya angka: berapa orang, berapa rupiah.", ["statistik dasar", "spreadsheet", "membuat grafik"], "kerjakan tiga soal matematika"],
    ["Hasil hitunganmu dipakai Ketua RT untuk memutuskan sesuatu.", ["menyajikan data", "bertanya yang tepat", "memeriksa kesalahan"], "periksa satu angka di berita"],
    ["Tiga usaha yang kamu bantu membaca catatan jualannya.", ["pembukuan", "menjelaskan angka", "menentukan harga jasa"], "buat satu grafik kecil"],
    ["Analisis data terbuka BPS dengan Python, terbit berbahasa Inggris, dan satu lomba data.", ["Python", "machine learning", "matematika lanjut"], "pelajari satu bagian Python"],
    ["Tim data desa: tiap keputusan punya angkanya.", ["memimpin tim", "menjaga data orang", "kebijakan publik"], "ajari satu orang membaca grafik"] ] },
  coba: { label: "Mencoba dan meneliti", arah: "AI bisa menebak jawabannya. Yang membuktikan tetap orang yang mau turun, mengukur, dan mengulang.", anak: [
    ["Satu pertanyaan di sekitarmu yang kamu jawab dengan percobaan sendiri.", ["menulis pertanyaan yang bisa diuji", "mengukur dengan benda di rumah", "mencatat percobaan"], "ukur satu hal yang sama di jam yang sama"],
    ["Hasil percobaanmu dipakai satu orang untuk mengubah caranya.", ["membandingkan dua cara dengan adil", "rata-rata dan grafik", "menjelaskan hasil ke orang awam"], "jelaskan satu hasil ukuranmu ke orang rumah"],
    ["Satu alat atau jasa ukur yang dibayar sekolah, warung, atau kelompok tani.", ["merakit sensor sederhana", "menghitung biaya alat", "menguji ketelitian alat ukur"], "rapikan satu catatan ukuran"],
    ["Satu penelitian kecil yang ikut lomba, dengan data berbulan-bulan dan ringkasan berbahasa Inggris.", ["membaca jurnal ilmiah", "statistik dasar", "memakai AI lalu memeriksa sumbernya"], "baca satu ringkasan penelitian"],
    ["Kelompok peneliti muda di kampungmu yang meneruskan pertanyaannya.", ["membimbing adik kelas", "etika penelitian", "mencari dana penelitian"], "bantu satu adik kelas merancang percobaan"] ] },
  ilmu: { label: "Mengaji dan ilmu agama", arah: "Orang makin sering bertanya soal agama ke AI. Dibutuhkan orang yang bisa membuka kitabnya, lalu berkata mana yang benar dan mana yang keliru.", anak: [
    ["Satu surah yang kamu hafal, pahami, dan bisa jelaskan.", ["tajwid", "bahasa Arab dasar", "adab belajar"], "murajaah satu halaman"],
    ["Satu orang yang tadinya malu belajar mengaji, sekarang bisa.", ["mengajar pelan", "ilmu tajwid", "mendengarkan"], "dengarkan satu orang membaca"],
    ["Kelas kecil seikhlasnya, atau jasa terjemah pendek.", ["nahwu dan sharaf", "menerjemahkan", "mengelola kelas"], "terjemahkan tiga kalimat Arab"],
    ["Jawaban AI tentang satu bab fikih, diuji terhadap kitabnya bersama gurumu, ditulis dalam dua bahasa.", ["membaca kitab", "cara kerja LLM", "menulis bahasa Arab atau Inggris"], "cek satu jawaban AI ke kitabnya"],
    ["Majelis yang ikut mengurus masalah di sekitarnya.", ["fikih sosial", "memimpin", "mengelola zakat"], "tanya satu jemaah apa yang sedang susah"] ] },
};
export const BEKAL_DUNIA: Array<{ judul: string; kenapa: string; di: string; u: string }> = [
  { judul: "Bahasa Inggris", kenapa: "Sebagian besar ilmu baru ditulis dalam bahasa ini, dan beasiswa ke luar negeri memintanya.", di: "LearnEnglish Teens dari British Council, gratis", u: "https://learnenglishteens.britishcouncil.org/" },
  { judul: "Cara kerja AI", kenapa: "Supaya kamu yang mengarahkan alatnya, dan tahu kapan ia salah.", di: "Elements of AI, gratis, tanpa syarat bisa kode", u: "https://www.elementsofai.com/" },
  { judul: "Membuat dengan LLM", kenapa: "Untuk anak tangga keempat, sesudah bisa Python.", di: "Kursus LLM Hugging Face, gratis", u: "https://huggingface.co/learn/llm-course/chapter1/1" },
  { judul: "Logika dan kode", kenapa: "Berguna di bidang apa pun, walau kamu tidak jadi pembuat aplikasi.", di: "CS50 Harvard, gratis, dari nol", u: "https://cs50.harvard.edu/x/" },
  { judul: "Matematika", kenapa: "Pintu ke AI, kuantum, dan keputusan uang yang waras.", di: "Khan Academy bahasa Indonesia, gratis", u: "https://id.khanacademy.org/" },
  { judul: "Amanah", kenapa: "Orang yang belum pernah bertemu kamu hanya punya satu pegangan: janjimu yang ditepati.", di: "Latih di rencana tiga puluh harimu", u: "/rencana-aksi" },
];
export const KELAS_TANGGA: Array<{ v: number; label: string }> = [{ v: 6, label: "Kelas 6" }, { v: 7, label: "Kelas 7" }, { v: 8, label: "Kelas 8" }, { v: 9, label: "Kelas 9" }, { v: 10, label: "Kelas 10" }, { v: 11, label: "Kelas 11" }, { v: 12, label: "Kelas 12" }, { v: 13, label: "Sudah lulus" }];
export const TEKS_TANGGA = {
  khas: { judul: "Bikin tangganya khas kamu", isi: "Yang di atas berlaku buat siapa saja. Ceritakan satu hal di sekitarmu, lalu Sulu menulis ulang kelima anak tangganya dari situ.", sudah: "Tangga ini dari ceritamu", sudahIsi: "Kalau ceritanya berubah, tulis ulang. Tangga umum masih ada.", tanya: "Apa yang mengusikmu, dan siapa yang kena?", contoh: "Misalnya: tomat bapakku sering dibuang karena harganya jatuh", tombol: "Tulis ulang tanggaku", ulang: "Tulis ulang lagi", tunggu: "Sebentar, dibaca dulu", umum: "Pakai tangga umum", catatan: "Ditulis AI dari ceritamu. Ubah atau tanyakan ke orang yang paham bidangnya.", masuk: "Masuk dulu, supaya Sulu bisa menulisnya.", masukTombol: "Masuk" },
  dariKampung: "Berangkat dari yang kamu pedulikan", lihatTangga: "Hitung jalannya ke sana", nantinya: "Sepuluh tahun lagi",
  buktiAda: "Yang sudah kamu kerjakan, ketuk kalau ini buktinya:",
  cariBelajar: "Cari cara belajarnya",
  judul: "Sejauh apa kamu mau sampai?", isi: "Menolong satu orang di kampungmu dan sampai ke ujung dunia itu satu jalan yang sama. Pilih puncaknya dulu. Kita hitung mundur sampai hari ini.",
  puncak: "Puncakku", puncakLain: "Atau tulis puncakmu sendiri", contohLain: "Misalnya: masuk MIT, lalu bikin pabrik sensor di Garut", kelas: "Kamu sekarang di", bidang: "Kamu paling suka", tangga: "Tanggamu", kini: "Kamu di sini", sekarang: "Yang kamu bangun sekarang", pelajari: "Yang perlu kamu pelajari", bukti: "Bukti yang harus ada",
  buktiIsi: "Tulis, atau tempel tautan", sampai: "Sudah. Naik satu anak tangga", turun: "Kembali ke anak tangga sebelumnya", penuh: "Kamu sudah di puncak tanggamu. Dari sini orang lain mulai mendaki.", hari: "Jadikan tiga puluh hari", hariIsi: (u: string) => `Latihan kecilnya: ${u}.`,
  dicari: "Yang dilihat orang di sana", fakta: "Yang perlu kamu tahu dari sekarang", tertutup: "Kalau pintunya tidak terbuka", arah: "Dunia sedang ke mana", bekal: "Bekal yang dipakai di semua puncak", dicek: "Dicek 30 Desember 2026. Syarat bisa berubah tiap tahun, jadi buka lagi sumbernya sebelum melamar.", simpan: "Tersimpan sendiri. Tanggamu ikut muncul di Proposal Diri.", proposal: "Lihat di Proposal Diri", ubah: "Ganti puncak, kelas, atau bidang", selesaiPilih: "Hitung tanggaku",
  dekat: "Mulainya tetap dari sini", dekatIsi: "Anak tangga pertama dan kedua selalu satu masalah nyata di dekatmu. Itu yang nanti membedakan ceritamu dari ribuan pelamar lain.", cari: "Cari masalah di kampungmu",
  punyamu: "Yang sudah kamu rancang di Jalan Bakti", saranBidang: "Dari yang sudah kamu tandai di Jalan Bakti", semua: "Lihat seluruh tangganya", kapan: "Mulai", sumber: "Sumber", dewasa: "Untuk siswa yang ingin sampai jauh: puncaknya dihitung mundur sampai semester ini, lengkap dengan bukti yang harus ada.", dariJalan: "Lihat sejauh apa ini bisa sampai", dariRencana: "Dari tanggamu", buka: "Hitung tanggaku",
  sulit: "Keadaanku", sulitIsi: "Tunjuk yang benar, supaya jalannya pas denganmu. Boleh dilewati.", akal: "Dengan keadaanmu", teduh: "Belum yakin? Mulai dari keadaanmu dulu",
  proposalJudul: "Jalan panjangku", lembarJudul: "Jalan panjangnya",
};

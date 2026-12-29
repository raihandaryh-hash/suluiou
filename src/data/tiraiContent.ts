// Di balik tirai: yang dilihat siswa tiap hari di angkot, warung, dan HP, tapi jarang dijelaskan orang dewasa.
// Akar (Raihan 29 Des 2026 23.37): «thoroughly blatant … opening the veils for them, in a safe space»; «jangan sampai anak-anak itu mengalami cognitive dissonance»; «make them into suar».
// Bentuk ditiru dari: Bad News (Cambridge), pemain memegang alat penipunya lalu kebal; Bryan, Yeager & Hinojosa (2019), membongkar cara remaja diperdaya; A Space for the Unbound (Mojiken), adegan sehari-hari Indonesia.
// Batas dari penelitian: program yang menakut-nakuti (Scared Straight) justru memperburuk. Karena itu tiap tirai berterus terang tentang caranya, lalu memberi kalimat, jalan keluar, dan orang yang bisa dituju.
// Jebakan uang dimainkan dari kursi pemiliknya. Jebakan antarorang dimainkan dari sisi yang menerima pesannya, supaya tidak menjadi pelajaran memperdaya orang.
import type { IdWajah } from "@/data/seratusContent";
export type IdTrik = "gratis" | "semua" | "tempat" | "pisah" | "aman" | "utang" | "hampir" | "takut";
export const TRIK: Record<IdTrik, { nama: string; isi: string; juga: string }> = {
  gratis: { nama: "Manis di depan", isi: "Yang pertama dibuat gampang, murah, atau menang. Harganya datang belakangan.", juga: "Bandar memberi menang di awal. Pengedar memberi yang pertama gratis." },
  semua: { nama: "“Semua orang juga begitu”", isi: "Kamu dibuat merasa aneh sendirian. Biasanya hitungannya bohong.", juga: "Dipakai geng, pacar yang memaksa, dan teman yang menawari obat." },
  tempat: { nama: "Mengisi yang kosong", isi: "Dia menemukan yang kamu butuhkan (teman, uang, tenaga, perhatian), lalu datang membawanya.", juga: "Hampir semua jebakan mulai dari sini, karena butuhnya memang nyata." },
  pisah: { nama: "Menjauhkanmu dari yang lain", isi: "Teman dan keluargamu dibuat kelihatan jahat atau iri, sampai yang tersisa cuma dia.", juga: "Pacar yang mengatur melakukannya pelan-pelan. Geng juga." },
  aman: { nama: "Dibikin kedengaran aman", isi: "Namanya diganti supaya nggak menakutkan: gim, dana cepat, obat warung, bukti sayang.", juga: "Kalau sesuatu harus diganti namanya dulu, tanya nama aslinya." },
  utang: { nama: "Bikin kamu berutang budi", isi: "Dia memberi sesuatu yang nggak kamu minta, lalu suatu hari menagih.", juga: "Ditraktir, dipinjami motor, diantar jemput. Tagihannya jarang berupa uang." },
  hampir: { nama: "“Sedikit lagi”", isi: "Kamu ditahan di depan pintu yang nggak pernah terbuka.", juga: "Di mesin judi, di pinjaman yang diperpanjang, di pacar yang janji berubah." },
  takut: { nama: "Mengancam kalau kamu pergi", isi: "Waktu yang manis sudah nggak mempan, dia memakai takut dan malumu.", juga: "Penagih menyebar kontakmu. Pacar mengancam menyebar foto. Malu itu senjata mereka, dan senjatanya hilang begitu kamu cerita ke satu orang." },
};
export type IdTirai = "judol" | "pinjol" | "pacar" | "geng" | "obat";
export interface Pesan { k: string; t: IdTrik; lain: [IdTrik, IdTrik]; kena: string; balas: string }
export interface Bantu { nama: string; isi: string; telp?: string; u?: string }
export interface Tirai {
  nama: string; w: IdWajah; adegan: string[]; sekolah: string; kosong: string; main: "bandar" | "pinjol" | "pesan"; mainJudul: string; mainIsi: string; pesan?: Pesan[];
  tampar: string[]; angka: Array<{ n: string; isi: string; s: string; u: string }>; tawar: string[]; rumah: { judul: string; isi: string[] }; ortu: string; kelas: string[]; bantu: Bantu[];
}
const BK: Bantu = { nama: "Guru BK, atau guru yang paling kamu percaya", isi: "Mulai dengan, “Bu, boleh cerita? Tolong dengarkan dulu sampai selesai.” Kamu nggak perlu cerita semuanya hari ini." };
const JIWA: Bantu = { nama: "Healing119, Kementerian Kesehatan", isi: "Gratis. Buat kamu atau orang rumahmu yang butuh bicara.", telp: "119 ekstensi 8", u: "https://www.healing119.id/" };
const SAPA: Bantu = { nama: "SAPA 129", isi: "Buat yang dipaksa, dipukul, dilecehkan, atau diancam fotonya disebar. WhatsApp 08111-129-129.", telp: "129", u: "https://laporsapa129.kemenpppa.go.id/" };
export const TIRAI: Record<IdTirai, Tirai> = {
  judol: {
    nama: "Judi online", w: "judol",
    adegan: ["Angkotnya ngetem. Sopirnya menunduk ke HP.", "Kamu lihat gambarnya berputar. Kamu tahu itu apa.", "Tukang cilok di depan sekolah juga. Nggak ada yang bilang apa-apa."],
    sekolah: "Judi itu haram.", kosong: "Benar. Tapi kenapa orang yang tahu itu haram tetap main tiap hari? Itu yang jarang dijelaskan.",
    main: "bandar", mainJudul: "Duduk di kursi bandar", mainIsi: "Ada 100 orang. Masing-masing menyetor Rp100 ribu ke mesinmu. Tugasmu cuma satu: bikin mereka nggak berhenti.",
    tampar: ["Sopir angkot itu sedang bekerja untuk bandar.", "Dia menarik penumpang dari subuh, lalu menyetor hasilnya malam-malam.", "Mesinnya nggak perlu curang. Cukup membuat dia nggak berhenti."],
    angka: [{ n: "66.700", isi: "anak umur 11 sampai 16 tahun terhubung ke transaksi judi online sepanjang 2025.", s: "PPATK, dikutip CNN Indonesia, 23 Juli 2026", u: "https://www.cnnindonesia.com/ekonomi/20260723091346-92-1383923/ppatk-beber-103-ribu-anak-remaja-terhubung-transaksi-judi-online" },
      { n: "51", isi: "penelitian ditinjau: hampir menang membuat orang terus main, dan kalah yang dirayakan membuat orang mengira ia sering menang.", s: "Barton dkk. (2017), Journal of Gambling Studies", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5663799/" }],
    tawar: ["“Aku tahu cara mesinnya kerja. Nggak, makasih.”", "“Yang kamu tunjukin itu yang menang. Yang kalah mana?”", "“Kalau mau seru-seruan, futsal aja yuk.”"],
    rumah: { judul: "Kalau itu ayahmu, ibumu, atau abangmu", isi: ["Ini tanggung jawab orang dewasanya. Kamu nggak menyebabkannya, dan kamu nggak wajib menutup utangnya.", "Cari waktu dia nggak sedang main. Bilang yang kamu lihat dan yang kamu rasakan: “Yah, semalam aku lihat Ayah belum tidur. Aku khawatir.”", "Jangan serahkan tabunganmu, KTP, atau akunmu, walaupun dia bilang ini yang terakhir.", "Ajak satu orang dewasa lain: paman, nenek, ustaz, Pak RT. Jangan memikulnya sendirian."] },
    ortu: "“Ayah atau Ibu mau cerita sesuatu yang memalukan, supaya kamu nggak kena.” Kalau di keluarga ada yang main, sebutkan. Anak biasanya sudah tahu.",
    kelas: ["Siapa yang pernah lihat orang main judi online minggu ini? Di mana? Nggak usah sebut nama.", "Kenapa iklannya cuma menampilkan yang menang?", "Kenapa orang yang tahu itu haram dan rugi tetap main?"],
    bantu: [BK, JIWA],
  },
  pinjol: {
    nama: "Pinjaman online ilegal", w: "pinjol",
    adegan: ["Ibu-ibu di teras tiba-tiba diam waktu kamu lewat.", "HP-nya bunyi terus. Nggak ada yang diangkat.", "Besoknya satu grup keluarga menerima pesan: “Tolong sampaikan ke Ibu Anu, bayar utangnya.”"],
    sekolah: "Hiduplah hemat.", kosong: "Benar. Tapi orang jarang meminjam karena boros. Biasanya ada yang sakit, sekolah harus dibayar, atau dagangan sepi. Ada orang yang menunggu saat itu datang.",
    main: "pinjol", mainJudul: "Kamu yang punya aplikasinya", mainIsi: "Sari butuh Rp700 ribu buat berobat. Aplikasimu menulis “pinjaman Rp1 juta, cair 5 menit”. Uang yang sampai cuma Rp700 ribu, dan seminggu lagi dia harus mengembalikan Rp1 juta.",
    tampar: ["Mereka nggak pernah mau utangnya lunas.", "Utang yang lunas berhenti menghasilkan uang.", "Waktu Sari nggak sanggup lagi, mereka menagih lewat rasa malunya."],
    angka: [{ n: "100%", isi: "batas tertinggi seluruh bunga, biaya, dan denda pinjaman legal, dihitung dari uang yang dipinjam. Pinjol ilegal nggak mengikuti batas apa pun.",
      s: "SEOJK 19/2025, dikutip Suara.com, 24 November 2026",
      u: "https://www.suara.com/lifestyle/2026/11/24/071500/batas-maksimal-denda-keterlambatan-pinjol-resmi-ojk-2026" },
      { n: "18", isi: "umur paling muda untuk meminjam di aplikasi legal, dan harus punya penghasilan. Kalau ada yang mau meminjami anak sekolah, kamu sudah tahu dia siapa.", s: "OJK, dikutip CNBC Indonesia, 2 Januari 2025", u: "https://www.cnbcindonesia.com/market/20250102091905-17-600154/kini-minjam-duit-di-pinjol-mesti-punya-gaji-usia-18-tahun" }],
    tawar: ["“Yang sampai ke tanganku berapa? Yang harus balik berapa? Kapan?” Tiga pertanyaan ini cukup.", "“Aku cek dulu di OJK.” Telepon 157.", "“Aku nggak bisa kasih KTP atau foto KTP.” Ini juga berlaku buat teman."],
    rumah: { judul: "Kalau orang rumahmu yang ditagih", isi: ["Berhenti meminjam untuk menutup pinjaman lain. Ini yang paling sulit, dan paling menentukan.", "Bantu tulis semuanya di satu kertas: aplikasi apa, uang yang diterima, yang sudah dibayar, yang ditagih.", "Simpan tangkapan layar ancaman. Itu bukti.", "Kalau kontakmu ikut diteror, balas sekali: “Saya nggak ikut meminjam.” Lalu blokir."] },
    ortu: "“Kalau suatu hari kamu butuh uang dan malu bilang, bilang ke Ibu dulu. Ibu lebih sanggup dengar itu daripada dengar penagih.”",
    kelas: ["Kalau keluarga butuh uang besok pagi, ke mana saja mereka bisa pergi sebelum ke aplikasi?", "Kenapa penagih menghubungi teman dan saudara, padahal mereka nggak meminjam?", "Apa yang bisa dibuat satu RT supaya nggak ada yang perlu ke sana? Arisan? Kas darurat?"],
    bantu: [{ nama: "Kontak OJK", isi: "Cek aplikasi itu berizin atau tidak, dan laporkan yang ilegal.", telp: "157", u: "https://kontak157.ojk.go.id/" }, { nama: "Polisi", isi: "Kalau ada ancaman atau penyebaran foto dan data. Bawa tangkapan layarnya, dan ajak orang dewasa.", telp: "110" }, JIWA],
  },
  pacar: {
    nama: "Pacaran, dipaksa, dan hamil", w: "nikah",
    adegan: ["Ada teman sekelasmu yang tiba-tiba nggak masuk lagi.", "Guru bilang dia pindah. Semua orang tahu dia nggak pindah.", "Yang cowok masih duduk di bangku yang sama."],
    sekolah: "Jangan pacaran. Jangan dekat-dekat zina.", kosong: "Benar, dan ada alasannya. Tapi nggak ada yang bilang bagaimana biasanya itu terjadi: pelan-pelan, lewat kalimat yang kedengarannya sayang.",
    main: "pesan", mainJudul: "Baca pesannya. Apa triknya?", mainIsi: "Pesan ini masuk ke HP Wulan, dua tahun lalu. Waktu itu dia kira ini cinta.",
    pesan: [
      { k: "Cuma kamu yang ngerti aku. Temen-temenmu tuh iri sama kita.", t: "pisah", lain: ["gratis", "takut"], kena: "Teman yang mengingatkan dibuat kelihatan iri. Sebulan kemudian Wulan nggak punya tempat bertanya.", balas: "Orang yang sayang nggak takut kamu punya teman." },
      { k: "Kalau sayang, buktiin dong. Yang lain juga udah biasa.", t: "semua", lain: ["utang", "hampir"], kena: "Sayang dijadikan ujian, dan kamu dibuat merasa kuno sendirian.", balas: "Sayang yang minta bukti pakai badanmu sedang memikirkan dirinya sendiri." },
      { k: "Tenang aja. Kalau ada apa-apa aku tanggung jawab.", t: "aman", lain: ["tempat", "pisah"], kena: "Kedengarannya dewasa. Coba tanya: tanggung jawab itu apa? Kerja di mana? Lahiran bayar pakai apa? Siapa yang berhenti sekolah?", balas: "Orang yang siap bertanggung jawab datang ke rumahmu, ketemu orang tuamu." },
      { k: "Kalau kamu putusin aku, foto kita aku sebar.", t: "takut", lain: ["semua", "gratis"], kena: "Sampai di sini topengnya lepas. Ini ancaman, dan ini bisa dilaporkan.", balas: "Jangan dituruti dan jangan dihapus pesannya. Ceritakan ke satu orang dewasa hari ini, atau hubungi SAPA 129." },
    ],
    tampar: ["Yang perutnya membesar di kelas cuma satu orang.", "Buat yang cowok: kalau kamu belum sanggup jadi ayah, kamu belum sanggup melakukan ini.", "Buat yang pernah dipaksa: itu kekerasan. Salahnya di dia."],
    angka: [{ n: "34 dari 100", isi: "permohonan izin menikah di bawah umur pada 2025 diajukan karena anaknya sudah hamil.", s: "Ditjen Badan Peradilan Agama, Mahkamah Agung", u: "https://marinews.mahkamahagung.go.id/artikel/dispensasi-kawin-anak-hamil-di-luar-nikah-solusi-hukum-atau-0G9" },
      { n: "6 kali", isi: "lebih kecil peluang lulus SMA bagi anak perempuan yang menikah sebelum 18 tahun.", s: "UNICEF Indonesia", u: "https://medbox.org/index.php/dl/5e148832db60a2044c2d4fd5" }],
    tawar: ["“Nggak.” Satu kata itu sudah kalimat lengkap. Kamu nggak perlu alasan.", "“Aku nggak kirim foto. Ke siapa pun.”", "“Kalau serius, ketemu ayahku.”"],
    rumah: { judul: "Kalau ini sudah terjadi, pada kamu atau temanmu", isi: ["Hidupnya belum selesai. Yang paling berbahaya sekarang adalah menyembunyikannya sendirian.", "Ke puskesmas atau bidan secepatnya, ditemani orang dewasa yang dipercaya.", "Sekolah tetap haknya. Bisa tetap di sekolah, pindah, atau kejar paket.", "Kalau dia temanmu: datang ke rumahnya. Bawa buku, bawa makanan, dan jangan sebarkan ceritanya. Pintu tobat terbuka, dan pintu temannya juga harus terbuka."] },
    ortu: "“Kalau suatu hari ada yang memaksamu, atau kamu sudah telanjur, kamu tetap anak Ibu. Pulang dulu. Marahnya nanti.” Ucapkan sebelum ada kejadian.",
    kelas: ["Apa bedanya perhatian dan pengawasan? Sebutkan contoh pesannya.", "Kenapa yang keluar dari sekolah hampir selalu dibicarakan sebagai salah yang perempuan?", "Kalau temanmu cerita dia diancam, tiga hal pertama yang kamu lakukan apa?"],
    bantu: [SAPA, BK, JIWA],
  },
  geng: {
    nama: "Geng motor dan begal", w: "berhenti",
    adegan: ["Jam satu malam. Suara motor lewat ramai-ramai, lalu sepi.", "Paginya grup WA penuh video. Ada yang dibacok di dekat SMA sebelah.", "Kamu kenal salah satu suaranya."],
    sekolah: "Jangan ikut tawuran.", kosong: "Benar. Tapi hampir nggak ada anak yang bangun tidur lalu ingin membacok orang. Awalnya dia cuma mau punya tempat nongkrong.",
    main: "pesan", mainJudul: "Baca ajakannya. Apa triknya?", mainIsi: "Raka baru berhenti sekolah. Tiga minggu nggak ada yang mencarinya. Lalu HP-nya bunyi.",
    pesan: [
      { k: "Nongkrong sini aja, Ka. Di sini nggak ada yang nanya rapor.", t: "tempat", lain: ["hampir", "takut"], kena: "Yang ditawarkan memang yang Raka butuhkan: diterima. Karena itu ajakannya kuat.", balas: "Butuh diterima itu wajar. Cari tempat yang menerima kamu tanpa meminta kamu melukai orang." },
      { k: "Pake aja motor gua. Udah, santai. Kita kan saudara.", t: "utang", lain: ["semua", "pisah"], kena: "Belum ada yang diminta. Nanti ada malam waktu semuanya ditagih.", balas: "“Makasih, aku jalan aja.” Makin sedikit yang kamu terima, makin gampang kamu pergi." },
      { k: "Semua anak sini pernah turun. Masa lu doang yang belum?", t: "semua", lain: ["aman", "gratis"], kena: "Raka sekarang merasa harus membuktikan diri ke orang yang baru ia kenal tiga minggu.", balas: "Orang yang butuh kamu bacok orang supaya dianggap teman, sedang mencari alat." },
      { k: "Lu yang pegang. Lu kan masih di bawah umur, paling cuma dibina.", t: "aman", lain: ["utang", "tempat"], kena: "Mereka memilih Raka karena umurnya. Dia dipakai jadi tameng.", balas: "Lima pelajar umur 15 sampai 17 tahun di Kabupaten Bandung jadi tersangka pada Desember 2026. Umur mereka nggak menghentikannya." },
    ],
    tampar: ["Temanmu nggak akan menunggumu di kantor polisi.", "Yang kamu bacok juga sedang ditunggu ibunya pulang.", "Kamu dicari karena kamu berguna buat mereka. Carilah orang yang peduli kamu pulang jam berapa."],
    angka: [{ n: "15, 15, 15, 16, 17", isi: "umur lima pelajar yang jadi tersangka pengeroyokan di Kabupaten Bandung, Desember 2026. Lima teman mereka yang ikut konvoi dibina.", s: "Polresta Bandung, dikutip Republika, 9 Desember 2026", u: "https://rejabar.republika.co.id/berita/tps44x282/geng-lakilaki-penuh-dosa-bacok-pemuda-di-bandung-10-ditangkap-5-jadi-tersangka" },
      { n: "23", isi: "kasus begal di Bandung Raya yang diberitakan media dari Januari sampai Juli 2026.", s: "BandungBergerak, dihitung dari pemberitaan", u: "https://bandungbergerak.id/article/detail/1546038107/membaca-tren-kejahatan-begal-di-bandung-memepet-mengepung-dan-melukai-korban-di-jalan-sepi-dan-gelap" }],
    tawar: ["“Gua ada kerjaan pagi.” Alasan yang membosankan paling aman.", "“HP gua mau mati.” Lalu pulang lewat jalan yang ramai.", "Kalau sudah telanjur di sana: jangan pegang apa pun, dan jangan naik motor yang nggak kamu tahu mau ke mana."],
    rumah: { judul: "Kalau kamu atau temanmu sudah di dalam", isi: ["Keluar sendirian itu berat. Cari satu orang dewasa yang berani: pelatih, ustaz, paman, Pak RT.", "Rancang cara keluarnya bersama orang itu: siapa yang menjemput, lewat jalan mana pulang, dan malamnya diisi apa.", "Kalau diancam, simpan pesannya dan laporkan bersama orang dewasa.", "Isi yang kosong tadi. Kalau nggak diganti, dia akan kembali ke tempat yang menerimanya."] },
    ortu: "“Kalau kamu di luar dan keadaannya nggak enak, telepon. Ayah jemput, jam berapa pun, dan Ayah nggak tanya apa-apa di jalan.” Lalu tepati.",
    kelas: ["Apa yang diberikan geng yang nggak diberikan sekolah atau rumah?", "Siapa di kelas ini yang sudah lama nggak masuk? Kapan terakhir ada yang menghubungi dia?", "Kalau kamu diajak malam ini, kalimat apa yang bisa kamu pakai tanpa kehilangan muka?"],
    bantu: [BK, { nama: "Polisi", isi: "Kalau ada rencana penyerangan atau kamu diancam. Bisa lewat orang tua atau guru.", telp: "110" }, SAPA],
  },
  obat: {
    nama: "Obat keras dan narkoba", w: "berhenti",
    adegan: ["Ada warung yang nggak pernah kelihatan jual apa-apa, tapi selalu ada anak sekolah yang mampir.", "Temanmu yang biasanya ngantuk, hari ini semangat sekali.", "Besoknya dia nggak bangun waktu dipanggil guru."],
    sekolah: "Say no to drugs.", kosong: "Benar. Tapi posternya bergambar jarum suntik, sedangkan yang ditawarkan ke anak sekolah bentuknya pil biasa dari teman sendiri.",
    main: "pesan", mainJudul: "Baca tawarannya. Apa triknya?", mainIsi: "Raka kerja serabutan sampai malam. Badannya remuk. Ada teman yang memperhatikan.",
    pesan: [
      { k: "Biar kuat begadang, Ka. Kerjaan beres, badan enak.", t: "tempat", lain: ["takut", "hampir"], kena: "Capeknya Raka nyata. Yang dijual ke dia adalah jawaban untuk capeknya.", balas: "Badan yang remuk minta tidur dan makan. Tanda capeknya dimatikan, capeknya tetap ada." },
      { k: "Ini mah obat biasa. Dokter juga ngasih.", t: "aman", lain: ["pisah", "utang"], kena: "Obat yang harus pakai resep dibuat keras karena alasan. Dokter memeriksa dulu, menghitung, lalu menghentikannya.", balas: "“Kalau dari dokter, resepnya mana?”" },
      { k: "Cobain aja dulu. Yang ini gua kasih.", t: "gratis", lain: ["semua", "takut"], kena: "Yang pertama gratis karena yang kedua sudah pasti bayar.", balas: "Orang jualan nggak pernah rugi. Kalau dia memberi gratis, dagangannya kamu." },
      { k: "Semua anak sini make. Lu doang yang cupu.", t: "semua", lain: ["hampir", "utang"], kena: "Hitungannya bohong. Dari 100 orang umur 15 sampai 24 tahun, 97 nggak memakai.", balas: "Yang kelihatan banyak itu cuma karena kamu sedang duduk bersama tiga orang yang memakai." },
    ],
    tampar: ["Obat itu nggak menghilangkan masalahmu. Dia menghilangkan kamu dari masalahnya.", "Masalahnya tetap duduk di situ, menunggu kamu bangun.", "Yang menjualnya jarang ikut memakai."],
    angka: [{ n: "97 dari 100", isi: "orang umur 15 sampai 24 tahun nggak menyalahgunakan narkoba. Yang memakai 2,53 persen, naik dari 1,81 persen.", s: "Survei nasional BNN, dikutip IDN Times Jabar, 23 November 2026", u: "https://jabar.idntimes.com/news/jawa-barat/pengguna-narkoba-oleh-pelajar-naik-kapolda-jabar-imbau-siswa-waspada-00-9y7yl-zyt99y" },
      { n: "1 dari 3", isi: "penyalahgunaan yang ditangani di Kabupaten Bandung Barat pada 2025 memakai obat keras dari jenis yang mestinya hanya dengan resep dokter.", s: "BNN Kabupaten Bandung Barat, sekitar 32 persen", u: "https://bandungbaratkab.bnn.go.id/bnnk-bandung-barat-kasus-narkoba-naik-57-di-2025-50-pelaku-usia-remaja-segera-perkuat-program/" }],
    tawar: ["“Nggak, gua alergi.” Nggak ada yang bisa mendebat itu.", "“Gua ada tes kerja.” Mereka mengerti alasan ini.", "Pegang gelas dan minumanmu sendiri."],
    rumah: { judul: "Kalau sudah ada yang memakai", isi: ["Kalau dia susah dibangunkan, napasnya pelan, atau bibirnya kebiruan: telepon 119 atau bawa ke IGD sekarang. Miringkan badannya, dan bilang ke petugas apa yang dia minum.", "BNN menyatakan orang yang datang sendiri untuk rehabilitasi nggak dipenjara. Teleponnya 184.", "Jangan minta dia berhenti sendirian di kamar. Berhenti mendadak bisa berbahaya, jadi harus ditemani tenaga kesehatan.", "Cari tahu apa yang ia matikan dengan obat itu. Capek? Sedih? Takut pulang? Itu yang harus ditolong."] },
    ortu: "“Kamu akhir-akhir ini capek sekali, ya? Ibu nggak mau menuduh. Ibu mau tahu apa yang berat.” Pertanyaan ini membuka lebih banyak daripada menggeledah tas.",
    kelas: ["Kenapa posternya bergambar jarum suntik, padahal yang beredar pil biasa?", "Apa yang sebenarnya dicari orang waktu memakai? Ke mana lagi itu bisa dicari?", "Kalau temanmu pingsan sesudah minum sesuatu, dan kamu takut ikut disalahkan, apa yang kamu lakukan?"],
    bantu: [{ nama: "BNN", isi: "Tanya rehabilitasi. Bisa dihubungi orang tua atau kakak.", telp: "184" }, { nama: "Darurat medis", isi: "Kalau ada yang nggak sadar atau susah bernapas.", telp: "119" }, BK],
  },
};
export const URUTAN_TIRAI: IdTirai[] = ["judol", "pinjol", "pacar", "geng", "obat"];
export const tiraiDari = (w: IdWajah): IdTirai[] => URUTAN_TIRAI.filter((x) => TIRAI[x].w === w);
/** Satu lingkaran, dan tempat-tempat orang bisa memotongnya. */
export const LINGKAR: Array<{ k: string; potong: string; ke?: string; angka?: { isi: string; s: string; u: string } }> = [
  { k: "Lulus, tapi nggak dapat kerja", potong: "Satu orang yang mengajari satu keahlian yang memang dicari di sini.", ke: "/seratus?w=berhenti", angka: { isi: "Pengangguran di Jawa Barat paling tinggi di antara lulusan SMK: 12,19 persen, Agustus 2026. Angka seluruh provinsi 6,67 persen.", s: "BPS Jawa Barat", u: "https://ppid.jabarprov.go.id/public/pages/berita/977" } },
  { k: "Malam-malam mencoba judi online", potong: "Satu teman yang mengisi jam kosongnya, dan berani bertanya.", ke: "/tirai/judol" },
  { k: "Meminjam untuk menutup yang kalah", potong: "Satu kas darurat di RT, tanpa bunga, sebelum aplikasi yang datang duluan.", ke: "/tirai/pinjol" },
  { k: "Rumah jadi panas", potong: "Satu tetangga yang mengetuk pintu, dan satu guru yang memperhatikan anaknya.", ke: "/seratus?w=judol" },
  { k: "Anaknya lebih suka di luar", potong: "Satu tempat yang menerima dia: teras, bengkel, masjid, lapangan.", ke: "/tirai/geng" },
  { k: "Mulai bolos, lalu berhenti sekolah", potong: "Satu teman sekelas yang datang ke rumahnya di minggu pertama.", ke: "/seratus?w=berhenti" },
];
/** Pembuka: disetujui Raihan 30 Des 2026 00.14 («Huzaifas Hadis, silakan»). Teks Arab dari sunnah.com/bukhari:3606; terjemahan dari almanhaj.or.id/3098 (KEPUTUSAN Raihan 30 Des 00.32: pakai terjemahan sumber tepercaya). */
export const HADIS_TIRAI = { arab: "كَانَ النَّاسُ يَسْأَلُونَ رَسُولَ اللَّهِ صلى الله عليه وسلم عَنِ الْخَيْرِ، وَكُنْتُ أَسْأَلُهُ عَنِ الشَّرِّ مَخَافَةَ أَنْ يُدْرِكَنِي", arti: "Orang-orang bertanya kepada Rasulullah ﷺ tentang kebaikan, sedangkan aku bertanya tentang keburukan karena khawatir akan menimpaku.", siapa: "Ḥudzaifah bin al-Yamān", rujuk: "HR. al-Bukhari 3606 dan Muslim 1847", u: "https://sunnah.com/bukhari:3606", terjemah: "Terjemahan: Almanhaj", ut: "https://almanhaj.or.id/3098-beberapa-tanda-kiamat.html" };
export const TEKS_TIRAI = {
  judul: "Di balik tirai", buka: "Kamu sudah melihatnya. Di angkot, di warung, di HP orang rumah.", isi: "Orang dewasa sering diam karena malu, atau karena mengira kamu belum tahu. Di sini tirainya dibuka: siapa yang untung, bagaimana jebakannya dibuat, dan apa yang bisa kamu lakukan.",
  aman: "Kamu nggak akan ditanya pernah atau tidak. Sulu nggak mencatat tirai mana yang kamu buka.", tarik: "Buka tirainya", sekolah: "Yang kamu dengar", kosong: "Yang belum dijelaskan",
  trik: "Buku trik", trikIsi: (n: number) => (n ? `${n} dari 8 trik sudah kamu kenali. Yang belum, ada di balik tirai yang lain.` : "Ada delapan trik. Semua jebakan memakai yang itu-itu juga. Sekali kamu kenal, kamu akan melihatnya di mana-mana."), belum: "Belum kamu temukan",
  lingkar: "Kenapa rasanya nggak habis-habis", lingkarIsi: "Yang satu menarik yang berikutnya, lalu kembali ke awal. Nggak semua orang melewati semuanya. Ketuk satu, dan lihat apa yang terjadi kalau diputus di situ.", putus: "Diputus di sini", ulang: "Lalu anaknya tumbuh besar, dan semuanya mulai lagi.", ulangPutus: "Anaknya tumbuh besar tanpa ini.", kerjakan: "Aku mau di bagian ini",
  dewasa: "Buat orang tua dan guru", dewasaIsi: "Anak sudah melihat. Yang belum ia punya adalah orang dewasa yang mau membicarakannya.", ortu: "Kalimat pembuka dari orang tua", kelas: "Untuk satu jam di kelas", salin: "Salin untuk kelas", tersalin: "Sudah disalin.", kelasAturan: "Sebelum mulai: nggak usah sebut nama, dan yang mau cerita tentang rumahnya boleh menemui guru sesudahnya.",
  kenapa: "Kenapa Sulu terus terang", bukti: [
    { b: "Remaja lebih tergerak saat tahu mereka sedang diperdaya.", i: "Di Texas, 362 siswa membaca bagaimana iklan makanan mengincar anak-anak. Tiga bulan sesudahnya siswa laki-laki membeli 31 persen lebih sedikit makanan tidak sehat. Pada siswa perempuan pembeliannya tidak berubah.", s: "Bryan, Yeager & Hinojosa (2019), Nature Human Behaviour", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6784541" },
    { b: "Menakut-nakuti saja malah memperburuk.", i: "Program yang membawa remaja melihat penjara supaya jera justru diikuti lebih banyak pelanggaran. Karena itu tiap tirai di sini selalu punya jalan keluar.", s: "Petrosino dkk. (2013), Campbell dan Cochrane", u: "https://www.cochrane.org/evidence/CD002796_scared-straight-and-other-juvenile-awareness-programs-preventing-juvenile-delinquency" },
    { b: "Membicarakannya tidak membuat anak ingin mencoba.", i: "Untuk urusan seksualitas, WHO menyimpulkan pendidikan yang baik tidak menambah aktivitas seksual dan bisa menundanya.", s: "WHO, Comprehensive sexuality education", u: "https://www.who.int/news-room/fact-sheets/detail/comprehensive-sexuality-education" }],
  lewati: "Lewati permainannya", tampar: "Sekarang kamu tahu", tawar: "Kalau ditawari", bantu: "Yang bisa dituju", telepon: "Telepon", suar: "Sekarang kamu yang tahu. Siapa yang kamu jaga?", suarIsi: "Satu orang di sekitarmu sedang ada di balik tirai ini.", suarTombol: "Aku mau jaga satu orang", dalam: "Baca penelitiannya", lain: "Tirai berikutnya", semua: "Semua tirai", dariKampung: "Bagaimana jebakan ini dibuat", trikKe: (n: number, m: number) => `Pesan ${n} dari ${m}`, tanyaTrik: "Trik apa yang dipakai?", betul: "Kena.", salah: "Coba lihat lagi. Apa yang dia mau dari kalimat ini?", lanjut: "Pesan berikutnya", selesai: "Lihat semuanya", jawab: "Pegangan buat kamu",
};
/** Kursi bandar. Tambahan putaran per alat hanya contoh; arahnya mengikuti tinjauan Barton dkk. (2017). */
export type IdAlat = "awal" | "hampir" | "rayakan";
export const ALAT: Record<IdAlat, { nama: string; isi: string; t: IdTrik }> = {
  awal: { nama: "Kasih menang di malam pertama", isi: "Biar mereka cerita ke temannya.", t: "gratis" },
  hampir: { nama: "Tampilkan “hampir menang”", isi: "Dua gambar sama, yang ketiga meleset sedikit.", t: "hampir" },
  rayakan: { nama: "Rayakan walaupun rugi", isi: "Pasang Rp5.000, balik Rp2.000, tetap pakai lampu dan musik.", t: "aman" },
};
export const BANDAR = {
  pilih: "Pilih alatmu", jalan: "Jalankan malam pertama", malam: (n: number) => `Malam ke-${n}`, lagi: "Malam berikutnya", kas: "Uang mereka yang jadi milikmu", untung: "masih untung", habis: "habis", main: "masih main", semula: "Ulangi dengan alat lain",
  pajang: "Sekarang pasang iklannya", iklan: (r: string) => `“Modal 100 ribu jadi ${r}! Cuma sebulan!”`, iklanNol: "Bulan ini nggak ada yang untung. Bandar tinggal memakai foto orang lain.", iklanIsi: (n: number) => `Itu benar terjadi pada satu dari ${n} orang yang untung. Yang ${100 - n} lagi nggak pernah kamu lihat di iklan mana pun.`, iklanIsiNol: "Dari 100 orang, nggak satu pun yang untung.",
  catatan: "Contoh hitungan: sekali pasang Rp5.000, dan mesin mengembalikan rata-rata Rp95 dari tiap Rp100. Orang berhenti kalau uangnya habis. Di situs gelap, nggak ada yang memeriksa angkanya.",
};
export const PINJOL = {
  utang: "Yang harus Sari bayar", terima: "Yang benar-benar sampai ke Sari", masuk: "Untung kamu dan temanmu", minggu: (n: number) => `Minggu ke-${n}`, tanya: "Jatuh tempo. Sari belum punya uangnya. Kamu tawarkan apa?", panjang: "Perpanjang seminggu, bayar Rp300 ribu", panjangIsi: "Utang pokoknya nggak berkurang sepeser pun.", tutup: "Pinjam di aplikasi temanmu buat menutup ini", tutupIsi: "Potongannya sama. Jadi dia harus meminjam lebih besar.",
  akhir: (a: string, b: string) => `Sari butuh ${a}. Lima minggu kemudian utangnya masih ${b}.`, akhirMasuk: (x: string) => `Selama itu, ${x} sudah keluar dari dompetnya.`, senjata: "Dia berhenti membalas. Kamu buka daftar kontak yang dulu dia izinkan.", kirim: "Kirim pesan ke semua kontaknya", terkirim: "Pesannya sampai ke mertuanya, bosnya, dan guru anaknya. Mereka nggak pernah meminjam apa-apa. Kamu cuma butuh Sari cukup malu untuk membayar lagi.", semula: "Ulangi, pilih jalan lain", catatan: "Contoh hitungan: potongan di depan 30 persen, tempo seminggu. Tiap aplikasi gelap punya angkanya sendiri; caranya mirip.",
};

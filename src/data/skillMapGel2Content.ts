// src/data/skillMapGel2Content.ts
// Skill map gelombang 2 (29 Nov 2026): menutup celah antara register niat skill map dan yang tayang.
// Register: berkas fitur skill map §4 (folder Foresight Raihan, Sulu Build/Audit-Nov2026/BERKAS-FITUR/skill-map).
// Tiap blok menyebut nomor niat dan kata Raihan yang menjadi dasarnya. Dibangun atas KEPUTUSAN Raihan
// 29 Nov 11.12 («yang penting itu kan fiturnya») dan 11.44 («Lakukan semuanya, move the needle, kerja»).
// Ayat tidak ditulis ulang di sini: dipakai dari rencanaAksiContent (teks yang sudah tayang di Rencana Aksi).
import { rencanaAksiContent } from "@/data/rencanaAksiContent";

// ── #19, #26, #27 · Payung peta: kuat dan amanah ──
// «Saya punya hipotesa, ayat ini jadi overarching concept yang membawahi page ini.» (5 Jun)
// «al-quwwah dan al-amanah ini jadi the most overarching umbrella dari semua skill» (7 Jun)
// Amanah «harus ditempatkan secara integratif tidak berdiri sendiri» (7 Jun): karena itu ia jadi pertanyaan
// untuk semua simpul, bukan simpul tambahan.
export const payungPeta = {
  kicker: "Payung seluruh peta",
  ayatArab: rencanaAksiContent.rumus.ayatArab,
  ayatTerjemah: rencanaAksiContent.rumus.ayatTerjemah,
  ayatRujukan: rencanaAksiContent.rumus.ayatRujukan,
  catatan: "Renungan Sulu atas ayat ini.",
  isi: "Semua skill di peta ini bisa dibaca dengan dua pertanyaan dari ayat itu. Apakah aku makin kuat, yaitu makin mampu mengerjakan sesuatu dengan baik? Apakah aku makin bisa dipercaya, yaitu makin amanah saat menjalankannya? Keduanya dibutuhkan bersama, di skill mana pun.",
};

// ── #49 · Penanda lapis 0 dan 1 ──
// «Mungkin disampaikan kalau L0 dan L1 itu yang harus dimiliki, sebagai human skills yang membuat kita
// bertahan di era AI (misal di samping L0 dan L1 ada arc line …)» (22 Jun)
export const intiManusia = {
  label: "Bekal inti untuk siapa pun",
  // Dasar "makin dicari": WEF Future of Jobs 2025, sumber yang sama dengan data WEF di tiap simpul.
  catatan: "Lapis 0 dan 1 adalah bekal inti manusia. Siapa pun perlu memilikinya, apa pun jalan yang dipilih. Laporan dunia kerja yang dipakai peta ini menempatkan banyak di antaranya di daftar skill yang makin dicari di era AI. Lapis 2 dan 3 dipilih sesuai jalan yang ingin kamu jelajahi.",
};

// ── #18, #24 · Wujud tiap skill di tiga jalan ──
// «skill-skill yang tercantum tersebut apa dibutuhkan di semua bidang itu? Atau untuk pekerja saja?» (5 Jun)
// «platform harus menggunakan fitur Kontekstualisasi Perilaku Lintas Jalur (Path-Specific Behavioral
// Manifestations)» (7 Jun, Raihan mengutip dokumen riset). Contoh perilaku, bukan klaim angka.
export type Jalur = "sekolah" | "kuliah" | "usaha" | "kerja";
export const JALUR: { id: Jalur; label: string }[] = [
  { id: "sekolah", label: "Di sekolah sekarang" },
  { id: "kuliah", label: "Saat kuliah" },
  { id: "usaha", label: "Saat merintis usaha" },
  { id: "kerja", label: "Saat bekerja" },
];
export const wujudJudul = "Wujudnya di berbagai jalan";
export const wujudCatatan = "Contoh ini belum lengkap. Skill yang sama juga hidup di rumah, di pesantren, dan di tengah masyarakat.";

export const WUJUD_PER_JALUR: Record<string, Record<Jalur, string>> = {
  "rasa-ingin-tahu": {
    sekolah: "Mencari tahu lebih jauh soal pelajaran yang membuatmu penasaran, walau tidak keluar di ujian.",
    kuliah: "Bertanya ke dosen atau membaca di luar silabus karena penasaran, walau tidak akan diuji.",
    usaha: "Terus mencari tahu kenapa pembeli datang atau pergi, lalu mencoba cara baru.",
    kerja: "Mempelajari alat atau proses baru tanpa menunggu disuruh atasan.",
  },
  resiliensi: {
    sekolah: "Mencoba lagi setelah gagal lomba atau nilai turun, dengan cara belajar yang diperbaiki.",
    kuliah: "Tidak berhenti setelah nilai jelek. Mencari tahu salahnya di mana, lalu mencoba lagi.",
    usaha: "Bangkit setelah produk pertama tidak laku, memperbaikinya, lalu menawarkan lagi.",
    kerja: "Tetap bisa bekerja dengan baik saat target berubah mendadak atau proyek gagal, tanpa menyalahkan semua orang.",
  },
  "kesadaran-diri": {
    sekolah: "Tahu pelajaran mana yang membuatmu bersemangat dan mana yang membuatmu cemas, lalu mencari tahu sebabnya.",
    kuliah: "Tahu cara belajar yang cocok untukmu dan kapan perlu minta bantuan.",
    usaha: "Tahu batas kemampuanmu, lalu mencari mitra yang melengkapi kekuranganmu.",
    kerja: "Mengenali reaksimu saat dikritik, lalu memilih respons yang tetap profesional.",
  },
  etika: {
    sekolah: "Mengerjakan tugas sendiri dan jujur saat ulangan, walau ada teman yang menyontek.",
    kuliah: "Menolak menyontek atau menjiplak tugas, termasuk lewat AI, walau tidak ketahuan.",
    usaha: "Jujur soal mutu barang dan menepati janji kepada pembeli dan pemasok.",
    kerja: "Melaporkan angka apa adanya dan menjaga data orang lain, walau tidak ada yang mengawasi.",
  },
  metakognisi: {
    sekolah: "Menyadari cara belajar yang tidak berhasil menjelang ujian, lalu menggantinya.",
    kuliah: "Sadar di tengah belajar bahwa cara yang dipakai tidak berhasil, lalu menggantinya.",
    usaha: "Meninjau keputusan minggu lalu: mana yang berdasar data, mana yang hanya tebakan.",
    kerja: "Mengecek ulang cara kerjamu sebelum tenggat, selagi masih sempat diperbaiki.",
  },
  "berpikir-analitis": {
    sekolah: "Memeriksa langkah demi langkah saat mengerjakan soal yang sulit.",
    kuliah: "Memecah tugas besar menjadi bagian kecil dan memeriksa tiap bagian.",
    usaha: "Membaca catatan penjualan untuk menemukan produk mana yang benar-benar untung.",
    kerja: "Mencari akar masalah di balik keluhan pelanggan, lalu membereskannya dari sana.",
  },
  "berpikir-kreatif": {
    sekolah: "Menemukan cara sendiri untuk menyajikan tugas atau proyek kelas.",
    kuliah: "Mencoba sudut pandang sendiri untuk tugas atau penelitian.",
    usaha: "Menemukan cara hemat untuk masalah pembeli yang belum dilayani orang lain.",
    kerja: "Mengusulkan cara yang lebih sederhana untuk tugas yang selama ini ribet.",
  },
  "berpikir-sistemik": {
    sekolah: "Melihat bagaimana aturan sekolah, kebiasaan siswa, dan fasilitas saling memengaruhi.",
    kuliah: "Melihat bagaimana satu mata kuliah berkaitan dengan mata kuliah lain dan masalah nyata.",
    usaha: "Memperhitungkan dampak harga baru ke pemasok, pembeli, dan arus kas sekaligus.",
    kerja: "Menyadari bahwa perubahan di satu bagian bisa memunculkan masalah di bagian lain.",
  },
  empati: {
    sekolah: "Memperhatikan teman yang tampak murung, lalu bertanya dengan tulus.",
    kuliah: "Mendengarkan teman kelompok yang jarang bicara sampai paham maksudnya.",
    usaha: "Bertanya dan mendengarkan pembeli sebelum menawarkan produk.",
    kerja: "Memahami kesulitan rekan, pelanggan, atau pasien sebelum menilai atau menjawab.",
  },
  kepemimpinan: {
    sekolah: "Mengajak teman sekelas menuntaskan kerja kelompok atau kegiatan OSIS.",
    kuliah: "Menggerakkan kelompok tugas atau organisasi kampus, tanpa harus menjadi ketua.",
    usaha: "Mengajak orang pertama bergabung dan menjaga semangat tim kecil saat keadaan sulit.",
    kerja: "Mengambil inisiatif dalam proyek dan membantu rekan baru, walau belum punya jabatan.",
  },
  "literasi-ai": {
    sekolah: "Memakai AI untuk menjelaskan materi yang sulit, lalu mengeceknya ke buku atau guru.",
    kuliah: "Memakai AI untuk memahami materi, lalu mengecek jawabannya ke sumber asli.",
    usaha: "Memakai AI untuk menghemat waktu tanpa menelan mentah hasilnya, dan membaca data penjualan sendiri.",
    kerja: "Menilai apakah keluaran AI layak dipakai, dan menunjukkan di mana ia mungkin keliru.",
  },
  "keamanan-digital": {
    sekolah: "Tidak membagikan kata sandi, dan berhati-hati dengan tautan atau pesan yang mencurigakan.",
    kuliah: "Menjaga akun belajar dan data pribadi, serta mengenali pesan tipuan.",
    usaha: "Melindungi data pembeli dan akun pembayaran dari pencurian.",
    kerja: "Mengikuti aturan keamanan data di tempat kerja dan tidak membagikan kata sandi.",
  },
  "literasi-teknologi": {
    sekolah: "Cepat belajar memakai aplikasi yang dipakai guru untuk tugas.",
    kuliah: "Cepat menguasai aplikasi atau alat baru yang dipakai di jurusanmu.",
    usaha: "Memilih aplikasi kasir, katalog, atau pembayaran yang tepat untuk usahamu.",
    kerja: "Beradaptasi saat tempat kerja berganti alat atau sistem, lalu membantu rekan memakainya.",
  },
  "manajemen-proyek": {
    sekolah: "Membagi tugas kelompok dan tenggatnya supaya tidak dikerjakan semalam sebelum dikumpulkan.",
    kuliah: "Membagi tugas akhir menjadi jadwal mingguan dan menepatinya.",
    usaha: "Merencanakan modal, stok, dan waktu sebelum meluncurkan produk baru.",
    kerja: "Mengatur siapa mengerjakan apa dan kapan, supaya proyek selesai tepat waktu.",
  },
  "komunikasi-kompleks": {
    sekolah: "Menjelaskan hasil diskusi kelompok di depan kelas dengan runtut.",
    kuliah: "Menjelaskan hasil penelitianmu dengan jelas kepada dosen dan teman beda jurusan.",
    usaha: "Menjelaskan nilai produkmu dalam satu menit kepada calon pembeli atau pemodal.",
    kerja: "Menyampaikan kabar buruk atau ide rumit kepada atasan dan pelanggan tanpa salah paham.",
  },
  "kepedulian-lingkungan": {
    sekolah: "Mengajak teman sekelas mengurangi sampah plastik di sekolah.",
    kuliah: "Memilih topik tugas atau proyek yang menyentuh masalah lingkungan di sekitarmu.",
    usaha: "Mengurangi sampah kemasan dan memilih bahan yang tidak merusak alam.",
    kerja: "Menimbang dampak lingkungan saat ikut memutuskan cara kerja atau pembelian barang.",
  },
  mengajar: {
    sekolah: "Mengajari teman yang tertinggal sampai ia paham sendiri.",
    kuliah: "Membantu teman memahami materi sampai ia bisa mengerjakannya sendiri.",
    usaha: "Melatih karyawan atau mitra pertama sampai mereka bisa bekerja tanpa diawasi.",
    kerja: "Membimbing rekan baru dan menuliskan cara kerja supaya bisa diikuti orang lain.",
  },
};

// ── #86 · Jalan yang belum bernama ──
// «bagaimana Sulu bukan hanya mengarahkan ke taksonomi/jalan-jalan karir yang sudah ada, tapi juga mendorong
// mereka kreatif mencari atau membuat sesuatu yang belum ada sebelumnya» (8 Jul)
export const jalanBelumBernama = {
  kicker: "Jalan yang belum bernama",
  headline: "Tidak semua jalan sudah tergambar di peta.",
  body: "Lapis 3 hanya memuat contoh sektor. Ada pekerjaan yang dulu belum punya nama, lalu lahir karena seseorang melihat masalah yang belum digarap. Kalau kamu menemukan masalah seperti itu di sekitarmu, bekal di lapis 0 sampai 2 bisa kamu rangkai untuk merintis jalanmu sendiri. Jalan yang sudah ramai sah untuk dipilih, dan jalan baru juga sah untuk dibuka.",
};

// ── #114 · Pertanyaan yang mungkin muncul (khusus halaman ini) ──
// «langsung saja FAQ, yakni pertanyaan-pertanyaan yang mungkin muncul disertai jawabannya, yang tentu ini
// berbeda tiap page/section» (7 Jun). Jawaban hanya merangkum isi yang sudah ada di peta dan Dapur Peta.
// #18 (semua jalur), #29 (sifat bawaan bisa dilatih), #157 (bukan alat ukur) dijawab di sini.
export const faqSkillMap = {
  judul: "Pertanyaan yang mungkin muncul",
  butir: [
    {
      q: "Apakah peta ini tes atau penilaian?",
      a: "Bukan. Peta ini untuk dibaca dan direnungkan. Tidak ada skor dan tidak ada yang menilaimu di sini. Gunanya membantumu melihat bekal apa saja yang ada dan bagaimana bekal itu saling berkaitan.",
    },
    {
      q: "Apakah aku harus menguasai semuanya?",
      a: "Tidak. Mulailah dari lapis 0 dan 1, yang dibutuhkan siapa pun. Lapis 2 dan 3 dipilih sesuai jalan yang ingin kamu jelajahi, dan itu boleh berubah.",
    },
    {
      q: "Skill ini hanya untuk yang mau bekerja kantoran?",
      a: "Tidak. Bekal di lapis 0 sampai 2 dibutuhkan di sekolah, saat kuliah, merintis usaha, bekerja di bengkel, toko, sawah, atau kantor, juga saat mengabdi dan berkeluarga. Ketuk sebuah skill, lalu lihat bagian \"Wujudnya di berbagai jalan\".",
    },
    {
      q: "Aku merasa tidak sabar atau tidak kreatif dari sananya. Apakah bisa dilatih?",
      hadis: true,
      a: "Umumnya bisa. Sebagian orang memang lebih mudah di sikap tertentu, tapi kebanyakan sikap dan kemampuan di peta ini tumbuh lewat latihan dan pengalaman. Caranya berbeda-beda dan tidak selalu lewat kursus, jadi lihat bagian cara melatih di tiap skill.",
    },
    {
      q: "Bagaimana kalau AI makin pintar?",
      a: "Penanda AI di tiap skill adalah perkiraan dari riset terbaru, dan bisa berubah. Kalau ingin bekal yang tahan lama, mulailah dari lapis 0 dan 1: cara kamu memahami orang, menimbang, dan bertanggung jawab. Banyak di antaranya justru makin dicari dalam laporan dunia kerja terbaru.",
    },
    {
      q: "Jalan yang kuinginkan tidak ada di peta. Bagaimana?",
      a: "Lapis 3 hanya contoh. Kamu boleh merintis jalan yang belum ada, dengan merangkai bekal dari lapis 0 sampai 2 untuk masalah nyata yang kamu temui.",
    },
    {
      q: "Dari mana isi peta ini?",
      a: "Dari riset dunia kerja dan pendidikan yang kami telusuri sumbernya satu per satu. Daftar sumber, cara menyusun, dan catatan koreksinya terbuka di Dapur Peta.",
      tautan: { label: "Buka Dapur Peta", href: "/glossary?tab=dapurpeta" },
    },
  ] as { q: string; a: string; tautan?: { label: string; href: string }; hadis?: boolean }[],
};

// ── #36 · Kenali Kompetensimu ↔ Peta Bekal ──
// «Lalu, kenali-dirimu/skill itu bagaimana hubungannya dengan skill-map?» (10 Jun)
// Pemetaan tujuh kompetensi ke simpul peta = SINTESIS Chief Sulu, mengikuti Jembatan Istilah yang sudah tayang
// (Berpikir Kritis, Teamwork, Komunikasi) dan bunyi deskripsi tiap kompetensi.
export const KOMPETENSI_KE_PETA: Record<string, string[]> = {
  berpikir_kritis: ["berpikir-analitis", "berpikir-sistemik"],
  komunikasi: ["komunikasi-kompleks", "empati"],
  kerja_sama: ["empati", "kepemimpinan", "komunikasi-kompleks"],
  literasi_teknologi: ["literasi-teknologi", "literasi-ai"],
  kepemimpinan: ["kepemimpinan", "empati"],
  profesionalisme: ["etika", "manajemen-proyek"],
  pengembangan_diri: ["kesadaran-diri", "rasa-ingin-tahu", "metakognisi"],
};
export const tautanPeta = "Lihat letaknya di Peta Bekal";
// Tanpa #simpul: sorotan saja, supaya keterkaitan simpul aktif tidak menenggelamkan simpul yang disorot.
export const hrefPeta = (ids: string[]) => `/skill-map?sorot=${ids.join(",")}`;

// ── #165 · Minta masukan dari orang tepercaya ──
// «ada form generator untuk mereka kirimkan ke orang-orang yang mereka percaya, untuk minta masukan yang bisa
// mengembangkan diri mereka, dan mengetahui strength serta weakness» (16 Agu)
// Versi tanpa server: pesan disusun di perangkat dan dikirim siswa sendiri; jawabannya ia catat sendiri.
export const mintaMasukan = {
  judul: "Minta masukan dari orang yang kamu percaya",
  pengantar: "Orang lain sering melihat kekuatan yang tidak kita sadari. Kirim pesan ini ke satu sampai tiga orang yang mengenalmu dengan baik, misalnya orang tua, guru, kakak, atau teman dekat.",
  // Bahasa "saya" dan tanpa kata ganti orang kedua, supaya sopan dikirim ke orang tua, guru, atau teman.
  salam: "Assalamu'alaikum. Saya sedang belajar mengenali diri lewat Sulu. Boleh saya minta masukan yang jujur? Jawaban singkat pun sudah sangat membantu.",
  pertanyaan: [
    "Kekuatan apa yang paling terlihat dari saya?",
    "Satu hal apa yang sebaiknya saya latih atau perbaiki?",
  ],
  pertanyaanKompetensi: (daftar: string) => `Saya sedang ingin melatih ${daftar}. Mana yang sudah tampak dari saya, dan mana yang belum?`,
  penutup: "Terima kasih banyak.",
  suntingHint: "Pesan ini boleh kamu ubah dulu, misalnya menambah sapaan Ayah, Ibu, Bapak, atau Kak.",
  tombolWa: "Kirim lewat WhatsApp",
  tombolSalin: "Salin pesan",
  tersalin: "Pesan tersalin.",
  gagalSalin: "Belum bisa menyalin. Coba lagi.",
  catatanLabel: "Masukan yang kuterima",
  catatanPlaceholder: "Tulis di sini masukan yang kamu dapat, supaya tidak hilang.",
  catatanHint: "Tersimpan bersama catatan kompetensimu saat kamu menekan Simpan.",
};

export function pesanMasukan(namaKompetensi: string[]): string {
  const M = mintaMasukan;
  const qs = [...M.pertanyaan];
  if (namaKompetensi.length) qs.push(M.pertanyaanKompetensi(namaKompetensi.join(", ")));
  return [M.salam, "", ...qs.map((q, i) => `${i + 1}. ${q}`), "", M.penutup].join("\n");
}

// ── #22, #32, #140 · Jembatan Istilah: Kepemimpinan dan catatan sumber Adaptability ──
// #22: chip kepemimpinan untuk lima skill Pak Dillo belum ada. #32: «adaptability itu Pak Dillo ambil dari
// mana jadinya?» (10 Jun); #140: «Saya tak mau Sulu dibangun di atas landasan yang stale» (10 Jun).
// Asal adaptability versi Pak Dillo tidak tercatat, jadi catatan ini menyebut alat ukur baku di riset karier
// (Savickas & Porfeli 2012, CAAS), bukan sumber Pak Dillo.
export const catatanAdaptability =
  "Di riset karier, adaptabilitas punya alat ukur baku sendiri, Career Adapt-Abilities Scale (Savickas & Porfeli, 2012), yang melihat empat sumber daya: kepedulian pada masa depan, kendali atas pilihan, keingintahuan menjelajah, dan keyakinan menyelesaikan. Di peta ini, sebagian sisinya ditampung di Resiliensi dan Rasa Ingin Tahu.";

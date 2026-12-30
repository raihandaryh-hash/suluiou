// Yang sering terlewat: hal kecil di kampung yang tidak diberi tanda, supaya siswa berlatih melihat sebelum memilih masalah.
// Akar: tujuan Sulu, «Orang yang sudah melihat masalah nyata di sekitarnya merancang jalannya sendiri».
// Dasar: Getzels & Csikszentmihalyi 1976, seniman yang lama mencari masalahnya lebih dulu menghasilkan karya yang dinilai lebih orisinal
// (31 mahasiswa seni, bukan siswa SMA; https://thereader.mitpress.mit.edu/the-1960s-art-school-experiment-that-redefined-creativity/).
// Bentuk ajakannya meniru Visual Thinking Strategies: lihat dulu, baru artikan. Tiga di antaranya kebaikan, karena kampung juga punya kekuatan.
import type { IdWajah } from "@/data/seratusContent";

export type IdHal = "sampah" | "keran" | "lampu" | "jemur" | "buku" | "sayur" | "kendi" | "bibit";
export interface Hal { nama: string; lihat: string; tanya: string; /** Orang yang paling merasakannya; menjadi orang yang bisa ditolong atau didatangi siswa. */ orang: string; baik?: true }
export const HAL: Record<IdHal, Hal> = {
  sampah: { nama: "Sampah yang tersangkut di tikungan sungai", lihat: "Botol, bungkus, dan dahan berhenti di titik yang sama tiap hari. Airnya masih bisa lewat, sedikit.", tanya: "Kalau hujan semalaman, rumah siapa yang kena duluan?", orang: "Yang rumahnya kemasukan air waktu alirannya mampet" },
  keran: { nama: "Keran yang nggak pernah berhenti menetes", lihat: "Tanah di bawahnya selalu becek. Orang lewat dan melompatinya, sudah hafal.", tanya: "Sejak kapan bocornya, dan siapa yang membayar airnya?", orang: "Yang harus mengantre air sementara kerannya bocor" },
  lampu: { nama: "Lampu jalan yang mati", lihat: "Tiangnya masih berdiri. Kalau malam, orang memilih jalan memutar.", tanya: "Siapa yang terpaksa lewat sini waktu gelap?", orang: "Yang pulang malam lewat jalan gelap" },
  jemur: { nama: "Jemuran makanan yang menunggu matahari", lihat: "Dijemur dari pagi, ditunggui, diangkat lagi tiap mendung. Sekali kehujanan, kerja beberapa hari rusak.", tanya: "Bagaimana caranya kering walau mendung?", orang: "Yang jemurannya sering kehujanan" },
  buku: { nama: "Sekardus buku di depan rumah baca", lihat: "Ada yang menyumbang, belum ada yang membukanya. Kardusnya mulai lembap.", tanya: "Kenapa anak-anak lewat saja?", orang: "Anak yang belum punya tempat enak buat baca" },
  sayur: { nama: "Rak sayur yang boleh diambil siapa saja", lihat: "Tiap pagi terisi lagi. Nggak ada nama yang ditulis di situ.", tanya: "Siapa yang mengisinya?", orang: "Yang tiap pagi mengisi rak sayur gratis", baik: true },
  kendi: { nama: "Kendi air buat orang lewat", lihat: "Gelasnya bersih, airnya selalu penuh, padahal pemilik rumahnya jarang kelihatan.", tanya: "Sudah berapa lama dia melakukannya?", orang: "Yang menyediakan air minum buat orang lewat", baik: true },
  bibit: { nama: "Pohon kecil yang dipagari bambu", lihat: "Baru setinggi lutut. Ada yang memagarinya supaya nggak dimakan ayam. Teduhnya baru terasa sepuluh tahun lagi.", tanya: "Buat siapa dia menanamnya?", orang: "Yang menanam pohon di pinggir jalan", baik: true },
};
export const URUTAN_HAL = Object.keys(HAL) as IdHal[];
export type JawabHal = "ada" | "cek" | "tidak";
export const TEKS_HAL = {
  tombol: (n: number) => `Yang sering terlewat, ${n} dari ${URUTAN_HAL.length} ketemu`, judul: "Yang sering terlewat",
  isi: "Ada delapan hal kecil di kampung ini yang biasanya dilewati orang. Lima bikin repot, tiga bikin hangat. Nggak ada tandanya. Keliling pelan-pelan, dekatkan, lalu ketuk.",
  cari: "Aku cari sendiri", petunjuk: "Dekatkan aku ke salah satunya", dekat: "Ada di sekitar sini. Lihat baik-baik.", ketemu: "Itu dia, buka", nanti: "Cari lagi",
  sekitar: "Di sekitarmu ada yang begini?", jawab: { ada: "Ada", cek: "Aku lihat nanti", tidak: "Nggak ada" } as Record<JawabHal, string>,
  sebab: "Menurutmu, kenapa bisa begitu?", sebabBaik: "Kamu tahu orangnya?", tulis: "Tulis sedikit, kalau mau",
  urus: "Aku mau urus ini", belajar: "Aku mau datangi orangnya",
  cek: "Nanti waktu pulang, jalan lebih pelan. Lihat ke bawah, ke pinggir, dan ke tempat orang menunggu.", tidak: "Syukurlah. Berarti ada yang mengurusnya. Siapa, ya?",
  semua: "Delapan-delapannya ketemu. Matamu sudah mulai terbiasa. Yang kesembilan ada di jalan pulangmu, dan cuma kamu yang bisa melihatnya.", sembilan: "Ceritakan yang kesembilan",
};
/** Yang bisa diajarkan tiap warga, dengan skill yang sama seperti di kebun. Meniru pemetaan aset (ABCD): mulai dari yang ada, bukan dari yang kurang. */
export const BISA: Record<IdWajah, { isi: string; skill: string }> = {
  uang: { isi: "Hafal siapa yang lagi susah tanpa pernah mengumumkannya.", skill: "etika" },
  judol: { isi: "Bisa bikin penumpang yang murung akhirnya bercerita.", skill: "empati" },
  pinjol: { isi: "Teliti. Jahitan yang meleset sedikit saja langsung kelihatan sama dia.", skill: "metakognisi" },
  lansia: { isi: "Tahu anak mana yang sudah paham dan mana yang pura-pura paham.", skill: "mengajar" },
  berhenti: { isi: "Berani membongkar barang rusak, padahal belum tahu cara memasangnya lagi.", skill: "rasa-ingin-tahu" },
  gizi: { isi: "Jatuh, bangun, jalan lagi. Nggak pernah menghitung sudah berapa kali.", skill: "resiliensi" },
  air: { isi: "Mengatur air sehari buat satu rumah, dan selalu cukup.", skill: "manajemen-proyek" },
  bencana: { isi: "Tahu air bakal naik dari warna sungainya.", skill: "berpikir-sistemik" },
  kerja: { isi: "Bisa menjelaskan kerupuknya ke siapa saja sampai orang itu beli.", skill: "komunikasi-kompleks" },
  nikah: { isi: "Bisa memecah soal yang bikin kamu bingung jadi tiga langkah.", skill: "berpikir-analitis" },
  jalanan: { isi: "Tahu mana yang sampah dan mana yang masih berharga. Sungai lebih bersih karena dia.", skill: "kepedulian-lingkungan" },
  korban: { isi: "Kain sisa di tangannya jadi baju yang pas di badan orang.", skill: "berpikir-kreatif" },
  pulang: { isi: "Tahu persis di mana orang mulai salah langkah, dan di mana masih bisa berhenti.", skill: "kesadaran-diri" },
  difabel: { isi: "HP model apa pun, dia tahu mulai dari mana membukanya.", skill: "literasi-teknologi" },
};
export const TEKS_BISA = { judul: "Yang dia bisa", ajar: (s: string) => `Kamu bisa belajar dari dia: ${s.toLowerCase()}`, banyak: "Berapa banyak yang seperti dia?" };
export const DUDUK = { ajak: "Duduk sebentar", tanya: "Kamu ada di kampung ini untuk apa?", isi: "Nggak perlu dijawab sekarang.", selesai: "Sudah, aku jalan lagi" };

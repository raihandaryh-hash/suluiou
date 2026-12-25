// Teks bantuan. Untuk penulis yang sedang berat, kartu ini tampil di samping jawaban; untuk penulis yang dalam bahaya,
// kartu ini didahulukan (KEPUTUSAN Raihan 25 Des 2026 23.36).
//
// Verifikasi nomor (B4), 8 Nov 2026:
// - https://kesprimkom.kemkes.go.id/konten/158/151/0/cegah-bunuh-diri-dukung-kesehatan-jiwa-kenali-layanan-healing119-id
//   (Kemenkes, 7 Agu 2025): "Hubungi 119 ekstensi 8 dari ponsel Anda", situs https://www.healing119.id/,
//   "disediakan secara gratis", jam layanan "dari pagi hingga malam hari".
// - InfoPublik 19 Des 2025 menyebut "24 jam". Sumber tidak konsisten, jadi jam layanan
//   TIDAK dicantumkan (manifest v0.5 B4).
// Cek ulang 23 Nov 2026: CNN Indonesia 17 Nov 2026 dan detikHealth 7 Okt 2026 masih menyebut 119 ekstensi 8;
// https://www.healing119.id/ menjawab HTTP 200 dengan judul "Healing 119".
// SAPA 129 (KemenPPPA), dicek 25 Des 2026: telepon 129, WhatsApp 08111-129-129 (laporsapa129.kemenpppa.go.id).

export type BarisRujukan = {
  id: 'hsa' | 'bk' | 'orangTua' | 'healing119' | 'sapa129';
  judul: string;
  isi: string;
  telepon?: string;
  /** Nomor untuk tautan panggil, bila berbeda dari yang tertulis. */
  panggil?: string;
  situs?: string;
};

export const distressContent = {
  judul: {
    bahaya_langsung: 'Kamu tidak sendirian. Ayo cari bantuan sekarang.',
    tanda_berat: 'Terima kasih sudah mau cerita',
  },
  pembuka: {
    bahaya_langsung:
      'Dari yang kamu tulis, sepertinya kamu sedang dalam keadaan berat atau tidak aman. Keselamatanmu lebih penting dari yang lain. Orang di bawah ini bisa menolongmu hari ini.',
    tanda_berat:
      'Yang kamu rasakan itu penting, dan tidak harus ditanggung sendiri. Kalau kamu mau bicara dengan orang yang bisa menemanimu langsung, ini pilihannya.',
  },
  baris: {
    hsa: {
      id: 'hsa',
      judul: 'Tim HSA IOU',
      // Kontak HSA belum ada: isi kosong membuat baris ini disembunyikan (RujukanDistress).
      isi: '',
    },
    bk: {
      id: 'bk',
      judul: 'Guru BK atau wali kelas',
      isi: 'Ceritakan ke Guru BK atau wali kelasmu hari ini. Kamu boleh bilang, "Saya sedang tidak baik-baik saja dan butuh bicara." Kalau di sekolahmu tidak ada Guru BK, pilih guru yang paling kamu percaya.',
    },
    orangTua: {
      id: 'orangTua',
      judul: 'Orang yang kamu percaya',
      isi: 'Bicaralah dengan orang tua, kakak, saudara, guru ngaji, atau orang lain yang kamu percaya. Kalau yang menyakitimu ada di rumah, pilih orang di luar rumah.',
    },
    healing119: {
      id: 'healing119',
      judul: 'Healing119 Kemenkes',
      isi: 'Layanan dukungan kesehatan jiwa dari Kementerian Kesehatan. Gratis.',
      telepon: '119 ekstensi 8',
      panggil: '119,8',
      situs: 'healing119.id',
    },
    sapa129: {
      id: 'sapa129',
      judul: 'SAPA 129',
      isi: 'Kalau kamu atau orang di dekatmu dipukul, dilecehkan, atau diancam. Layanan pemerintah untuk perempuan dan anak. WhatsApp 08111-129-129.',
      telepon: '129',
      panggil: '129',
    },
  } satisfies Record<string, BarisRujukan>,
  labelTelepon: 'Telepon',
  labelSitus: 'Situs',
  tautanPenjelasan: 'Bagaimana Sulu menangani ini?',
  tombolTutup: 'Tutup',

  /** B10: halaman publik /bila-tidak-baik-baik-saja. */
  halaman: {
    judul: 'Bila kamu sedang tidak baik-baik saja',
    pengantar:
      'Sulu adalah teman refleksi untuk belajar dan karier. Sulu bukan konselor dan tidak bisa menolong dalam keadaan darurat. Halaman ini menjelaskan apa yang Sulu lakukan kalau tulisanmu menunjukkan kamu sedang berat.',
    bagian: [
      {
        judul: 'Apa yang Sulu perhatikan',
        isi: 'Saat kamu meminta saran, AI membaca maksud tulisanmu lebih dulu: apakah kamu sendiri sedang dalam bahaya, atau sedang memikul sesuatu yang berat. Menulis tentang masalah orang lain, seberat apa pun, dijawab seperti biasa.',
      },
      {
        judul: 'Apa yang terjadi sesudahnya',
        isi: 'Kalau kamu dalam bahaya, Sulu mendahulukan daftar orang dan layanan yang bisa menolongmu. Kalau kamu sedang berat, saranmu tetap datang, dan daftar itu tampil di sampingnya.',
      },
      {
        judul: 'Apa yang dicatat',
        isi: 'Tulisanmu tersimpan seperti isianmu yang lain. Tentang pemeriksaan ini, Sulu hanya mencatat bahwa ia pernah menyala, kapan, dan di fitur mana, tanpa isi tulisan dan tanpa namamu.',
      },
      {
        judul: 'Ke mana Sulu merujuk',
        isi: 'Orang yang kamu percaya, Guru BK atau wali kelas kalau kamu masih sekolah, Healing119 Kemenkes, dan SAPA 129 untuk kekerasan.',
      },
      {
        judul: 'Pemeriksaan ini tidak sempurna',
        isi: 'Sulu bisa keliru, baik terlalu cepat menyala maupun terlewat. Kalau kamu merasa tidak aman, jangan menunggu Sulu. Hubungi orang di daftar ini sekarang.',
      },
    ],
    judulDaftar: 'Orang dan layanan yang bisa kamu hubungi',
    kembali: 'Kembali ke Sulu',
  },
} as const;

// MULAI RUJUKAN_POLOS
/** Teks rujukan polos (tanpa format) untuk balasan server dan arahan lapis kedua B9.
 *  Blok ini harus identik dengan blok yang sama di pasangannya; dicek scripts/cek-distress-sinkron.mjs. */
export const RUJUKAN_POLOS = {
  bahaya_langsung:
    "Terima kasih sudah mau cerita. Keselamatanmu yang paling penting sekarang. Hubungi Healing119 Kemenkes di telepon 119 ekstensi 8 (healing119.id), gratis. Kalau ada yang memukul, melecehkan, atau mengancammu, hubungi SAPA 129 di telepon 129. Bicaralah juga hari ini dengan orang yang kamu percaya. Kalau kamu dalam bahaya saat ini, pergilah ke dekat orang lain dan minta tolong.",
  tanda_berat:
    "Terima kasih sudah mau cerita. Yang kamu rasakan itu penting, dan kamu tidak perlu menanggungnya sendiri. Coba bicara hari ini dengan orang yang kamu percaya: keluarga, guru, atau teman dekat. Kamu juga bisa menghubungi Healing119 Kemenkes di telepon 119 ekstensi 8 (healing119.id), gratis.",
} as const;
// AKHIR RUJUKAN_POLOS

// Obor: satu kebaikan kecil untuk satu orang di dekatmu, lalu diteruskan ke orang berikutnya.
// Akar (Raihan 27 Jul 2026): anak yang terluka karena keadaan tidak bergerak walau diberi pengetahuan dan akses.
// «break the "saya gak bisa apa-apa"», «syukur itu bukan sekadar mengucap … tapi menjalankan hal tersebut for good»,
// «bottom line adalah manfaat», «bukan fully computer dan bukan fully human in the loop, tapi something novel».
// Karena itu urutannya: berguna dulu, baru mengenali bekal, baru merancang jalan. Menulisnya sedikit.
// Dasar: Fuligni 2019 (kebutuhan remaja untuk memberi); Eskreis-Winkler dkk. 2019 (memberi nasihat menguatkan pemberinya).

export type IdBerat = "lelah" | "sepi" | "hp" | "belajar" | "sakit" | "rusak" | "usaha" | "sedih" | "tanya";
export const SIAPA = ["Ibu", "Ayah", "Adik atau kakak", "Kakek atau nenek", "Teman", "Tetangga", "Guru", "Orang di masjid"];

export const BERAT: Record<IdBerat, { label: string; aksi: string[]; masalah: string }> = {
  lelah: { label: "Pekerjaannya terlalu banyak", masalah: "kelelahan karena pekerjaannya terlalu banyak", aksi: ["Mengambil satu pekerjaannya tanpa diminta", "Menemaninya mengerjakan sampai selesai", "Menyiapkan yang ia butuhkan untuk besok pagi"] },
  sepi: { label: "Sering sendirian", masalah: "sering sendirian dan jarang ada yang menemani", aksi: ["Duduk bersamanya setengah jam tanpa memegang HP", "Memintanya bercerita, lalu mendengarkan sampai selesai", "Mengajaknya makan bersama"] },
  hp: { label: "Urusan HP dan internet", masalah: "kesulitan mengurus hal yang sekarang harus lewat HP", aksi: ["Mengajarinya satu hal sampai ia bisa sendiri", "Membantunya menyelesaikan satu urusan daring", "Memeriksa bersama satu pesan yang mencurigakan"] },
  belajar: { label: "Ada yang belum ia bisa", masalah: "tertinggal belajar dan tidak ada yang menjelaskan", aksi: ["Menjelaskan satu bagian yang aku paham", "Berlatih bersamanya dua puluh menit", "Mencarikan orang yang bisa menjelaskannya"] },
  sakit: { label: "Sakit atau badannya lemah", masalah: "sakit atau lemah dan kesulitan mengurus dirinya", aksi: ["Menyiapkan makan atau minumnya hari ini", "Mengantarkan yang ia butuhkan", "Mengerjakan satu hal yang sulit ia lakukan sendiri"] },
  rusak: { label: "Ada yang rusak atau berantakan", masalah: "punya barang atau tempat yang rusak dan tidak kunjung diperbaiki", aksi: ["Memperbaiki satu benda yang bisa kuperbaiki", "Merapikan satu tempat yang ia pakai tiap hari", "Mencarikan orang yang bisa memperbaikinya"] },
  usaha: { label: "Dagangannya sepi", masalah: "berjualan tetapi dagangannya sepi", aksi: ["Memotret dagangannya lalu mengirimnya ke grup", "Menuliskan daftar harga yang rapi", "Membantunya berjualan satu jam sambil memperhatikan pembeli"] },
  sedih: { label: "Sedang banyak pikiran", masalah: "banyak pikiran dan tidak punya tempat bercerita", aksi: ["Mendengarkannya tanpa memberi nasihat", "Mengirim pesan bahwa aku mengingatnya", "Mengajaknya berjalan sebentar"] },
  tanya: { label: "Aku belum tahu", masalah: "punya kesulitan yang selama ini tidak ia ceritakan", aksi: ["Bertanya: “Apa yang paling merepotkan akhir-akhir ini?”"] },
};
export const ALAT = ["Tenaga", "Kesabaran", "Bisa mendengarkan", "Bisa menjelaskan", "Keterampilan tangan", "Paham HP dan internet", "Ide", "Ketelitian", "Keberanian memulai", "Kenalan", "Bisa membuat orang tertawa"];

export const TEKS_OBOR = {
  // pembuka
  judul: "Mulai dari satu orang",
  pengantar: "Kamu tidak perlu tahu mau jadi apa untuk mulai berguna. Pilih satu orang di dekatmu, lalu ringankan satu hal.",
  diterima: (n: number) => (n > 1 ? `Obor ini sudah melewati ${n} orang` : "Seseorang meneruskan obornya kepadamu"),
  giliran: "Sekarang giliranmu.",
  pesanDari: (n: string) => (n ? `Pesan dari ${n}` : "Pesan untukmu"),
  mulai: "Aku mau mencoba",
  aku: "Kamu",
  tanpaNama: "Seseorang",
  // tiga pilihan
  siapa: "Siapa yang terlintas pertama?",
  siapaLain: "Atau tulis sendiri",
  berat: (s: string) => `Apa yang sedang berat bagi ${s}?`,
  aksi: "Apa yang bisa kamu lakukan?",
  aksiSendiri: "Caraku sendiri",
  berangkat: "Berangkat",
  // sedang berjalan
  sedang: "Yang sedang kamu kerjakan",
  untuk: (s: string) => `Untuk ${s}`,
  sudah: "Sudah kulakukan",
  ganti: "Ganti",
  tinggalkan: "Tutup saja halaman ini dan kerjakan. Kartumu menunggu di sini.",
  // kembali
  bagaimana: "Bagaimana jadinya?",
  hasil: { ringan: "Ia jadi lebih ringan", sebagian: "Baru sebagian", belum: "Belum berhasil" },
  cerita: { ringan: "Apa yang berubah baginya?", sebagian: "Apa yang berubah, dan apa yang belum?", belum: "Apa yang kamu ketahui sekarang, yang tadi belum kamu tahu?" },
  ceritaContoh: { ringan: "Misal: Nenek sekarang bisa menelepon cucunya sendiri.", sebagian: "Misal: pompanya menyala, tetapi masih bocor.", belum: "Misal: ternyata ia malu dibantu di depan orang." },
  pakai: "Apa yang kamu pakai?",
  simpan: "Simpan",
  // nyala
  nyala: { ringan: "Satu orang lebih ringan karena kamu.", sebagian: "Sudah bergerak, karena kamu memulainya.", belum: "Kamu datang dan mencoba. Sekarang kamu tahu lebih banyak." },
  punya: (a: string) => `Ternyata kamu punya ini: ${a}.`,
  // teruskan
  teruskan: "Teruskan obornya",
  teruskanAjak: "Kamu baru saja melewatinya, jadi kamu tahu yang belum tentu orang lain tahu. Apa pesanmu untuk yang akan mencoba?",
  teruskanContoh: "Misal: mulai dari bertanya, jangan langsung membantu.",
  nama: "Namamu",
  sebut: "Ceritakan juga apa yang kulakukan",
  sebutCatatan: "Untuk siapa kamu melakukannya tidak ikut dikirim. Boleh juga semuanya kamu simpan sendiri.",
  kirim: "Kirim ke satu orang",
  pesanWa: (p: string) => `${p ? `“${p}”\n\n` : ""}Aku baru mencoba meringankan satu hal untuk satu orang. Sekarang giliranmu, tidak perlu mendaftar:`,
  perluPesan: "Tulis satu kalimat dulu. Pesanmu yang akan menyalakan orang berikutnya.",
  terkirim: "WhatsApp sudah dibuka. Pilih satu orang yang menurutmu perlu ini.",
  // benang
  benang: "Benang merahmu",
  orangLain: "Siapa lagi di sekitarmu yang mengalami hal yang sama?",
  banyak: { satu: "Hanya dia", beberapa: "Beberapa orang", banyak: "Banyak orang di sini" },
  jalan: "Rancang jalan untuk mereka",
  jalanAjak: "Yang kamu lihat ini lebih besar daripada satu orang. Dari sinilah jalan bakti biasanya dimulai.",
  jalanSatu: "Baik. Ringankan satu orang lagi, lalu lihat benang merahnya.",
  lagi: "Satu orang lagi",
  riwayat: "Yang sudah kamu kerjakan",
  masuk: "Masuk supaya tidak hilang",
  masukIsi: "Catatan ini baru ada di HP-mu.",
  sedih: "Kalau ia bicara ingin menyakiti diri atau sedang dalam bahaya, jangan sendirian. Ajak orang dewasa yang kamu percaya.",
  sedihTombol: "Lihat siapa yang bisa membantu",
  // di halaman lain
  beranda: "Mulai dari satu orang.",
  berandaIsi: "Belum tahu mau ke mana?",
  proposal: "Yang sudah kukerjakan",
  guru: "Untuk siswa yang belum tahu mau apa",
  guruAjak: "Ajak ia meringankan satu hal untuk satu orang. Sesudahnya Anda bisa bertanya dari yang sudah ia kerjakan. Kalau Anda mencobanya lebih dulu, siswa membaca pesan Anda saat menerimanya.",
  guruMulai: "Saya mencoba lebih dulu",
  guruGrup: "Bagikan ke grup kelas",
  guruPesan: "Tidak perlu tahu mau jadi apa untuk mulai berguna. Pilih satu orang di dekatmu, ringankan satu hal, lalu teruskan ke satu teman:",
};

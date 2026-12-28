// Kisahku: siswa sebagai pelaku utama hidupnya. Semua yang ia kerjakan di Sulu menjadi bab.
// Akar (Raihan 29 Des 2026 01.44): «They need a story that is strong enough, in which they are the main actor in it»;
// «hurdles that they break one by one, step by step, that builds their self-efficacy»; «how to lit this ember that everybody already has»;
// «for someone to come to them and tell them that you are worth it, and you must do hard things, and you can achieve it».
// Penyeimbang dari Raihan sendiri: 2 Jun «yang paling menyentuh hati itu jalurnya dari empati»; 3 Jun jangan «membuat mereka halu».
// Karena itu tiap bab lahir dari yang sungguh terjadi, ceritanya punya orang yang diperjuangkan, dan halangan yang bukan salahnya diakui begitu.
// Dasar: Rogers dkk. 2023; Bauer dkk. 2024 (kekuatan siswa dari keluarga kurang mampu); Yeager dkk. 2014 (harapan tinggi disertai keyakinan).

export type IdLalu = "uang" | "kerja" | "hilang" | "banding" | "gagal" | "pindah" | "sakit" | "jauh";
/** `saat` melanjutkan kata "saat". */
export const LALU: Record<IdLalu, { label: string; saat: string }> = {
  uang: { label: "Uang di rumah sering tidak cukup", saat: "uang di rumah tidak cukup" },
  kerja: { label: "Bekerja atau menjaga adik sambil sekolah", saat: "harus bekerja atau menjaga adik sambil sekolah" },
  hilang: { label: "Kehilangan orang yang kusayangi", saat: "kehilangan orang tersayang" },
  banding: { label: "Sering dibandingkan atau diremehkan", saat: "dibandingkan dan diremehkan" },
  gagal: { label: "Gagal di hal yang penting bagiku", saat: "gagal di hal yang penting" },
  pindah: { label: "Pindah dan mulai lagi dari awal", saat: "harus mulai lagi dari awal" },
  sakit: { label: "Sakit, atau merawat yang sakit", saat: "menghadapi sakit di rumah" },
  jauh: { label: "Sekolah jauh atau serba terbatas", saat: "sekolah serba terbatas" },
};
export type IdCara = "datang" | "akal" | "waktu" | "tolong" | "jaga" | "sabar" | "belajar" | "usaha";
export const CARA: Record<IdCara, { label: string; kuat: string; laku: string }> = {
  datang: { label: "Tetap datang walau berat", kuat: "Ketahanan", laku: "tetap datang" },
  akal: { label: "Mencari akal dengan yang ada", kuat: "Banyak akal", laku: "mencari akal dengan yang ada" },
  waktu: { label: "Membagi waktu", kuat: "Bisa mengatur", laku: "belajar membagi waktu" },
  tolong: { label: "Berani meminta tolong", kuat: "Berani terbuka", laku: "berani meminta tolong" },
  jaga: { label: "Menjaga orang lain", kuat: "Bisa diandalkan", laku: "masih menjaga orang lain" },
  sabar: { label: "Bersabar dan berdoa", kuat: "Kesabaran", laku: "bersabar dan berdoa" },
  belajar: { label: "Belajar sendiri", kuat: "Bisa belajar sendiri", laku: "belajar sendiri" },
  usaha: { label: "Mencari uang sendiri", kuat: "Kemandirian", laku: "berusaha mencari uang sendiri" },
};
export type IdHadang = "takut" | "biaya" | "restu" | "nilai" | "tunda" | "bicara" | "arah" | "pantas" | "keluar";
/** Empat langkah, makin ke bawah makin berat. Langkah kedua selalu bertemu orang yang pernah melewatinya. */
export const HADANG: Record<IdHadang, { label: string; t: [string, string, string, string] }> = {
  takut: { label: "Takut gagal", t: ["Kerjakan selama sepuluh menit satu hal yang selama ini kamu hindari", "Tanya satu orang yang kamu kagumi: kapan ia pernah gagal, dan apa yang ia lakukan sesudahnya", "Coba satu hal yang mungkin gagal, lalu catat apa yang terjadi", "Ikuti satu seleksi, lomba, atau pendaftaran yang menurutmu terlalu tinggi"] },
  biaya: { label: "Tidak ada biaya", t: ["Cari angka yang sebenarnya: berapa biaya satu tempat belajar yang kamu mau", "Tanya satu orang yang kuliah sambil bekerja atau dengan beasiswa: bagaimana ia memulainya", "Tulis syarat dua bantuan biaya, termasuk KIP Kuliah, dan tandai yang sudah kamu punya", "Siapkan satu berkas pendaftaran sampai lengkap"] },
  restu: { label: "Keluarga belum setuju", t: ["Tanyakan kepada mereka: “Apa yang paling Ayah atau Ibu khawatirkan?” Dengarkan sampai selesai", "Tanya satu orang yang dulu juga belum disetujui: apa yang akhirnya membuat keluarganya tenang", "Kerjakan satu hal yang menjawab kekhawatiran mereka", "Perlihatkan rencanamu di atas kertas, lalu minta satu saran"] },
  nilai: { label: "Tertinggal pelajaran", t: ["Pilih satu bagian yang belum kamu mengerti, dan kerjakan tiga soalnya", "Minta satu teman atau guru menjelaskan bagian itu sampai kamu bisa mengulanginya", "Belajar dua puluh menit setiap hari selama lima hari", "Ajarkan bagian yang tadinya sulit itu kepada satu orang"] },
  tunda: { label: "Sering menunda", t: ["Kerjakan lima menit pertama dari hal yang kamu tunda. Sekarang", "Tanya satu orang yang tekun: apa yang ia lakukan saat sedang malas", "Taruh HP di ruangan lain dan selesaikan satu tugas", "Selesaikan satu hal yang sudah kamu tunda lebih dari sebulan"] },
  bicara: { label: "Malu bicara", t: ["Ajukan satu pertanyaan kepada seseorang yang jarang kamu ajak bicara", "Tanya satu orang yang pandai bicara: bagaimana ia dulu melawan malunya", "Sampaikan satu pendapat di kelas", "Pimpin satu kegiatan kecil dari awal sampai selesai"] },
  arah: { label: "Tidak tahu mau ke mana", t: ["Tulis tiga hal di sekitarmu yang menurutmu seharusnya lebih baik", "Datangi satu orang yang pekerjaannya membuatmu penasaran, dan tanyakan harinya", "Coba satu hari mengerjakan salah satunya", "Rancang satu jalan untuk masalah yang paling mengusikmu"] },
  // Dari kejadian yang Raihan ceritakan 29 Des 2026: pekerjaan, kendaraan, dan tempat tinggal sudah disediakan, tetapi hari pertamanya tidak dijalani.
  // Yang berat adalah pertama kali masuk ke tempat asing, jadi tangganya melatih itu, dan boleh ditemani.
  keluar: { label: "Berat keluar dari lingkunganku", t: ["Pergi sendiri ke satu tempat yang belum pernah kamu datangi, sepuluh menit dari rumah", "Tanya satu orang yang bekerja atau belajar jauh: seperti apa minggu pertamanya", "Datangi satu tempat kerja atau kampus. Lihat dari dekat, ajak bicara satu orang di sana, lalu pulang", "Jalani satu hari penuh di tempat itu, dari pagi sampai selesai"] },
  pantas: { label: "Merasa tidak pantas", t: ["Tulis satu hal sulit yang dulu tidak kamu kira bisa kamu lewati", "Tanya satu orang yang mengenalmu: “Apa yang bisa kuandalkan dari diriku?”", "Tawarkan bantuanmu untuk satu hal yang kamu bisa", "Ambil satu tanggung jawab yang biasanya kamu serahkan ke orang lain"] },
};
export const UNTUK = ["Ayah dan Ibu", "Adik-adikku", "Orang di kampungku", "Mereka yang mengalami hal yang sama", "Diriku sendiri"];

export const TEKS_KISAH = {
  judul: "Ceritamu sudah dimulai",
  bara: ["Kamu berharga sebelum berhasil apa pun.", "Ada hal sulit yang menunggu kamu kerjakan. Kamu tidak harus sanggup hari ini. Kamu bisa menjadi orang yang sanggup, selangkah demi selangkah."],
  lalu: "Apa yang sudah pernah kamu lewati?",
  laluIsi: "Pilih satu saja. Ini tidak ikut di lembar untuk orang tua atau Guru BK.",
  laluLewat: "Belum ingin bercerita",
  cara: "Apa yang kamu lakukan waktu itu?",
  bekal: (saat: string, siapa: "kamu" | "aku", laku: string[]) => `Saat ${saat}, ${siapa} ${laku.length > 1 ? `${laku.slice(0, -1).join(", ")} dan ${laku.at(-1)}` : laku[0] ?? "bertahan"}.`,
  bekalKuat: (k: string) => `Dari sana kamu membawa ini: ${k}.`,
  untuk: "Kalau kamu sampai, siapa yang ikut lebih ringan?",
  untukLain: "Atau tulis sendiri",
  hadang: "Apa yang sekarang menghadangmu?",
  pilih: "Langkahmu",
  pilihIsi: "Ini tidak nyaman, dan kamu bisa belajar melakukannya. Kalau terasa terlalu mudah, ambil yang lebih berat.",
  berat: "Yang lebih berat", ringan: "Yang lebih ringan", sendiri: "Tulis langkahku sendiri",
  ambil: "Kuambil",
  sedang: "Yang sedang kamu hadapi",
  tutup: "Tutup halaman ini dan hadapi. Bab ini menunggu ceritamu.",
  sudah: "Sudah kuhadapi", ganti: "Ganti langkah",
  bagaimana: "Bagaimana jadinya?",
  hasil: { tembus: "Aku melewatinya", sebagian: "Baru sebagian", belum: "Belum berhasil", besar: "Terlalu besar untuk sendiri" },
  tanya: { tembus: "Apa yang kamu lakukan sampai bisa?", sebagian: "Sampai mana, dan apa yang menahanmu?", belum: "Apa yang sekarang kamu tahu, yang tadi belum?", besar: "Bagian mana yang di luar kuasamu?" },
  jawab: {
    tembus: "Satu bab selesai. Kamu yang menulisnya.",
    sebagian: "Kamu sudah bergerak. Bab ini belum ditutup.",
    belum: "Belum berhasil, dan ceritanya belum selesai. Kamu pulang membawa yang tadi belum kamu tahu.",
    besar: "Ada yang memang bukan salahmu, dan tidak seharusnya kamu hadapi sendiri. Sekarang waktunya memanggil orang.",
  },
  simpan: "Tulis ke kisahku",
  panggilOrang: "Minta ditemani lewat WhatsApp",
  pesanTolong: (t: string, c: string) => `Assalamu’alaikum. Saya sedang menghadapi ini: ${t[0].toLowerCase() + t.slice(1)}.${c ? ` ${c}` : ""} Saya butuh teman bicara. Kapan saya bisa bertemu?`,
  kabari: (n: string) => `Kabari ${n}`,
  pesanKabar: (n: string, t: string, h: string, c: string) => `Assalamu’alaikum, ${n}. Waktu itu ${n} meminta saya: ${t[0].toLowerCase() + t.slice(1)}. ${h}${c ? ` ${c}` : ""}`,
  kabarHasil: { tembus: "Saya sudah melewatinya.", sebagian: "Saya sudah mencoba, baru sebagian.", belum: "Saya sudah mencoba dan belum berhasil. Saya akan mencoba lagi.", besar: "Saya mencoba, dan ternyata butuh bantuan." },
  lanjut: "Bab berikutnya",
  puncak: "Kamu sudah sampai di langkah terberatnya. Sekarang kamu bisa menemani orang yang menghadapi hal yang sama.",
  buku: "Kisahku",
  bukti: (n: number) => (n ? `${n} hal sudah kamu kerjakan sungguhan.` : "Bab pertama sudah terbuka."),
  bab: { lalu: "Yang sudah kulewati", untuk: "Untuk siapa aku berjuang", hadang: "Yang kuhadapi", obor: "Orang yang kuringankan", kata: "Yang orang lain lihat padaku", jalan: "Jalan yang kubangun" },
  ajak: {
    lalu: { t: "Ceritakan yang sudah kamu lewati", b: "Kekuatanmu yang sekarang terbentuk di sana." },
    untuk: { t: "Tentukan untuk siapa kamu berjuang", b: "Alasan yang kuat membuat orang bertahan saat berat." },
    hadang: { t: "Hadapi satu hal yang sulit", b: "Pilih yang menghadangmu, lalu ambil satu langkah." },
    obor: { t: "Ringankan satu orang", b: "Kekuatanmu paling terlihat saat dipakai untuk orang lain." },
    kata: { t: "Tanya orang terdekat apa kelebihanmu", b: "Mereka sering melihat yang tidak kamu lihat." },
    jalan: { t: "Rancang jalanmu", b: "Dari yang kamu lihat di sekitarmu, susun jalan yang bisa kamu tempuh." },
  },
  masuk: "Masuk supaya tidak hilang", masukIsi: "Kisahmu baru ada di HP ini.",
  proposal: "Susun versi untuk Ayah dan Ibu",
  // panggilan dari orang yang dipercaya
  dipanggil: (n: string) => `${n} melihat sesuatu padamu`,
  terima: "Kuterima", pikir: "Aku pilih langkah lain",
  permintaan: (n: string) => `Yang ${n} minta darimu`,
  janji: "Ini tidak mudah. Saya memintanya karena saya yakin kamu bisa belajar melakukannya. Kalau berat, datang ke saya.",
  janjiTemani: "Ini tidak mudah. Saya memintanya karena saya yakin kamu bisa belajar melakukannya. Pertama kalinya, saya temani.",
  mulai: "Mulai", jelajah: "Jelajahi",
  // beranda dan obor
  beranda: "Ceritamu sudah dimulai.", berandaAjak: "Tulis bab berikutnya", dariObor: "Lihat kisahku",
};
export const JELAJAH = [
  { ke: "/mukadimah", t: "Dunia yang menunggumu", b: "Keadaan anak muda hari ini, dan mengapa giliranmu penting" },
  { ke: "/insight", t: "Peluang dan datanya", b: "Pekerjaan yang tumbuh, yang menyusut, dan yang kosong" },
  { ke: "/kenali-dirimu", t: "Yang ada padamu", b: "Sifat, kebisaan, dan orang-orang di sekitarmu" },
  { ke: "/skill-map", t: "Peta keterampilan", b: "Yang perlu dipelajari untuk sampai ke sana" },
];
export const LIHAT = ["Tetap datang walau keadaannya berat", "Jujur saat tidak enak", "Memikirkan orang lain", "Cepat belajar", "Tidak gampang menyerah", "Dipercaya teman-teman"];
export const TEKS_PANGGIL = {
  judul: "Panggil satu anak",
  sub: "Ada anak yang belum pernah mendengar orang dewasa yang yakin kepadanya. Tulis apa yang Anda lihat padanya, lalu minta satu hal yang sulit.",
  nama: "Nama anak",
  lihat: "Apa yang sudah Anda lihat padanya?",
  lihatIsi: "Pilih yang sungguh Anda saksikan. Pujian yang tidak benar cepat terasa.",
  cerita: "Kapan Anda melihatnya?", ceritaContoh: "Misal: waktu kerja bakti kemarin, kamu yang terakhir pulang.",
  hadang: "Apa yang menghadangnya?",
  minta: "Apa yang Anda minta darinya?",
  mintaIsi: "Cukup berat untuk membuatnya bertumbuh, cukup kecil untuk dimulai pekan ini.",
  temani: "Pertama kalinya, saya temani", temaniIsi: "Sering kali yang paling berat adalah hari pertama di tempat asing. Ditemani sekali bisa mengubahnya.",
  dari: "Nama Anda", dariContoh: "Misal: Bu Rina",
  baca: "Yang akan ia baca",
  kirim: "Kirim lewat WhatsApp",
  kurang: "Isi nama anak, satu hal yang Anda lihat, permintaan Anda, dan nama Anda.",
  terkirim: "WhatsApp sudah dibuka. Kirim langsung kepadanya, jangan ke grup.",
  wa: (s: string, n: string) => `${s}, ada yang ingin saya sampaikan kepadamu. Baca sampai selesai, ya.\n${n}`,
  guruJudul: "Panggil satu anak", guruAjak: "Katakan apa yang Anda lihat padanya, lalu minta satu hal yang sulit. Satu anak sehari sudah berarti.", guruTombol: "Tulis panggilan",
};

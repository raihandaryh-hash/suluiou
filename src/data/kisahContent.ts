// Kisahku: siswa sebagai pelaku utama hidupnya. Semua yang ia kerjakan di Sulu menjadi bab.
// Akar (Raihan 29 Des 2026 01.44): «They need a story that is strong enough, in which they are the main actor in it»;
// «hurdles that they break one by one, step by step, that builds their self-efficacy»; «how to lit this ember that everybody already has»;
// «for someone to come to them and tell them that you are worth it, and you must do hard things, and you can achieve it».
// Penyeimbang dari Raihan sendiri: 2 Jun «yang paling menyentuh hati itu jalurnya dari empati»; 3 Jun jangan «membuat mereka halu».
// Karena itu tiap bab lahir dari yang sungguh terjadi, ceritanya punya orang yang diperjuangkan, dan halangan yang bukan salahnya diakui begitu.
// Bahasa: mengikuti Mukadimah tulisan Raihan (kakak yang mengobrol: "nggak", "dia", "kok", "yuk"). Uji: apakah anak SMA mengucapkannya?
// Dasar: Rogers dkk. 2023; Bauer dkk. 2024 (kekuatan siswa dari keluarga kurang mampu); Yeager dkk. 2014 (harapan tinggi disertai keyakinan).

export type IdLalu = "uang" | "kerja" | "hilang" | "banding" | "gagal" | "pindah" | "sakit" | "jauh";
/** `saat` melanjutkan kata "Waktu", dengan sudut pandang "aku". */
export const LALU: Record<IdLalu, { label: string; saat: string }> = {
  uang: { label: "Uang di rumah sering nggak cukup", saat: "uang di rumah nggak cukup" },
  kerja: { label: "Kerja atau jaga adik sambil sekolah", saat: "harus kerja atau jaga adik sambil sekolah" },
  hilang: { label: "Ditinggal orang yang aku sayang", saat: "ditinggal orang yang aku sayang" },
  banding: { label: "Sering dibanding-bandingkan", saat: "sering dibanding-bandingkan" },
  gagal: { label: "Gagal di hal yang penting buatku", saat: "gagal di hal yang penting buatku" },
  pindah: { label: "Pindah dan mulai lagi dari nol", saat: "harus mulai lagi dari nol" },
  sakit: { label: "Sakit, atau merawat yang sakit", saat: "ada yang sakit di rumah" },
  jauh: { label: "Sekolahnya jauh atau serba kurang", saat: "sekolahku jauh dan serba kurang" },
};
export type IdCara = "datang" | "akal" | "waktu" | "tolong" | "jaga" | "sabar" | "belajar" | "usaha";
/** `kuat` melanjutkan "Artinya kamu …". */
export const CARA: Record<IdCara, { label: string; kuat: string; laku: string }> = {
  datang: { label: "Tetap datang walau berat", kuat: "tahan banting", laku: "tetap datang" },
  akal: { label: "Cari akal pakai yang ada", kuat: "banyak akal", laku: "cari akal pakai yang ada" },
  waktu: { label: "Pintar-pintar bagi waktu", kuat: "bisa mengatur waktu", laku: "belajar bagi waktu" },
  tolong: { label: "Berani minta tolong", kuat: "berani terbuka", laku: "berani minta tolong" },
  jaga: { label: "Tetap menjaga orang lain", kuat: "bisa diandalkan", laku: "tetap menjaga orang lain" },
  sabar: { label: "Sabar dan berdoa", kuat: "sabar", laku: "sabar dan berdoa" },
  belajar: { label: "Belajar sendiri", kuat: "bisa belajar sendiri", laku: "belajar sendiri" },
  usaha: { label: "Cari uang sendiri", kuat: "mandiri", laku: "cari uang sendiri" },
};
export type IdHadang = "takut" | "biaya" | "restu" | "nilai" | "tunda" | "bicara" | "arah" | "pantas" | "keluar";
/** Empat langkah, makin ke bawah makin berat. Langkah kedua selalu bertemu orang yang pernah mengalaminya. */
export const HADANG: Record<IdHadang, { label: string; t: [string, string, string, string] }> = {
  // Dari kejadian yang Raihan ceritakan 29 Des 2026: pekerjaan, kendaraan, dan tempat tinggal sudah ada, tetapi hari pertamanya tidak dijalani.
  keluar: { label: "Berat keluar dari zona nyaman", t: ["Pergi sendiri ke tempat yang belum pernah kamu datangi, sepuluh menit dari rumah", "Tanya orang yang kerja atau kuliah di tempat jauh: minggu pertamanya gimana?", "Datangi satu tempat kerja atau kampus. Lihat-lihat, ngobrol dengan satu orang, lalu pulang", "Ikut seharian penuh di tempat itu, dari pagi sampai selesai"] },
  takut: { label: "Takut gagal", t: ["Kerjakan sepuluh menit saja hal yang selama ini kamu hindari", "Tanya orang yang kamu kagumi: pernah gagal apa, terus bangkitnya gimana?", "Coba satu hal yang mungkin gagal. Lihat apa yang terjadi", "Daftar ke satu lomba atau seleksi yang rasanya ketinggian buat kamu"] },
  tunda: { label: "Suka menunda", t: ["Kerjakan lima menit pertama dari hal yang kamu tunda. Sekarang juga", "Tanya orang yang rajin: kalau lagi malas, dia gimana?", "Taruh HP di kamar lain, lalu selesaikan satu tugas", "Selesaikan satu hal yang sudah kamu tunda lebih dari sebulan"] },
  bicara: { label: "Malu ngomong sama orang", t: ["Sapa satu orang yang jarang kamu ajak ngobrol, lalu tanya satu hal", "Tanya orang yang jago ngomong: dulu pernah malu juga nggak?", "Sampaikan satu pendapat di kelas", "Pimpin satu kegiatan kecil sampai selesai"] },
  arah: { label: "Bingung mau ke mana", t: ["Tulis tiga hal di sekitarmu yang menurutmu harusnya bisa lebih baik", "Ngobrol dengan orang yang pekerjaannya bikin kamu penasaran. Tanya sehari-harinya seperti apa", "Coba ikut pekerjaannya sehari", "Pilih satu masalah yang paling mengganggumu, lalu rancang jalan keluarnya"] },
  biaya: { label: "Nggak ada biaya", t: ["Hitung sampai ketemu angkanya: ongkos, makan, dan pendaftaran", "Tanya orang yang kuliah sambil kerja atau dapat beasiswa: dulu mulainya gimana?", "Cari dua bantuan biaya, misalnya KIP Kuliah. Tandai syarat yang sudah kamu punya", "Siapkan satu berkas pendaftaran sampai lengkap"] },
  restu: { label: "Belum diizinkan keluarga", t: ["Tanya baik-baik: “Ayah sama Ibu paling khawatir soal apa?” Dengarkan sampai selesai", "Tanya orang yang dulu juga nggak diizinkan: akhirnya keluarganya luluh karena apa?", "Lakukan satu hal yang bikin mereka lebih tenang", "Tulis rencanamu di kertas, tunjukkan ke mereka, lalu minta satu saran"] },
  nilai: { label: "Ketinggalan pelajaran", t: ["Pilih satu materi yang belum kamu paham, lalu kerjakan tiga soalnya", "Minta teman atau guru menjelaskan sampai kamu bisa menjelaskan balik", "Belajar dua puluh menit sehari, lima hari berturut-turut", "Ajarkan materi yang tadinya susah itu ke satu orang"] },
  pantas: { label: "Merasa nggak pantas", t: ["Tulis satu hal sulit yang ternyata bisa kamu lewati", "Tanya orang yang kenal kamu: “Aku bisa diandalkan soal apa?”", "Tawarkan bantuan untuk satu hal yang kamu bisa", "Ambil satu tanggung jawab yang biasanya kamu kasih ke orang lain"] },
};
export const UNTUK = ["Ayah dan Ibu", "Adik-adikku", "Orang-orang di kampungku", "Orang yang nasibnya sama kayak aku", "Diriku sendiri"];

const gabung = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} dan ${a.at(-1)}` : a[0] ?? "");
const kecil = (s: string) => s[0].toLowerCase() + s.slice(1);
export const TEKS_KISAH = {
  judul: "Ini ceritamu",
  bara: ["Kamu itu berharga, bahkan sebelum kamu berhasil apa-apa.", "Bakal ada hal yang susah, dan kamu nggak harus langsung bisa. Kita latih pelan-pelan, satu langkah dulu."],
  lalu: "Hal berat apa yang pernah kamu lewati?",
  laluIsi: "Orang tua dan Guru BK nggak akan melihat ini di lembar mereka.",
  laluLewat: "Nggak mau cerita dulu",
  cara: "Waktu itu, kamu ngapain?",
  bekal: (saat: string, laku: string[]) => `Waktu ${saat}, aku ${gabung(laku) || "tetap bertahan"}.`,
  bekalKuat: (k: string[]) => `Nggak semua orang bisa begitu. Artinya kamu ${gabung(k)}.`,
  bekalUbah: "Ganti pakai kata-katamu sendiri kalau mau",
  untuk: "Siapa yang paling ingin kamu bahagiakan?",
  untukLain: "Tulis sendiri",
  hadang: "Sekarang, apa yang bikin kamu berat melangkah?",
  pilih: "Coba ini dulu",
  pilihIsi: "Mungkin nggak nyaman, dan itu wajar. Kalau terlalu gampang, ambil yang lebih menantang.",
  berat: "Yang lebih menantang", ringan: "Yang lebih ringan", sendiri: "Tulis sendiri",
  ambil: "Oke, aku coba",
  sedang: "Tantanganmu sekarang",
  tutup: "Taruh HP-nya, lalu kerjakan. Kalau sudah, balik lagi ke sini dan ceritakan.",
  sudah: "Sudah aku coba", ganti: "Ganti yang lain",
  bagaimana: "Gimana hasilnya?",
  hasil: { tembus: "Berhasil", sebagian: "Baru setengah jalan", belum: "Belum berhasil", besar: "Kayaknya aku butuh bantuan" },
  tanya: { tembus: "Ceritain dong, tadi gimana?", sebagian: "Sudah sampai mana? Mandeknya di mana?", belum: "Nggak apa-apa. Apa yang jadi kamu tahu sekarang?", besar: "Bagian mana yang susah kalau sendirian?" },
  tanyaBantu: "Boleh dikosongkan.",
  jawab: {
    tembus: "Tuh kan, kamu bisa.",
    sebagian: "Lumayan, sudah jalan. Lanjutkan lagi, ya.",
    belum: "Nggak apa-apa. Kamu sudah berani coba, dan itu yang susah.",
    besar: "Nggak semua hal harus kamu tanggung sendiri. Minta bantuan itu wajar, kok.",
  },
  simpan: "Simpan",
  panggilOrang: "Minta ditemani lewat WhatsApp",
  pesanTolong: (t: string, c: string) => `Assalamu’alaikum. Saya lagi mencoba ini: ${kecil(t)}.${c ? ` ${c}` : ""} Boleh minta waktu sebentar buat ngobrol?`,
  kabari: (n: string) => `Kabari ${n}`,
  pesanKabar: (n: string, t: string, h: string, c: string) => `Assalamu’alaikum, ${n}. Yang waktu itu diminta, “${t}”: ${h}${c ? ` ${c}` : ""}`,
  kabarHasil: { tembus: "alhamdulillah, sudah saya kerjakan.", sebagian: "sudah saya coba, baru setengah jalan.", belum: "sudah saya coba, tapi belum berhasil. Saya mau coba lagi.", besar: "sudah saya coba, tapi sepertinya saya butuh bantuan." },
  lanjut: "Tantangan berikutnya",
  puncak: "Yang paling berat pun sudah kamu lewati. Sekarang giliran kamu bantu orang yang lagi di posisi kamu dulu.",
  buku: "Kisahku",
  bukti: (n: number) => (n ? `Sudah ${n} hal yang beneran kamu kerjakan.` : "Baru mulai, dan itu nggak apa-apa."),
  bab: { lalu: "Yang pernah aku lewati", untuk: "Yang ingin aku bahagiakan", usik: "Yang mengusik hatiku", hadang: "Tantangan yang aku coba", obor: "Orang yang aku bantu", kata: "Kata orang tentang aku", jalan: "Jalan yang mau aku bangun" },
  ajak: {
    lalu: { t: "Ceritakan hal berat yang pernah kamu lewati", b: "Biasanya kekuatan kita kelihatannya di situ.", l: "Tambah cerita yang pernah aku lewati" },
    untuk: { t: "Siapa yang ingin kamu bahagiakan?", b: "Kalau lagi capek, ingat orangnya.", l: "Ganti siapa yang ingin aku bahagiakan" },
    usik: { t: "Lihat 100 orang di sekitarmu", b: "Dari desamu sendiri. Siapa yang paling mengusik hatimu?", l: "Lihat 100 orang di sekitarku" },
    hadang: { t: "Ambil satu tantangan", b: "Pilih yang bikin kamu berat melangkah, lalu coba satu langkah kecil.", l: "Ambil tantangan lain" },
    obor: { t: "Bantu satu orang", b: "Kamu bakal kaget sendiri, ternyata kamu bisa berguna.", l: "Bantu satu orang" },
    kata: { t: "Tanya orang terdekat: apa kelebihanku?", b: "Mereka sering melihat yang nggak kamu sadari.", l: "Tanya kelebihanku ke orang terdekat" },
    jalan: { t: "Rancang jalanmu sendiri", b: "Dari masalah yang kamu lihat di sekitar, kita cari apa yang bisa kamu bangun.", l: "Rancang jalanku" },
  } as Record<string, { t: string; b: string; l: string }>,
  atau: "Mau coba yang ini?",
  ubah: "Hapus isi kisah", ubahSelesai: "Selesai", hapus: "Hapus",
  masuk: "Masuk biar nggak hilang", masukIsi: "Kisahmu baru tersimpan di HP ini.",
  proposal: "Buat lembar untuk Ayah dan Ibu",
  // panggilan dari orang yang dipercaya
  dipanggil: (n: string) => `ada pesan dari ${n}`,
  terima: "Oke, aku coba", pikir: "Pilih yang lain dulu",
  permintaan: (n: string) => `${n} minta kamu coba ini`,
  janji: "Saya tahu ini nggak gampang. Saya minta karena saya yakin kamu bisa. Kalau berat, datang ke saya, ya.",
  janjiTemani: "Saya tahu ini nggak gampang. Saya minta karena saya yakin kamu bisa. Yang pertama, saya temani.",
  mulai: "Mulai", jelajah: "Mau lihat-lihat dulu?",
  // beranda dan obor
  beranda: "Sudah pernah mulai?", berandaAjak: "Lanjutkan kisahmu", dariObor: "Lihat kisahku",
};
export const JELAJAH = [
  { ke: "/seratus", t: "Seratus cahaya", b: "Kalau daerahmu cuma berisi 100 orang" },
  { ke: "/mukadimah", t: "Kenapa kamu dibutuhkan", b: "Keadaan anak muda Indonesia sekarang" },
  { ke: "/insight", t: "Dunia kerja sekarang", b: "Pekerjaan yang lagi naik, yang mulai hilang, dan yang kurang orang" },
  { ke: "/kenali-dirimu", t: "Kenali dirimu", b: "Sifat, kebisaan, dan orang-orang di sekitarmu" },
  { ke: "/skill-map", t: "Peta keterampilan", b: "Apa saja yang bisa kamu pelajari" },
];
export const LIHAT = ["Tetap datang walau lagi berat", "Jujur walau nggak enak", "Peduli sama orang lain", "Cepat belajar", "Nggak gampang menyerah", "Dipercaya teman-teman"];
export const TEKS_PANGGIL = {
  judul: "Kirim pesan untuk satu anak",
  sub: "Kadang seorang anak cuma perlu tahu ada orang dewasa yang percaya kepadanya. Tulis kebaikan yang Anda lihat, lalu minta dia mencoba satu hal yang menantang.",
  nama: "Nama anak",
  lihat: "Kebaikan apa yang Anda lihat?",
  lihatIsi: "Pilih yang memang pernah Anda lihat, atau tulis sendiri di bawah.",
  cerita: "Ceritakan kejadiannya", ceritaContoh: "Misal: waktu kerja bakti kemarin, kamu yang pulang paling akhir.",
  hadang: "Apa yang sedang berat baginya?",
  minta: "Anda ingin dia mencoba apa?",
  mintaIsi: "Pilih yang menantang, tetapi bisa dimulai minggu ini. Kalimatnya boleh diubah.",
  temani: "Yang pertama, saya temani", temaniIsi: "Hari pertama di tempat baru biasanya paling berat. Ditemani sekali saja sudah sangat membantu.",
  pesan: "Penutup pesannya",
  dari: "Nama Anda", dariContoh: "Misal: Bu Rina",
  baca: "Yang akan dia baca",
  kirim: "Kirim lewat WhatsApp",
  kurang: "Lengkapi dulu: nama anak, kebaikan yang Anda lihat, yang Anda minta, dan nama Anda.",
  terkirim: "WhatsApp sudah terbuka. Kirim langsung ke anaknya, ya.",
  wa: (s: string, n: string) => `${s}, ada yang mau saya sampaikan ke kamu. Dibaca sampai selesai, ya.\n${n}`,
  guruJudul: "Kirim pesan untuk satu anak", guruAjak: "Sampaikan kebaikan yang Anda lihat padanya, lalu minta dia mencoba satu hal yang menantang.", guruTombol: "Tulis pesan",
};

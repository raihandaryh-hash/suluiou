// Kampung 100 orang: daerah siswa sendiri menjadi satu kampung yang bisa didatangi, lalu ia berjalan ke satu orang di sana.
// Akar (Raihan): 30 Nov 2026, sosok tanpa wajah dengan kepala dan badan terpisah; 29 Des 2026 «how they find jalan baktinya ya lewat yang ada SDGs, PPKS, … ada fakir miskin … kita punya data».
// Golongan zakat, kelompok yang dibantu negara, dan tujuan dunia dipakai sebagai tiga cara melihat orang yang sama.
import type { IdSuka, IdWajah } from "@/data/seratusContent";

export const UCAP: Record<IdWajah, string> = {
  uang: "Hari ini belum laku", judol: "Sekali lagi…", pinjol: "Nomor siapa lagi ini", lansia: "Mampir, Nak", berhenti: "Gabut banget", gizi: "Lapar, Bu", air: "Jauh ambil airnya", difabel: "Ini naiknya gimana?", nikah: "Dulu aku juga sekolah", kerja: "Kerupuk, Kak!", bencana: "Hujan lagi…", jalanan: "Permisi, Dek", korban: "Kepeleset, kok", pulang: "Aku sudah bebas",
};
/** Yang terjadi sesudah setahun, menurut kesukaan. Dibaca sebagai bayangan, tanpa janji. */
export const SETAHUN: Record<IdSuka, string> = {
  ngobrol: "Kamu sudah hafal cerita dia. Tetangga lain mulai ikut mampir, dan kamu tahu persis apa yang dibutuhkan kampung ini.",
  gambar: "Karyamu sudah dilihat orang sekampung. Ada yang datang minta dibuatkan juga.",
  ngoprek: "Buatanmu yang pertama rusak dua kali. Yang ketiga dipakai tiap hari.",
  jualan: "Kamu sudah tahu mana yang laku dan mana yang nggak. Sekarang ada lima keluarga yang ikut.",
  hitung: "Catatanmu sudah setahun. Pak RT mulai bertanya ke kamu sebelum memutuskan sesuatu.",
  ajar: "Muridmu yang pertama sekarang ikut mengajar.",
  alam: "Sudah panen beberapa kali. Bibitnya dibagi ke tetangga.",
  kumpul: "Awalnya lima orang. Sekarang ada jadwal tetap, dan tetap jalan waktu kamu nggak datang.",
};
export const SAPA = ["Assalamu'alaikum!", "Eh, mau ke mana?", "Pagi!", "Sudah makan?", "Lagi nyari siapa?", "Anak mana, ya?", "Hati-hati licin", "Mari…"];
export const KAMPUNG = {
  susuri: "Geser untuk berjalan. Ketuk orangnya untuk mendengar.", naik: "Lihat dari atas", turun: "Turun ke jalan", kain: (n: number) => (n ? `${n} ragi di kain kampung ini sudah terisi.` : "Kain kampung ini masih polos. Janji yang dikerjakan akan mengisinya."),
  buka: (n: string, p: string) => ({ besar: n, isi: `${p} orang tinggal di sini. Kalau cuma ada 100 orang, begini kampungnya.` }),
  lansia: (a: string) => ({ besar: `${a} sudah 60 tahun ke atas`, isi: "Dulu mereka yang menjaga orang tuamu." }),
  uang: (a: string) => ({ besar: `${a} uangnya nggak cukup`, isi: "Buat makan dan kebutuhan paling dasar. Yang hidupnya pas-pasan belum ikut dihitung." }),
  kamu: { besar: "Yang kuning ini kamu", isi: "Kamu warga sini juga. Jalan-jalan dulu, dengarkan mereka." },
  pulang: (n?: string) => (n ? `Pulang ke ${n}` : "Pulang ke kampungku"),
  lanjut: "Lanjut", keliling: "Keliling kampung", lewati: "Lewati",
  petunjuk: "Geser untuk keliling, ketuk siapa saja.",
  lihat: "Lihat orang-orangnya dari sisi:", siapa: "Siapa yang perlu ditolong?", kembali: "Kembali", tutup: "Tutup", suara: "Suara", tulisan: "Versi tulisan",
  lensa: { zakat: "Zakat", negara: "Negara", dunia: "Dunia", benang: "Benang", bekal: "Bekal" },
  lensaIsi: { zakat: "Delapan golongan yang berhak atas zakat.", negara: "Kelompok yang didahulukan negara untuk dibantu.", dunia: "Tujuan yang disepakati semua negara, SDGs.", benang: "Nggak ada yang susah sendirian, dan nggak ada yang cuma bisa ditolong. Pilih salah satu.", bekal: "Semua orang di sini punya sesuatu yang bisa diajarkan. Pilih yang ingin kamu pelajari." },
  belum: "Belum kelihatan di kampung ini. Mungkin kamu yang tahu orangnya.", kenal: "Aku tahu orangnya", semua: "Lihat semua kelompok",
  sama: "Dia termasuk yang ini. Ketuk untuk melihat yang lain.", nyala: (n: string) => `${n}. Ketuk orangnya.`,
  bantu: "Aku mau bantu dia", suka: "Kamu suka apa?", ganti: "Ganti kesukaan", lain: "Orangnya nggak ada di sini",
  masa: ["Minggu ini", "Setahun lagi", "Sepuluh tahun lagi"], bayang: "Bayangkan", jalan: "Ini jalanku",
};
/** Tujuh belas skill dalam bahasa sehari-hari; penjelasan lengkapnya di Peta Keterampilan. */
export const SKILL_KATA: Record<string, [string, string]> = {
  "rasa-ingin-tahu": ["Penasaran terus", "Tetap bertanya walau nilainya sudah keluar."], resiliensi: ["Bangkit lagi", "Gagal, istirahat sebentar, coba cara lain."],
  "kesadaran-diri": ["Kenal diri sendiri", "Tahu apa yang bikin kamu jalan dan apa yang bikin kamu macet."], etika: ["Bisa dipercaya", "Tetap lurus waktu nggak ada yang lihat."],
  metakognisi: ["Mengecek cara berpikir sendiri", "Sadar di tengah jalan bahwa caranya kurang pas, lalu ganti."], "berpikir-analitis": ["Membongkar masalah", "Masalah besar dipecah jadi potongan yang bisa diperiksa satu-satu."],
  "berpikir-kreatif": ["Menemukan cara lain", "Ide yang nggak ada di petunjuknya."], "berpikir-sistemik": ["Melihat sambungannya", "Tahu yang di sini berubah, yang di sana ikut."],
  empati: ["Mendengarkan sampai paham", "Mengerti keadaan orang sebelum menawarkan bantuan."], kepemimpinan: ["Menggerakkan orang", "Orang ikut karena percaya sama kamu."],
  "literasi-ai": ["Membaca data dan AI", "Bisa menilai jawaban mesin sebelum memakainya."], "keamanan-digital": ["Menjaga keamanan digital", "Melindungi data dan akun, punyamu dan punya orang."],
  "literasi-teknologi": ["Luwes dengan teknologi", "Alat baru cepat kamu pahami dan kamu tahu kapan memakainya."], "manajemen-proyek": ["Menyelesaikan rencana", "Rencana besar jadi langkah kecil yang benar-benar beres."],
  "komunikasi-kompleks": ["Menjelaskan yang rumit", "Hal sulit jadi jelas buat orang yang berbeda-beda."], "kepedulian-lingkungan": ["Menjaga alam", "Memikirkan tanah, air, dan udara waktu mengambil keputusan."], mengajar: ["Mengajari sampai bisa", "Orang lain bisa mengerjakannya sendiri sesudah kamu ajari."],
};
/** Pertanyaan Kenali Dirimu yang ditanyakan orang rumah; `id` sama, jadi jawabannya terbaca di kedua tempat. */
export const TANYA_RUMAH: Array<{ id: string; siapa: string; t: string }> = [
  { id: "d2_q1", siapa: "Temanmu", t: "Kamu pernah nggak ngerjain sesuatu sampai lupa waktu? Lagi ngapain itu?" },
  { id: "d3_q3", siapa: "Adikmu", t: "Di rumah, orang paling sering minta tolong apa ke kamu?" },
  { id: "d3_q1", siapa: "Ibumu", t: "Siapa yang pernah memuji kamu? Dia bilang apa?" },
  { id: "d2_q2", siapa: "Gurumu", t: "Orang yang baru kenal kamu, biasanya bilang kamu orangnya gimana?" },
  { id: "d1_q1", siapa: "Kakekmu", t: "Kalau hati lagi berat, ayat atau doa mana yang bikin kamu tenang?" },
  { id: "ach_q3", siapa: "Tetanggamu", t: "Pernah ada yang berat, tapi belakangan kamu bersyukur itu terjadi?" },
  { id: "ge_gap", siapa: "Gurumu", t: "Satu hal yang mau kamu kuatkan tahun ini, apa?" },
  { id: "d4_q1", siapa: "Ayahmu", t: "Lima tahun lagi, kamu mau rumah dan kampung ini kayak gimana?" },
];
export const HIDUP = {
  rumah: "Sini, ngobrol dulu", kebun: "Kebun skillku", tanya: (s: string) => `${s} tanya`, jawab: "Tulis sesukamu", simpan: "Simpan", lain: "Pertanyaan lain", tersimpan: "Tersimpan di Kenali Dirimu.", semua: "Buka semua di Kenali Dirimu",
  kebunJudul: "Kebun skillmu", kebunIsi: "Ada 17 benih di sini. Yang tumbuh hanya yang sungguh kamu pakai buat orang. Ketuk satu.",
  kebunIsiAda: (n: number) => `${n} dari 17 sudah tumbuh, dari yang sungguh kamu kerjakan. Ketuk satu.`,
  tumbuh: ["Masih benih", "Baru tumbuh: sudah kamu pakai sekali", "Makin besar", "Sudah berbuah"], kali: (n: number) => `Sudah kamu pakai ${n} kali.`, dipakai: "Di kampung ini, dibutuhkan sama:", peta: "Lihat di Peta Keterampilan",
  // Rencana "kapan" dan "kalau terhalang": Wang, Wang, Gai 2021, 24 ukuran efek, g = 0,336, https://doi.org/10.3389/fpsyg.2021.565202
  kapan: "Kapan kamu ke sana?", kapanPilih: (balai: boolean) => ["Begitu pulang", balai ? "Sore ini" : "Habis Ashar", "Malam ini", "Akhir pekan ini"], kalau: "Kalau pas waktunya kamu malas?", kalauPilih: ["Lima menit saja dulu", "Ajak satu teman", "Besok, jam yang sama"], kalauIsi: "Kalau malas", tercatat: "Tercatat di kampungmu.",
  janji: "Janjimu", sudah: "Sudah aku kerjakan", belum: "Belum sempat", gimana: "Gimana hasilnya?", hasil: { ringan: "Dia terbantu", sebagian: "Lumayan, belum selesai", belum: "Belum berhasil" }, cerita: "Ceritakan sedikit, kalau mau",
  catat: "Catat", berubah: "Kampungmu berubah karena kamu.", berubahIsi: "Perbuatanmu sungguhan, dan bekasnya tetap ada tiap kamu pulang ke sini.", gagal: "Kamu sudah coba. Itu juga tumbuh.", gagalIsi: "Di kebunmu ada yang tumbuh dari sini: kemampuan bangkit lagi.",
  tulis: "Tulis sendiri", tulisContoh: "Misalnya: aku suka catur, aku pengin bikin…", sambung: "Sambungkan", atau: "Atau pilih yang paling dekat", pikir: "Sebentar, lagi disambungkan…",
  galat: { masuk: "Kalau kamu masuk, Sulu bisa merangkai idenya dari tulisanmu. Sementara ini yang paling dekat.", lain: "Sulu lagi nggak bisa merangkai dari tulisanmu. Sementara ini yang paling dekat." }, masuk: "Masuk",
  siapa: "Siapa yang kamu lihat?", siapaIsi: "Banyak yang nggak masuk angka. Ceritakan, nanti dia ada di kampung ini.", siapaContoh: "Misalnya: tukang parkir depan sekolah yang tidur di emperan", hadir: "Hadirkan dia", ucapLain: "Aku di sini",
  siang: "Jadikan siang", malam: "Jadikan malam",
};
/** Untuk orang yang diceritakan siswa sendiri: [minggu ini, sepuluh tahun lagi], menurut kesukaan. */
export const IDE_LAIN: Record<IdSuka, [string, string]> = {
  ngobrol: ["Sapa dia waktu kamu lewat bareng teman. Tanya kabarnya, dengarkan sampai selesai.", "Kamu bekerja mendampingi orang yang biasanya dilewati, dan kota mendengarkan laporanmu."],
  gambar: ["Gambar atau rekam satu cerita tentang harinya, sesudah dia mengizinkan.", "Karyamu membuat orang melihat mereka, dan bantuan datang ke tempat yang benar."],
  ngoprek: ["Perhatikan satu alat yang bikin harinya repot. Coba perbaiki atau buatkan yang lebih enak dipakai.", "Kamu merancang alat murah yang dipakai ribuan orang dengan pekerjaan seperti dia."],
  jualan: ["Tanya apa yang bisa dia buat atau kerjakan, lalu carikan satu pembeli.", "Usahamu mempekerjakan orang yang dulu susah diterima kerja."],
  hitung: ["Bantu hitung uang masuk dan keluarnya selama seminggu, kalau dia mau.", "Hitunganmu dipakai pemerintah daerah untuk memutuskan siapa yang didahulukan."],
  ajar: ["Ajari satu hal yang dia ingin bisa. Dua puluh menit cukup.", "Kamu membuka tempat belajar yang jamnya mengikuti jam kerja mereka."],
  alam: ["Masak satu porsi lebih, makan bareng dia.", "Dapur dan kebunmu memberi makan sekaligus memberi kerja."],
  kumpul: ["Ajak tiga teman, tanya dia lagi butuh apa, lalu kerjakan bareng.", "Kamu memimpin gerakan yang sudah punya cabang di banyak kota."],
};
/** Bagian Sulu yang lain sebagai tempat di kampung. */
export const TEMPAT: Record<"masjid" | "sekolah" | "ronda" | "posyandu" | "penunjuk" | "menara" | "baca" | "angkot", { nama: string; isi: string; ke: Array<[string, string]> }> = {
  penunjuk: { nama: "Papan penunjuk jalan", isi: "Dari orang yang kamu pedulikan sampai jadi pekerjaan dan penghidupanmu.", ke: [["/jalan-bakti", "Rancang jalanku"], ["/tangga", "Lihat sejauh apa aku bisa sampai"], ["/rencana-aksi", "Tulis rencanaku"], ["/proposal-diri", "Tunjukkan ke orang tua"]] },
  sekolah: { nama: "Sekolah", isi: "Pekerjaan apa yang lagi tumbuh, dan apa yang dicari orang yang sudah puluhan tahun memilih karyawan?", ke: [["/insight", "Dunia lagi berubah ke mana"], ["/compass", "Dengar empat orang ahli"], ["/guru-bk", "Ruang Guru BK"]] },
  menara: { nama: "Suar di bukit", isi: "Dulu menyala tiap malam. Ceritamu dimulai dari sini.", ke: [] },
  baca: { nama: "Rumah baca", isi: "Mau tahu lebih dalam? Semua angka, penelitian, dan istilahnya ada di sini.", ke: [["/baca", "Masuk ke rumah baca"], ["/baca#daerah", "Bandingkan daerahku"], ["/glossary", "Buka kamus"]] },
  angkot: { nama: "Angkot yang lagi ngetem", isi: "Sopirnya menunduk ke HP. Kamu lihat gambarnya berputar. Kamu tahu itu apa, dan nggak ada yang bilang apa-apa.", ke: [["/tirai/judol", "Buka tirainya"], ["/tirai", "Lihat tirai yang lain"]] },
  masjid: { nama: "Masjid", isi: "Duduk sebentar. Kamu ada di kampung ini untuk apa?", ke: [["/teduh", "Mulai dari keadaanku sekarang"], ["/mukadimah", "Buka Mukadimah"]] },
  ronda: { nama: "Pos ronda", isi: "Di sini kebaikan diteruskan dari satu orang ke orang berikutnya.", ke: [["/obor", "Teruskan obor"], ["/cahaya", "Lihat Indonesia menyala"], ["/kakak", "Ajak satu kelas ke sini"]] },
  posyandu: { nama: "Posyandu", isi: "Kalau lagi berat, kamu boleh minta ditemani. Ada orang yang siap mendengarkan.", ke: [["/teduh", "Masuk ke tempat teduh"], ["/bila-tidak-baik-baik-saja", "Lihat siapa yang bisa dihubungi"]] },
};
export const HIDUP2 = {
  semuaTempat: "Semua tempat", semuaIsi: "Ketuk bangunannya di kampung, atau pilih dari sini.", rumah: "Rumahku", rumahIsi: "Tempat kamu ditanya dan menjawab pelan-pelan.", kebunIsi: "Skill yang tumbuh dari perbuatanmu.", balai: "Balai Desa",
  kisah: "Buka Kisahku", putar: "Putar kisah kampungku", awal: "Awalnya kampung ini begini.", akhir: (n: number) => `Sekarang begini. ${n} kali kamu bergerak.`, ulang: "Putar lagi", foto: "Kirim gambarnya", fotoJudul: "Kampungku hari ini", fotoIsi: "Gambar ini hanya memuat nama desa dan jumlahnya. Ceritamu nggak ikut.", bagi: "Kirim", simpan: "Simpan gambar", tahan: "Kalau tombolnya nggak jalan, tekan lama gambarnya.",
  gambar: (n: number) => (n ? `${n} kali aku bergerak buat orang di sini.` : "Aku mulai dari sini."),
  bersama: "Tampilkan ke teman sedesa", bersamaIsi: "Yang mereka lihat hanya bangunannya. Namamu dan ceritamu nggak ikut.", sudah: "Sudah berdiri di kampung bersama.", gagal: "Belum bisa sekarang. Di kampungmu sendiri bangunannya tetap ada.",
  sekelas: (n: number) => `Kelasmu sudah ${n} kali bergerak.`, bersamaKelas: "Tampilkan ke kampung kelas",
  sedesa: (n: number) => `Orang di sini sudah ${n} kali bergerak.`, untukDia: (n: number) => `${n} kali orang sini sudah bergerak buat dia. Kamu bisa ikut.`,
  pulang: "Kampungku", petunjuk: "Ketuk orang atau bangunannya.",
};

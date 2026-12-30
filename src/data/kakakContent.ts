// Pintu untuk mahasiswa IOU, guru, dan dai: membawa satu kelas ke kampungnya selama satu semester.
// Akar (Raihan 29 Des 2026): «kebanyakan dari demografi mahasiswa kita itu adalah guru … punya reach ke siswa itu hampir 1 tahun penuh»; layanan masyarakat sebagai penggeraknya.
// Dasar: dampak bimbingan karier paling besar bila ada manusia yang menemani (Whiston dkk. 2017); layanan yang terasa berguna menguat bila dipilih sendiri lalu direfleksikan.
export interface Pertemuan { id: string; judul: string; menit: number; langkah: string[]; tanya: string; buka?: [string, string] }
export const PERTEMUAN: Pertemuan[] = [
  { id: "datang", judul: "Datang ke kampung sendiri", menit: 45, langkah: ["Tampilkan kampungnya di layar, pakai desa sekolah.", "Tiap anak membuka desanya sendiri di HP.", "Beri sepuluh menit untuk keliling tanpa tugas."], tanya: "Siapa yang paling lama kamu lihat, dan kenapa?" },
  { id: "dengar", judul: "Dengarkan satu orang", menit: 60, langkah: ["Tiap anak memilih satu orang di kampung.", "Berpasangan: ceritakan orang itu seolah kamu dia.", "Tulis satu pertanyaan yang mau ditanyakan ke orang sungguhan."], tanya: "Di dekat rumahmu, siapa yang mirip dia?" },
  { id: "turun", judul: "Turun, cari tahu", menit: 90, langkah: ["Pergi berkelompok, siang hari, dengan izin sekolah dan orang tua.", "Tanya satu orang: yang paling bikin susah apa?", "Dengarkan. Belum perlu menolong."], tanya: "Apa yang ternyata beda dari dugaanmu?" },
  { id: "janji", judul: "Sambungkan dengan yang kamu suka", menit: 60, langkah: ["Tiap anak menulis kesukaannya di kampung.", "Pilih satu hal yang bisa selesai minggu ini.", "Sebutkan janjinya ke satu teman."], tanya: "Siapa yang akan menanyakan kabarmu minggu depan?" },
  { id: "kabar", judul: "Yang berhasil dan yang belum", menit: 45, langkah: ["Buka kampung kelas di layar.", "Yang berhasil bercerita, yang belum berhasil juga bercerita.", "Yang belum memilih langkah yang lebih kecil."], tanya: "Apa yang kamu coba lagi dengan cara lain?" },
  { id: "bertemu", judul: "Undang orang yang mengerjakannya", menit: 60, langkah: ["Undang kader, perawat, petani, atau pemilik usaha dari daerah itu.", "Anak-anak yang bertanya, kamu mendengarkan.", "Catat satu keterampilan yang ia pakai tiap hari."], tanya: "Dulu dia mulai dari mana?" },
  { id: "jalan", judul: "Rancang jalannya", menit: 90, langkah: ["Buka Jalan Bakti dari kampung.", "Tulis apa yang mau dibangun dan dari mana hidupnya.", "Kelompok kecil saling bertanya sampai jelas."], tanya: "Kalau gagal tiga kali, apa yang tetap mau kamu kerjakan?", buka: ["/jalan-bakti", "Buka Jalan Bakti"] },
  { id: "tunjuk", judul: "Tunjukkan ke orang tua", menit: 60, langkah: ["Undang orang tua dan Guru BK.", "Tiap anak memutar kisah kampungnya.", "Orang tua menjawab satu hal yang mereka lihat pada anaknya."], tanya: "Sesudah ini, siapa yang menemanimu?", buka: ["/proposal-diri", "Buka Proposal Diri"] },
];
export const KAKAK = {
  judul: "Bawa satu kelas ke kampungnya sendiri", isi: "Untuk mahasiswa IOU, guru, dai, dan siapa pun yang dipercaya anak-anak. Delapan pertemuan, satu semester, dan yang mereka kerjakan sungguh sampai ke orang.",
  nama: "Nama kelas", namaContoh: "Misalnya: XI IPS 2", jumlah: "Berapa anak?", tempat: "Sekolah atau tempatnya", buat: "Buat kampung kelas",
  kode: "Kode kelas", bagi: "Kirim ke grup kelas", salin: "Salin tautan", tersalin: "Tautannya sudah tersalin.", gagalSalin: "Belum tersalin. Salin langsung dari sini:", layar: "Tampilkan di layar kelas",
  pesan: (k: string, u: string) => `Buka kampungmu sendiri, lalu cari satu orang yang mau kamu bantu. Kelas ${k}:\n${u}`,
  kampung: "Kampung kelasmu", kosong: "Belum ada yang bergerak. Biasanya mulai ramai sesudah pertemuan keempat.", belum: "Jumlahnya belum bisa dibaca sekarang. Coba lagi nanti.", gerak: (n: number) => `${n} kali bergerak`, terakhir: "Terakhir",
  anonim: "Kamu melihat jumlahnya saja. Nama dan cerita tetap milik anak-anak; tanyakan langsung ke mereka.",
  pertemuan: "Delapan pertemuan", tanya: "Tanyakan", selesai: "Sudah dijalankan", tanggal: "Tanggal", jam: "Jam", hadir: "Yang hadir", catatan: "Yang kamu lihat", batal: "Hapus catatan",
  aman: "Menjaga anak-anak", amanIsi: ["Selalu bertemu di sekolah atau tempat terbuka, dengan sepengetahuan sekolah dan orang tua.", "Jangan bertemu berdua saja, dan jangan minta anak merahasiakan percakapan.", "Kunjungan ke warga selalu berkelompok. Untuk judi, utang, dan kekerasan, anak cukup mendengarkan dan melapor ke orang dewasa; menyelesaikannya tugas orang dewasa."], tolong: "Kalau ada anak yang bercerita tentang bahaya",
  laporan: "Laporanmu", laporanIsi: "Disusun dari yang kamu catat di atas. Bisa dipakai sebagai bahan laporan Layanan Masyarakat; yang menyetujui jamnya tetap pembimbing dan IOU.", salinLaporan: "Salin laporan", kosongLaporan: "Catat satu pertemuan dulu.", baru: "Mulai kelas baru", yakin: "Catatan kelas ini akan hilang dari perangkatmu. Salin laporannya dulu. Lanjut?",
  dariGuru: "Bawa satu kelas selama satu semester", dariGuruAjak: "Delapan pertemuan di kampung mereka sendiri, dengan kode kelas dan laporan yang tersusun dari catatanmu.", dariGuruTombol: "Buat kampung kelas",
  guru: "Untuk Guru BK: rancangan layanan dan laporan sekolah", simpanan: "Catatan ini tersimpan di perangkatmu saja.",
};

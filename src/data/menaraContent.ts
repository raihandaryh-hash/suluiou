// Suar di bukit: cerita utama kampung. Dulu menyala tiap malam, sekarang gelap, dan menyala lagi bab demi bab dari yang sungguh dikerjakan.
// Akar (Raihan 29 Des 2026 22.08): Sulu menjadi bara yang membuat suar-suar menyala di seluruh Indonesia; 22.44: «Every game must have a story, right?»;
// 01.44: «They need a story that is strong enough, in which they are the main actor in it»; Mukadimah: cukup menjadi cahaya di tempatmu sendiri, lalu menyalakan orang di sekitarmu.
// Bentuk ditiru dari Evoke (World Bank): cerita bersambung, tugas di dunia nyata, dan bukti dari yang dikerjakan; dan Alba (ustwo): pulau yang membaik dari kebaikan kecil.
// Dasar: Sailer & Homner (2020), cerita dalam permainan membantu perbuatan (pengaruh kecil); Freeman dkk. (2017), Evoke di Kolombia.
// Tidak ada poin, peringkat, atau hukuman karena absen. Bab tidak mengunci apa pun; semua tempat selalu bisa dibuka.
export type Aku = "siswa" | "mahasiswa" | "guru" | "ortu" | "pembaca";
export const AKU: Record<Aku, { label: string; isi: string }> = {
  siswa: { label: "Siswa", isi: "Aku mau tahu jalanku" },
  mahasiswa: { label: "Mahasiswa", isi: "Aku mau berguna, sendiri atau bersama satu kelas" },
  guru: { label: "Guru atau Guru BK", isi: "Aku mendampingi anak-anak" },
  ortu: { label: "Orang tua", isi: "Aku mau mengerti anakku" },
  pembaca: { label: "Pembaca atau peneliti", isi: "Aku mau lihat data dan penelitiannya" },
};
export type IdBab = "datang" | "dengar" | "kenali" | "janji" | "kerja" | "lagi" | "rancang" | "nyalakan" | "kelas" | "temu" | "gerak" | "berkas" | "daerah" | "tirai" | "tahun" | "jaga" | "momen" | "panggil" | "jawab";
/** `ke` = halaman; kosong berarti dikerjakan di kampung. */
export interface Bab { judul: string; ajak: string; tombol: string; ke?: string; kakek: string }
export const BAB: Record<IdBab, Bab> = {
  datang: { judul: "Datang", ajak: "Lihat-lihat dulu kampungnya.", tombol: "Keliling", kakek: "Kamu lihat menara di bukit itu? Dulu apinya kelihatan dari tiga kampung. Orang yang tersesat jadi tahu ke mana harus jalan." },
  dengar: { judul: "Mendengar", ajak: "Dengarkan tiga orang di kampung.", tombol: "Cari orangnya", kakek: "Apinya mati bukan karena kayunya habis. Semua orang mengira orang lain yang akan naik ke sini. Coba kamu dengar dulu mereka." },
  kenali: { judul: "Mengenal diri", ajak: "Jawab dua pertanyaan di rumahmu.", tombol: "Pulang ke rumah", kakek: "Sebelum bawa kayu, kamu harus tahu tanganmu kuat di mana. Pulang sebentar. Pikirkan." },
  janji: { judul: "Memilih satu orang", ajak: "Pilih satu orang, sambungkan dengan yang kamu suka.", tombol: "Pilih orangnya", kakek: "Nggak usah semuanya. Satu orang saja. Kayu pertama selalu yang paling susah dibawa naik." },
  kerja: { judul: "Mengerjakannya", ajak: "Kerjakan janjimu di dunia nyata, lalu ceritakan di sini.", tombol: "Lihat janjiku", kakek: "Nah, ada asapnya. Janji itu asap. Apinya baru ada kalau kamu turun dan mengerjakannya." },
  lagi: { judul: "Sekali lagi", ajak: "Coba satu kali lagi, buat dia atau orang lain.", tombol: "Cari orang berikutnya", kakek: "Nyala! Kecil, tapi nyala. Api kecil mati kalau ditinggal. Besok kamu ke sini lagi, ya." },
  rancang: { judul: "Merancang jalan", ajak: "Rancang apa yang mau kamu bangun, dan dari mana hidupnya.", tombol: "Buka Jalan Bakti", ke: "/jalan-bakti", kakek: "Kamu sudah tahu siapa yang kamu tolong dan tanganmu kuat di mana. Sekarang pikirkan yang lama: seumur hidup kamu mau jaga api yang mana?" },
  nyalakan: { judul: "Menyalakan yang lain", ajak: "Tunjukkan jalanmu ke orang tua, atau ajak satu teman.", tombol: "Buka Proposal Diri", ke: "/proposal-diri", kakek: "Lihat ke seberang laut. Ada yang menjawab. Mereka lihat apimu, lalu menyalakan punya mereka." },
  kelas: { judul: "Membawa satu kelas", ajak: "Buat kode kelas, supaya mereka datang ke kampung yang sama.", tombol: "Buat kampung kelas", ke: "/kakak", kakek: "Saya sudah tua buat naik sendirian. Tapi kalau kamu bawa anak-anak itu, sekali jalan kayunya cukup sebulan." },
  temu: { judul: "Pertemuan pertama", ajak: "Jalankan satu pertemuan, lalu catat.", tombol: "Lihat delapan pertemuan", ke: "/kakak", kakek: "Jangan ceramah dulu. Biarkan mereka lihat kampungnya. Yang diam biasanya sedang memikirkan seseorang." },
  gerak: { judul: "Kelasnya bergerak", ajak: "Tunggu sampai ada yang sungguh mengerjakan sesuatu.", tombol: "Lihat kampung kelas", ke: "/kakak", kakek: "Hari ini bukan kamu yang bawa kayu. Mereka." },
  berkas: { judul: "Membaca satu orang", ajak: "Buka satu berkas: seberapa besar, kenapa, dan apa yang mempan.", tombol: "Buka rumah baca", ke: "/baca", kakek: "Menolong tanpa tahu itu seperti bawa kayu basah. Niatnya baik, asapnya saja yang banyak. Baca dulu." },
  daerah: { judul: "Membandingkan daerah", ajak: "Lihat daerahmu di antara 514 kabupaten dan kota.", tombol: "Bandingkan daerah", ke: "/baca#daerah", kakek: "Dari atas menara, kampung orang lain juga kelihatan. Ada yang sudah lebih dulu menyelesaikan masalah kita." },
  tirai: { judul: "Membuka tirai", ajak: "Lihat bagaimana satu jebakan dibuat.", tombol: "Buka tirai", ke: "/tirai", kakek: "Orang-orang tua di sini suka berbisik kalau kamu lewat. Mereka kira kamu belum tahu. Kamu sudah lihat, kan? Sini, saya ceritakan yang sebenarnya." },
  tahun: { judul: "Satu tahun bersama mereka", ajak: "Jalani satu musim bersama Dimas dan Nisa.", tombol: "Mulai dari musim ini", ke: "/guru-bk#tahun", kakek: "Penjaga suar itu bekerja menurut musim. Angin barat beda jaganya dengan kemarau. Anak-anak juga begitu; ada bulannya mereka gampang padam." },
  jaga: { judul: "Menjaga apinya", ajak: "Kerjakan satu langkah kecil, tujuh kali.", tombol: "Buka rencanaku", ke: "/rencana-aksi", kakek: "Menyalakan api itu bisa siapa saja. Yang bangun jam tiga pagi buat menambah kayunya, itu baru penjaga suar." },
  momen: { judul: "Tahu apa yang sedang ia hadapi", ajak: "Lihat tanggal penting dan yang sedang dipikirkan anakmu.", tombol: "Buka ruang orang tua", ke: "/orang-tua", kakek: "Anak yang diam belum tentu tidak punya cerita. Kadang ia cuma tidak tahu harus mulai dari mana." },
  panggil: { judul: "Mengatakan yang kamu lihat", ajak: "Tulis satu hal baik yang kamu lihat pada seorang anak.", tombol: "Tulis untuknya", ke: "/panggil", kakek: "Dulu ada yang bilang ke saya, “Kamu bisa jaga api ini.” Satu kalimat. Empat puluh tahun saya di sini." },
  jawab: { judul: "Membaca rencananya", ajak: "Minta anakmu mengirim Proposal Diri, lalu jawab bersama.", tombol: "Lihat bentuknya", ke: "/proposal-diri", kakek: "Kalau dia datang bawa rencana, jangan langsung dinilai. Tanya dulu, siapa yang mau dia tolong." },
};
export const URUTAN_BAB: Record<Aku, IdBab[]> = {
  siswa: ["datang", "dengar", "tirai", "kenali", "janji", "kerja", "lagi", "rancang", "jaga", "nyalakan"],
  mahasiswa: ["datang", "dengar", "tirai", "berkas", "janji", "kerja", "kelas", "temu", "gerak"],
  guru: ["datang", "dengar", "tahun", "tirai", "berkas", "kelas", "temu", "gerak", "panggil"],
  ortu: ["datang", "dengar", "tirai", "momen", "panggil", "jawab"],
  pembaca: ["datang", "dengar", "berkas", "daerah", "janji", "kerja"],
};
export const MENARA = {
  buka1: { besar: "Dulu ada api di bukit ini", isi: "Orang yang tersesat melihatnya dari jauh, lalu tahu ke mana harus jalan. Sekarang gelap. Nggak ada yang tahu siapa yang harus menyalakannya." },
  nama: "Suar di bukit", siapa: "Kakek penjaga suar", tanya: "Kamu datang sebagai siapa?", tanyaIsi: "Kampungnya sama. Jalannya saja yang beda. Kapan pun bisa diganti di menara.", ganti: "Ganti peran", bab: (n: number, dari: number) => `Bab ${n} dari ${dari}`, buka: "Ceritanya",
  selesai: "Suarnya menyala penuh.", selesaiIsi: "Di seberang laut, satu per satu kampung lain ikut menyala. Ceritanya nggak berhenti di sini; api ini perlu dijaga.", bebas: "Boleh dikerjakan tidak berurutan. Nggak ada yang terkunci.", ucap: "Dulu ini menyala",
  lihat: "Lihat suarnya", dalam: "Baca lebih dalam tentang ini",
  tandai: "Sudah aku lakukan", dengar: (n: number) => `${n} dari 3 orang`,
};

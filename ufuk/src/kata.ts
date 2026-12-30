// Semua kalimat. Kejadian ketiga kisah diambil dari sumber di src/data/jendelaContent.ts; tidak ada ucapan yang dikarang untuk orang sungguhan.
// Penjaga adalah tokoh rekaan Sulu.
export interface Kata { n?: string; t: string }
export const PENJAGA: Kata[][] = [
  [ { n: "Penjaga", t: "Pagi. Kamu datang sebelum mataharinya." }, { n: "Penjaga", t: "Semua orang yang pernah lewat sini berdiri di tempatmu dulu: melihat ufuk, belum tahu jalannya." }, { n: "Penjaga", t: "Mereka meninggalkan tiga bara di padang ini. Tiap bara milik orang yang benar-benar pernah hidup." }, { n: "Penjaga", t: "Ambil ketiganya, dari mana saja. Lalu nyalakan suar di ujung tebing." } ],
  [ { n: "Penjaga", t: "Cari cahayanya. Kamu bebas mulai dari mana saja." } ],
  [ { n: "Penjaga", t: "Ketiganya sudah di tanganmu. Suarnya di ujung tebing, lurus ke ufuk." } ],
  [ { n: "Penjaga", t: "Ufuk itu dari tadi di sana. Pagi ini kamu yang menyalakannya." } ],
];
export interface Kisah { id: string; judul: string; kata: Kata[]; bara: string }
export const KISAH: Kisah[] = [
  { id: "eroh", judul: "Air di balik cadas", bara: "Mulai dulu, biar sendirian.", kata: [
    { n: "Eroh, Tasikmalaya, 1985", t: "Galunggung meletus. Tiga tahun kemudian, sawah kampungnya masih kering." },
    { n: "Eroh, Tasikmalaya, 1985", t: "Ia memahat tebing cadas seorang diri, 45 hari. Orang menyebutnya perempuan gila." },
    { n: "Eroh, Tasikmalaya, 1985", t: "Lalu sembilan belas orang ikut. Sesudah dua setengah tahun, airnya sampai ke tiga desa." } ] },
  { id: "angin", judul: "Kincir dari barang bekas", bara: "Pakai yang ada di dekatmu.", kata: [
    { n: "William, Malawi, 2001", t: "Umurnya 14 tahun. Uang sekolahnya tidak ada, jadi ia berhenti." },
    { n: "William, Malawi, 2001", t: "Di perpustakaan desa ia menemukan gambar kincir. Bahannya ia cari di tumpukan barang bekas." },
    { n: "William, Malawi, 2001", t: "Kincir itu berputar dan menyalakan empat lampu. Tetangganya antre mengisi baterai HP." } ] },
  { id: "rimba", judul: "Papan tulis di hutan", bara: "Ilmu menjaga yang kamu sayangi.", kata: [
    { n: "Orang Rimba, Jambi", t: "Mereka pernah diberi surat perjanjian untuk dicap jempol. Isinya tidak bisa mereka baca." },
    { n: "Orang Rimba, Jambi", t: "Anak-anaknya belajar huruf. Sesudah besar, mereka memetakan hutannya sendiri." },
    { n: "Orang Rimba, Jambi", t: "Kira-kira dua belas tahun kemudian, aturan adat mereka masuk ke zonasi taman nasional." } ] },
];
export const P = {
  gerak: matchMedia("(pointer:coarse)").matches ? "Geser jarimu di layar untuk berjalan" : "Berjalan dengan tombol panah atau WASD",
  bicara: "Sapa", dengar: "Dekati", nyala: "Nyalakan suar", kurang: (n: number) => `Suar ini butuh tiga bara. Kamu membawa ${n}.`,
  dapat: "Bara didapat", tujuan: ["Temui penjaga di jalan setapak", "Cari tiga bara di padang", "Bawa baranya ke suar di ujung tebing", ""],
  akhir: { judul: "Ufuknya terbuka", isi: "Tiga orang itu mulai dari satu hal yang mengganggu mereka.", tanya: "Di dekatmu, apa yang semua orang keluhkan, tetapi belum ada yang mulai?" },
};

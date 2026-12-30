// Satu langkah, tiga puluh hari: rencana yang menyebut kapan, apa, dan apa yang akan menghalangi.
// Akar (Raihan): 18 Nov 2026 fitur termahal Sulu, «on how to assist people to fulfill their life purpose» sesudah proposalnya jadi; pengukuran tindak lanjut H+7 dan H+30.
// Dasar: Gollwitzer & Sheeran (2006), 94 uji, rencana "kalau-maka" (d = 0,65); Duckworth dkk. (2013), siswa SMP dari keluarga kurang mampu yang diajari menyebut halangannya: nilai, kehadiran, dan perilakunya membaik;
// Lally dkk. (2010): terlewat satu kali tidak mengganggu terbentuknya kebiasaan. Karena itu rantainya tidak putus dan tidak pernah kembali ke nol.
export interface Saat { teks: string; jam: string; ritme: "hari" | "pekan" }
export const SAAT: Saat[] = [
  { teks: "habis Subuh", jam: "05:15", ritme: "hari" }, { teks: "pulang sekolah", jam: "15:30", ritme: "hari" }, { teks: "habis Magrib", jam: "18:30", ritme: "hari" }, { teks: "habis Isya", jam: "19:45", ritme: "hari" }, { teks: "sebelum tidur", jam: "21:15", ritme: "hari" }, { teks: "Sabtu pagi", jam: "08:00", ritme: "pekan" },
];
/** [halangan, jalan keluarnya] dalam satu kalimat "Kalau …, aku akan …". */
export const HALANG: Array<[string, string]> = [
  ["keburu buka HP", "taruh HP di ruangan lain dulu"], ["capek", "kerjakan versi dua menitnya"], ["malu", "mulai dari satu orang yang kukenal"], ["diajak teman", "bilang, sepuluh menit lagi aku nyusul"], ["lupa", "taruh alatnya di atas bantal sejak pagi"], ["disuruh bantu di rumah", "kerjakan langsung sesudah itu selesai"],
];
/** Langkah kecil yang bisa diulang, untuk yang belum tahu mau mulai dari mana. */
export const CONTOH = ["latihan sepuluh menit", "ajari satu anak membaca", "baca dua halaman", "tulis satu hal yang kulihat di sekitarku", "tanya kabar satu orang", "kerjakan satu bagian kecil rencanaku"];
export const TEKS_30 = {
  judul: "Satu langkah, tiga puluh hari", isi: "Jalanmu panjang. Hari ini cukup satu langkah, yang kecil sampai bisa kamu kerjakan di hari terburukmu.",
  kapan: "Kapan?", kapanLain: "Atau tulis waktumu sendiri", apa: "Apa yang kamu kerjakan?", apaContoh: "Misalnya: ajari Bimo membaca satu halaman", apaBantu: "Pilih yang bisa diulang dan selesai dalam sepuluh menit.", dari: "Dari Jalan Baktimu, kalau bisa diulang",
  halang: "Apa yang paling sering menggagalkanmu?", halangLain: "Atau tulis sendiri", kalau: "Kalau itu terjadi, kamu akan apa?", kalimat: "Ini rencanamu", mulai: "Mulai hari ini", ubah: "Ubah rencana", simpan: "Selesai mengubah",
  hari: (n: number) => `Hari ke-${n}`, pekan: (n: number) => `Pekan ke-${n}`, jumlah: (n: number, r: string) => (n ? `${n} kali sudah kamu kerjakan.` : `Belum ada yang menyala. Mulai ${r === "pekan" ? "pekan" : "hari"} ini.`),
  tandai: { hari: "Sudah kukerjakan hari ini", pekan: "Sudah kukerjakan pekan ini" }, sudah: { hari: "Hari ini sudah. Sampai besok.", pekan: "Pekan ini sudah. Sampai pekan depan." }, batal: "Batalkan",
  lewat: "Kemarin kelewat. Nggak apa-apa, satu kali nggak merusak apa pun. Jangan sampai dua kali.", lewatBanyak: "Beberapa kali kelewat. Biasanya itu tanda langkahnya kebesaran. Kecilkan sampai terasa gampang.", kecilkan: "Kecilkan langkahnya", ketuk: "Ada yang lupa ditandai? Ketuk harinya.",
  tamat: (n: number) => (n >= 21 ? "Tiga puluh hari lewat, dan kamu masih di sini. Ini sudah jadi bagian dari dirimu." : n >= 8 ? "Tiga puluh hari lewat. Kamu lebih sering mengerjakannya daripada orang yang cuma berencana." : "Tiga puluh hari lewat. Sekarang kamu tahu langkah ini belum pas. Itu juga hasil. Coba yang lebih kecil."), lagi: "Mulai tiga puluh hari baru",
  ingat: "Pasang pengingat di kalender HP", ingatIsi: "Berkas kecil untuk kalendermu. Bunyinya mengikuti HP-mu.", jam: "Jam berapa?",
  teman: "Siapa yang akan menanyakan kabarmu?", temanContoh: "Misalnya: Ibu, Raka, Bu Rina", minta: "Minta dia menanyakan kabarku", pesan: (n: string, k: string, a: string, z: string) => `${n ? `${n}, a` : "A"}ku mulai satu langkah kecil selama 30 hari:\n\n“${k}”\n\nBoleh tolong tanyakan kabarku tanggal ${a} dan ${z}? Cukup tanya, “Masih jalan?”`,
  susul: "Yang ini boleh menyusul", susulIsi: "Isi yang terasa jelas saja. Semuanya tersimpan sendiri.", punyamu: "Yang pernah kamu tulis atau dibilang orang. Ketuk untuk memakainya:",
  renungan: "Sebelum menyusun langkah", rumus: "Kuat dan bisa dipercaya", doa: "Doa di persimpangan", baca: "Baca renungannya", lanjut: "Tunjukkan ke orang tuamu", surat: "Baca suratmu",
  dasar: "Kenapa bentuknya begini", dasarIsi: [
    { t: "Dari 94 uji, orang yang menulis kapan dan bagaimana ia akan mulai lebih sering sampai ke tujuannya.", s: "Gollwitzer & Sheeran (2006)", u: "https://www.socmot.uni-konstanz.de/publications/implementation-intentions-and-goal-achievement-meta-analysis-effects-and-processes" },
    { t: "Siswa SMP dari keluarga kurang mampu yang dilatih menyebut halangannya lebih dulu mendapat nilai, kehadiran, dan perilaku yang lebih baik.", s: "Duckworth dkk. (2013)", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4106484" },
    { t: "Kebiasaan tetap terbentuk walau sesekali terlewat.", s: "Lally dkk. (2010)", u: "https://doi.org/10.1002/ejsp.674" },
  ],
};

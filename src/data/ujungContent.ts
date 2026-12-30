// Ujung halaman bacaan: berhenti di satu perbuatan sebelum menawarkan bacaan lain (INTENT_KANON butir 9).
// Tiga ukuran berani, supaya cocok dengan keadaan yang membacanya: sendiri dulu, berdua, atau di sekitarnya.
export type IdUjung = "insight" | "compass" | "skill" | "berkas" | "tirai" | "kamus" | "program";
export type Ukuran = "sendiri" | "berdua" | "sekitar";
export const UKURAN: Record<Ukuran, string> = { sendiri: "Sendiri dulu", berdua: "Sama satu orang", sekitar: "Di sekitarku" };
export const UJUNG: Record<IdUjung, Record<Ukuran, string>> = {
  insight: { sendiri: "Tulis satu perubahan zaman yang paling kena ke hidupku", berdua: "Tanya satu orang yang sudah kerja: apa yang berubah di kerjaannya lima tahun ini", sekitar: "Cari satu usaha di dekat rumah yang mulai sepi, lalu tebak sebabnya" },
  compass: { sendiri: "Tulis satu kalimat ahli yang paling menamparku, dengan kata-kataku", berdua: "Ceritakan satu kalimat tadi ke orang rumah, lalu tanya pendapatnya", sekitar: "Perhatikan satu orang yang jago di pekerjaannya, lalu tanya cara dia belajar" },
  skill: { sendiri: "Latih satu kemampuan yang tadi kubaca, sepuluh menit", berdua: "Tanya satu teman: aku paling bisa diandalkan soal apa", sekitar: "Tawarkan satu kemampuanku ke satu tetangga" },
  berkas: { sendiri: "Tulis satu hal dari berkas ini yang ternyata aku salah kira", berdua: "Tanya satu orang yang mengalaminya: apa yang paling sering orang salah mengerti", sekitar: "Kerjakan satu bagian terkecil yang terbukti mempan" },
  tirai: { sendiri: "Hapus satu aplikasi, kontak, atau grup yang memakai trik ini", berdua: "Ceritakan triknya ke satu teman atau adik sebelum ia kena", sekitar: "Perhatikan satu iklan atau ajakan hari ini, lalu sebut triknya" },
  kamus: { sendiri: "Pakai satu istilah tadi untuk menjelaskan sesuatu di kampungku", berdua: "Jelaskan satu istilah ke orang rumah sampai ia mengangguk", sekitar: "Cari satu contoh nyatanya dalam perjalanan pulang" },
  program: { sendiri: "Tulis satu tanggal tutup di kalender, dan satu syarat yang belum kupunya", berdua: "Tanya Guru BK atau kakak kelas yang pernah mendaftar", sekitar: "Kirim info ini ke satu teman yang paling butuh" },
};
export const TEKS_UJUNG = {
  judul: "Berhenti dulu di sini", isi: "Ambil satu, kerjakan hari ini. Bacaan yang lain bisa menunggu.", ambil: "Aku ambil ini", sudahAmbil: "Sip. Tutup layarnya, kerjakan dulu.", simpan: "Tersimpan di perangkat ini. Kami tanya lagi waktu kamu kembali.", ganti: "Ganti",
  kembali: "Waktu itu kamu mengambil ini:", sudah: "Sudah kukerjakan", belum: "Belum", hapus: "Hapus", bagus: "Nah. Yang tadinya cuma kamu tahu, sekarang sudah jadi.", terus: "Jadikan tiga puluh hari", kecil: "Nggak apa-apa. Dua menit pertamanya saja, sekarang.", saran: "Yang kamu ambil dari bacaanmu",
};

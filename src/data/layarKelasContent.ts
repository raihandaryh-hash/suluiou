// Kisah warga sebagai pembuka tiap pertemuan kelas: diceritakan di layar, ditebak bersama, lalu dibawa ke orang sungguhan.
// Akar (Raihan): 29 Des 2026 22.08 mahasiswa yang menjadi guru; 23.37 «educate the youth … make them into suar». Bentuk ditiru dari metode kasus dan "think, pair, share".
import type { IdWajah } from "@/data/seratusContent";
/** Langkahnya dalam kata-kata untuk murid; langkah di /kakak ditulis untuk pendampingnya. */
export const LANGKAH_KELAS: Record<string, string[]> = {
  datang: ["Buka desamu sendiri di HP.", "Keliling sepuluh menit. Nggak ada tugas."],
  dengar: ["Pilih satu orang di kampungmu.", "Ceritakan dia ke teman sebelahmu, seolah kamu dia.", "Tulis satu pertanyaan buat orang sungguhan yang mirip dia."],
  turun: ["Jalan berkelompok. Jangan ada yang sendirian.", "Tanya satu orang: yang paling bikin susah apa?", "Dengarkan sampai habis. Belum perlu menolong."],
  janji: ["Tulis yang kamu suka di kampungmu.", "Pilih satu hal yang bisa selesai minggu ini.", "Sebutkan janjimu ke satu teman."],
  kabar: ["Lihat kampung kelas kita.", "Yang berhasil cerita. Yang belum juga cerita.", "Kalau belum, pilih langkah yang lebih kecil."],
  bertemu: ["Sapa tamu kita.", "Kalian yang bertanya.", "Catat satu keterampilan yang ia pakai tiap hari."],
  jalan: ["Buka Jalan Bakti dari kampungmu.", "Tulis: mau bikin apa, dan dari mana hidupnya?", "Bertiga, saling tanya sampai jelas."],
  tunjuk: ["Duduk di sebelah orang tuamu.", "Putar kisah kampungmu.", "Tanya mereka: apa yang Ibu atau Bapak lihat padaku?"],
};
/** [warga yang disarankan, pertanyaan tebak sebelum benangnya dibuka] */
export const KISAH_KELAS: Record<string, [IdWajah, string]> = {
  datang: ["berhenti", "Menurutmu, apa yang membuat dia berhenti?"], dengar: ["lansia", "Siapa di kampung ini yang sebenarnya butuh dia?"], turun: ["air", "Siapa lagi yang kena akibatnya?"], janji: ["difabel", "Apa yang bisa dia berikan ke orang lain?"],
  kabar: ["judol", "Waktu dia jatuh, siapa saja yang ikut terseret?"], bertemu: ["uang", "Kalau warungnya maju, hidup siapa yang ikut berubah?"], jalan: ["pulang", "Siapa yang bisa berubah karena dia diberi kesempatan?"], tunjuk: ["nikah", "Siapa yang tertolong kalau dia bisa belajar lagi?"],
};
export const TEKS_LAYAR = {
  bahan: "Kisah pembuka", ganti: "Ganti orangnya", mulai: "Tampilkan di layar kelas", bacaKelas: "Baca pelan-pelan. Bayangkan ini kamu.", tebak: "Tebak berdua dulu, satu menit.", buka: "Buka jawabannya", benang: "Hidupnya tersambung dengan",
  langkah: "Sekarang giliran kalian", menit: (n: number) => `${n} menit`, sesudah: "Setahun kemudian, karena ada yang datang", tanya: "Jawab sebelum pulang", kampung: "Buka kampungmu sendiri", kode: "Kode kelas", mundur: "Sebelumnya", maju: "Berikutnya", tutup: "Tutup layar", selesai: "Selesai", rekaan: "Orangnya rekaan. Yang mengalaminya sungguhan.",
};

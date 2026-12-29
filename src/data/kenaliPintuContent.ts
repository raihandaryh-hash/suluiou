// Tiga pertanyaan pertama Kenali Dirimu menurut keadaan siswa hari ini (INTENT_KANON butir 9: lihat keadaan orangnya dulu). Keadaan yang ditunjuk tidak disimpan.
// SINGKAT: pertanyaan besar di layar. Pertanyaan lengkap yang sudah disetujui tetap tampil di bawahnya, dan kuncinya sama.
export type IdPintu = "kosong" | "banyak" | "tahu" | "lelah";
export const PINTU: Record<IdPintu, { label: string; isi: string[] }> = {
  kosong: { label: "Aku nggak tahu aku bisa apa", isi: ["ach_q2", "d2_q1", "d3_q1"] },
  banyak: { label: "Aku suka banyak hal, bingung pilih", isi: ["d2_q1", "d2_q3", "d4_q1"] },
  tahu: { label: "Aku sudah tahu maunya apa", isi: ["d4_q1", "ge_gap", "d4_q3"] },
  lelah: { label: "Aku lagi capek", isi: ["d1_q1", "ach_q3", "d4_q3"] },
};
export const SINGKAT: Record<string, string> = {
  d1_q1: "Ayat atau doa apa yang paling sering menenangkanmu?", d1_q2: "Nilai apa yang kamu pegang waktu bingung?", d1_q3: "Kebaikan apa yang rutin kamu kerjakan?",
  d2_q1: "Kapan terakhir kamu lupa waktu karena asyik mengerjakan sesuatu?", d2_q2: "Apa yang sering orang bilang tentang caramu bekerja?", d2_q3: "Kalau ada acara, tugas apa yang biasanya kamu ambil?",
  d3_q1: "Siapa yang pernah memuji caramu mengerjakan sesuatu? Apa katanya?", d3_q2: "Ucapan siapa yang bikin kamu sadar kamu bisa sesuatu?", d3_q3: "Dengan apa kamu biasanya membantu keluarga atau tetangga?",
  d4_q1: "Lima tahun lagi, hidup seperti apa yang mau kamu bangun?", d4_q2: "Apa yang nggak mau kamu alami nanti?", d4_q3: "Waktu masa depan terasa gelap, apa yang bikin kamu tetap jalan?",
  ach_q1: "Kegiatan apa saja yang pernah kamu ikuti? Kamu jadi apa di sana?", ach_q2: "Kapan terakhir kamu membantu orang, dan ia benar-benar terbantu?", ach_q3: "Apa hal berat yang belakangan malah kamu syukuri?",
  abu_q1: "Apa yang langsung orang lihat darimu?", ge_gap: "Apa satu hal yang masih mau kamu kuatkan?", ge_mitigasi: "Gimana caramu menumbuhkannya?",
};
export const TEKS_PINTU = { judul: "Hari ini kamu yang mana?", isi: "Tiga pertanyaan saja. Pilihanmu nggak disimpan.", nulis: "Lagi nggak pengin nulis? Tinggal tunjuk di sini", semuaBab: "Atau pilih bagiannya sendiri", selesai: "Ini yang baru kamu temukan", kosong: "Belum ada yang kamu tulis, dan itu nggak apa-apa.", pakai: "Pakai buat memilih jalan", cermin: "Tanya orang terdekat", lagi: "Teruskan ke pertanyaan lain", bekal: "Lihat bekalmu" };

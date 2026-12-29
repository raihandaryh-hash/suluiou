// Beranda dan Peta cahaya. Akar: kalimat Raihan di Mukadimah, «cukup menjadi cahaya di tempatmu sendiri, lalu menyalakan orang-orang di sekitarmu».
// 30 Nov 2026: pengguna Sulu ingin ia hubungkan supaya saling jadi inspirasi, «semakin kaya referensi … semakin indah».
export const TEKS_BERANDA = {
  langit: "Ini Indonesia. Satu titik, satu desa atau kelurahan.", rumah: "Salah satunya rumahmu.",
  cari: "Cari desaku", peta: "Lihat yang sudah menyala", bawah: "Kenapa ada Sulu?",
  labelPeta: "Peta Indonesia di malam hari, tersusun dari 82 ribu titik desa dan kelurahan",
};
export const TEKS_CAHAYA = {
  judul: "Peta cahaya",
  gelap: "Belum ada yang menyala.", gelapIsi: "Cahaya di sini hanya menyala kalau ada yang sungguh mengerjakan sesuatu. Kamu bisa jadi yang pertama.",
  hidup: (n: string, k: string) => `${n} perbuatan sudah menyala di ${k} daerah.`, hidupIsi: "Tiap cahaya berasal dari satu orang yang membantu orang lain, atau berani menghadapi hal yang berat.",
  sendiri: "Baru cahaya dari HP ini yang terlihat.",
  siap: "Yang kamu kerjakan hari ini layak menyala.", siapIsi: (k: string) => `Yang dikirim cuma ini: ada seseorang di ${k} yang ${"%"}. Tanpa namamu, dan tanpa ceritamu.`,
  tempat: "Cahayamu di daerah mana?", nyalakan: "Nyalakan cahayaku", nanti: "Nggak usah",
  sudah: (k: string) => `${k} sekarang lebih terang.`, sudahIsi: "Besok, satu lagi?",
  daftar: "Yang baru menyala", baris: (k: string, n: number, i: string) => `${k}: ${n > 1 ? `${n} orang` : "seseorang"} ${i}.`, aku: "Punyamu",
  mulai: "Bantu satu orang", kisah: "Lihat kisahku", tombol: "Nyalakan di Peta cahaya",
};

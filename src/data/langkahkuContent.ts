// Satu langkah berikutnya, dibaca dari yang sudah dikerjakan siswa. Akar: INTENT_KANON butir 9 («he looks at the state of someone»; «what they need is a direction»).
// Nadanya menagih janji sendiri tanpa menegur. Tidak ada hitungan absen. Larut malam, Sulu menyuruh tidur.
export type IdLangkah = "hadang" | "obor" | "janji" | "balasan" | "hari" | "jatuh" | "bukti" | "tamat" | "hal" | "mulai30" | "tangga" | "bantu" | "bekal" | "diri" | "kampung" | "murid" | "kelas" | "bengkel";
export interface TeksLangkah { sapa: string; kenapa: string; tombol: string; ke: string }
export const LANGKAHKU: Record<IdLangkah, TeksLangkah> = {
  hadang: { sapa: "Satu tantangan masih menunggumu.", kenapa: "Kamu sendiri yang memilihnya. Berhasil atau belum, dua-duanya masuk ceritamu.", tombol: "Ceritakan hasilnya", ke: "/kisah" },
  obor: { sapa: "Kamu mau membantu satu orang.", kenapa: "Satu bantuan yang jadi lebih berarti daripada sepuluh rencana.", tombol: "Sudah kukerjakan", ke: "/obor" },
  janji: { sapa: "Ada janji di kampungmu.", kenapa: "Bangunannya baru berdiri kalau ini sudah kamu kerjakan.", tombol: "Buka kampung", ke: "/seratus" },
  balasan: { sapa: "Orang yang membaca lembarmu masih ragu.", kenapa: "Itu tanda ia membacanya sungguh-sungguh. Jawab satu pertanyaannya dulu.", tombol: "Lihat jawabannya", ke: "/proposal-diri" },
  hari: { sapa: "Hari ini belum kamu tandai.", kenapa: "Kecil saja, asal jadi.", tombol: "Kerjakan, lalu tandai", ke: "/rencana-aksi" },
  jatuh: { sapa: "Kamu sempat berhenti, dan rencanamu masih di sini.", kenapa: "Semua orang pernah berhenti. Kerjakan dua menit pertamanya saja, atau ganti jadi yang lebih ringan.", tombol: "Mulai lagi", ke: "/rencana-aksi" },
  bukti: { sapa: "Sudah sering kamu kerjakan.", kenapa: "Kalau hasilnya sudah kelihatan, simpan buktinya, lalu naik satu anak tangga.", tombol: "Simpan buktinya", ke: "/tangga#kini" },
  tamat: { sapa: "Tiga puluh harimu selesai.", kenapa: "Sekarang waktunya melihat yang berubah, lalu memilih yang lebih tinggi.", tombol: "Lihat tanggaku", ke: "/tangga#kini" },
  hal: { sapa: "Waktu itu kamu mengambil ini:", kenapa: "Kerjakan dulu sebelum membaca yang lain.", tombol: "Jadikan rencana", ke: "/rencana-aksi" },
  mulai30: { sapa: "Tanggamu sudah ada, tinggal dinaiki.", kenapa: "Pilih jam dan tempatnya. Rencana yang punya jam lebih sering jadi.", tombol: "Pilih jamnya", ke: "/rencana-aksi" },
  tangga: { sapa: "Kamu sudah tahu sukamu dan siapa yang mengusikmu.", kenapa: "Sekarang bayangkan sejauh apa itu bisa membawamu.", tombol: "Hitung tanggaku", ke: "/tangga" },
  bantu: { sapa: "Kamu sudah mengenal dirimu sedikit.", kenapa: "Kelebihan baru kelihatan jelas waktu dipakai buat orang lain.", tombol: "Cari satu orang", ke: "/seratus" },
  bekal: { sapa: "Kamu sudah memilih yang mau dikuatkan.", kenapa: "Beri tanggal, supaya nggak tinggal niat.", tombol: "Jadikan tiga puluh hari", ke: "/rencana-aksi" },
  diri: { sapa: "Kamu sudah melihat orang-orang di sekitarmu.", kenapa: "Sekarang lihat ke dalam. Tiga pertanyaan saja.", tombol: "Kenali diriku", ke: "/kenali-dirimu" },
  kampung: { sapa: "Kampungmu masih menunggu.", kenapa: "Temui satu orang yang paling mengusikmu.", tombol: "Pulang ke kampung", ke: "/seratus" },
  bengkel: { sapa: "Mesinmu masih menyala.", kenapa: "Satu bagian kecil hari ini cukup supaya baranya nggak dingin.", tombol: "Buka bengkel", ke: "/bengkel" },
  murid: { sapa: "Ada murid yang menunggu kabar Anda.", kenapa: "Satu pertanyaan pendek dari Anda sering jadi alasan ia meneruskan.", tombol: "Tanyakan kabarnya", ke: "/guru-bk#sesudah" },
  kelas: { sapa: "Kelas Anda siap untuk pertemuan berikutnya.", kenapa: "Bahan dan layarnya sudah tersusun.", tombol: "Siapkan pertemuan", ke: "/kakak" },
};
export const TEKS_LANGKAHKU = {
  lama: "Lama nggak ketemu. Senang kamu datang lagi.", halo: "Kita lanjut dari sini", haloAnda: "Selamat datang kembali", malam: "Sudah larut. Tidur dulu ya, ini menunggu besok pagi.", lain: "Kalau yang ini belum pas:", berat: "Lagi berat?", beratKe: "Baca lagi ceritamu", awal: "Mulai dari awal",
  muridHal: (n: number, siapa: string) => (n === 1 ? siapa : `${siapa} dan ${n - 1} murid lain`), kelasHal: (ke: number, judul: string) => `Pertemuan ${ke}: ${judul}`, sudahKali: (n: number) => `Sudah ${n} kali.`,
};

// Gelombang 4 Peta Bekal: dari dibaca menjadi dijalani (29 Nov 2026).
// Dasar: Raihan 29 Nov 2026 22.19, «bagaimana mereka traverse through the skill map, how they digest it … failure
// points-nya, gimana cara itu bisa engaging buat mereka»; 22 Jun 2026, skill tumbuh lewat "nyemplung"; 3 Jun 2026,
// «jangan sampai ini jadi asesmen» dan «klik-klik … tak ada pengukuran apa-apa». Teks layar ditulis di sini supaya bisa
// disunting tanpa menyentuh JSX.

export const jejakContent = {
  tombolMulai: "Aku coba minggu ini",
  mencobaSejak: (tgl: string) => `Sedang kamu coba sejak ${tgl}.`,
  tombolSudah: "Sudah kucoba",
  tombolBatal: "Tidak jadi",
  sudah: "Sudah kamu coba.",
  ajakCatat: "Apa yang terjadi saat kamu mencobanya? Tulis satu kalimat di Catatanku di bawah. Catatan itu ikut masuk ke Surat Perjalananmu.",
  tombolUlang: "Coba lagi",
  srMencoba: "sedang kamu coba",
  srSudah: "sudah kamu coba",
  // Petaku
  judul: "Jejakmu",
  mencoba: "Sedang kamu coba",
  sudahDicoba: "Sudah kamu coba",
  kosong: "Belum ada yang kamu coba. Buka satu skill di peta, lalu ketuk “Aku coba minggu ini”.",
  catatan: "Jejak ini hanya tersimpan di perangkatmu. Tidak ada skor dan tidak ada peringkat.",
  // Sapaan saat kembali (≥7 hari sejak mulai mencoba)
  sapa: (nama: string) => `Minggu lalu kamu mencoba ${nama}. Bagaimana hasilnya?`,
  srStatusMencoba: "Tersimpan: sedang kamu coba.",
  srStatusSudah: "Tersimpan: sudah kamu coba. Kotak catatan terbuka.",
  srStatusBatal: "Jejak dihapus.",
  menunggu: "Menyiapkan…",
  // Bar mengambang
  adaLangkah: "ada langkah untuk minggu ini",
};

export const lompatKePeta = "Langsung ke peta";

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
export function tanggalPendek(ms: number): string {
  const d = new Date(ms);
  return `${d.getDate()} ${BULAN[d.getMonth()]}`;
}

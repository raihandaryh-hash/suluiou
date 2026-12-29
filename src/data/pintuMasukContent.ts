// Teks pintu masuk dan akun. Ganti teks di sini, bukan di JSX.

export type PeranPilihan = 'siswa' | 'mahasiswa' | 'orang_tua' | 'guru_bk' | 'guru' | 'umum';

interface TeksPintu {
  tamu: string; tamuMasuk: string;
  judulPeran: string;
  pengantarPeran: string;
  peran: Record<PeranPilihan, { label: string; ket: string }>;
  judulJenjang: string;
  jenjang: { kelas_10_11: string; kelas_12: string; baru_lulus: string };
  umur18: string;
  tanyaIou: string;
  iouYa: string;
  iouTidak: string;
  lanjut: string;
  // layar konfirmasi
  judulKonfirmasi: string;
  ringkasan: (peranLabel: string, dewasa: boolean) => string;
  akibat: string;
  yaBenar: string;
  ubahPilihan: string;
  // akun
  judulAkun: string;
  ubahPeran: string;
  peranTersimpan: string;
  // aktivasi kode peserta (B.3)
  judulAktivasi: string;
  pengantarAktivasi: string;
  labelKode: string;
  aktifkan: string;
  aktivasiBerhasil: (nama: string) => string;
  galatKode: Record<string, string>;
  // tamu dan mode perangkat (B.1, B.2, C.7)
  tamuPengantar: string;
  modePerangkat: string;
  hapusPerangkat: string;
  hapusPerangkatYakin: string;
  hapusPerangkatSelesai: string;
  daftarTungguAnak: string;
}

export const TEKS_PINTU: TeksPintu = {
  tamu: 'Langsung isi saja, nggak harus punya akun.', tamuMasuk: 'Masuk biar isianmu nggak hilang',
  judulPeran: 'Kamu datang sebagai siapa?',
  pengantarPeran: 'Pilih satu. Sulu menyesuaikan isinya dengan pilihanmu.',
  peran: {
    siswa: { label: 'Siswa SMA/SMK/MA', ket: 'Masih sekolah atau baru lulus' },
    mahasiswa: { label: 'Mahasiswa', ket: 'Sedang kuliah, di IOU atau di tempat lain' },
    orang_tua: { label: 'Orang tua atau wali', ket: 'Mendampingi anak memilih jalan' },
    guru_bk: { label: 'Guru BK', ket: 'Membimbing siswa soal studi dan karier' },
    guru: { label: 'Guru', ket: 'Mengajar dan ingin memakai Sulu di kelas' },
    umum: { label: 'Umum', ket: 'Ingin menjelajah untuk diri sendiri' },
  },
  judulJenjang: 'Sekarang kamu di mana?',
  jenjang: { kelas_10_11: 'Kelas 10 atau 11', kelas_12: 'Kelas 12', baru_lulus: 'Baru lulus' },
  umur18: 'Saya berumur 18 tahun atau lebih',
  tanyaIou: 'Kamu kuliah di IOU?',
  iouYa: 'Ya, di IOU',
  iouTidak: 'Di kampus lain',
  lanjut: 'Lanjut',
  judulKonfirmasi: 'Cek sekali lagi, ya',
  ringkasan: (p, d) => `Kamu memilih: ${p}, ${d ? '18 tahun atau lebih' : 'di bawah 18 tahun'}.`,
  akibat: 'Isianmu tersimpan di akunmu. Pilihan ini bisa kamu ubah kapan saja di bagian Akun.',
  yaBenar: 'Ya, sudah benar',
  ubahPilihan: 'Ubah pilihan',
  judulAkun: 'Akunmu',
  ubahPeran: 'Ubah peran atau umur',
  peranTersimpan: 'Pilihanmu sudah diganti.',
  judulAktivasi: 'Punya kode dari guru?',
  pengantarAktivasi: 'Masukkan kode peserta dari lembar yang dibagikan guru. Cukup sekali; sesudahnya kamu tinggal masuk dengan akun Google ini.',
  labelKode: 'Kode peserta (8 huruf dan angka)',
  aktifkan: 'Aktifkan',
  aktivasiBerhasil: (n) => `Kode aktif. Halo, ${n}! Hasilmu sekarang tersimpan di akun ini.`,
  galatKode: {
    kode_tidak_sah: 'Kodenya 8 huruf dan angka. Coba periksa lagi.',
    kode_tidak_dikenal: 'Kode ini tidak dikenal atau sudah tidak berlaku. Tanyakan ke gurumu.',
    kode_sudah_dipakai: 'Kode ini sudah dipakai akun lain. Minta guru atau admin mengurusnya.',
    akun_sudah_terikat_peserta_lain: 'Akun ini sudah terhubung ke kode lain.',
    terlalu_sering: 'Terlalu banyak percobaan. Tunggu 10 menit, ya.',
    lainnya: 'Belum berhasil. Coba lagi sebentar lagi.',
  },
  tamuPengantar: 'Cukup nama panggilan. Sulu tidak meminta nomor HP.',
  modePerangkat: 'Isianmu hanya tersimpan di perangkat ini. Masuk dengan kode atau akun Google supaya bisa dibuka dari perangkat lain.',
  hapusPerangkat: 'Hapus dari perangkat ini',
  hapusPerangkatYakin: 'Semua hasil Sulu di perangkat ini akan terhapus dan tidak bisa dikembalikan. Lanjut?',
  hapusPerangkatSelesai: 'Sudah terhapus dari perangkat ini.',
  daftarTungguAnak: 'Mau tahu kabar terbaru? Tanya langsung ke tim IOU. Kamu yang memulai obrolan, dan Sulu tidak menyimpan nomormu.',
};

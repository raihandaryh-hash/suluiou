// Tonggak PW · teks layar izin orang tua/wali (manifest Tonggak PW v0.3). Ganti teks di sini, bukan di JSX.
// Teks persetujuan yang dicatat sebagai bukti TIDAK ada di sini: ia tinggal di server
// (supabase/functions/_shared/izinWali.ts) dan dikirim ke laman wali, supaya yang tampil sama dengan yang tercatat.

export interface TeksWali {
  // sisi orang tua
  sapaan: (namaAnak: string) => string;
  labelNama: string;
  labelHubungan: string;
  hubungan: Record<'ayah' | 'ibu' | 'wali', string>;
  tombolSetuju: string;
  selesai: string;
  simpanKelola: string;
  tautanTidakBerlaku: Record<'tidak_ada' | 'kedaluwarsa' | 'sudah_dipakai', string>;
  galat: Record<string, string>;
  // kelola
  judulKelola: string;
  statusAktif: (tgl: string) => string;
  statusDitarik: (tgl: string) => string;
  tombolTarik: string;
  tarikYakin: string;
  ditarik: string;
}

const GALAT: Record<string, string> = {
  nama_tidak_sah: 'Tulis nama lengkap Anda.',
  hubungan_tidak_sah: 'Pilih hubungan Anda dengan anak.',
  belum_centang: 'Centang pernyataan izin dulu.',
  versi_berubah: 'Keterangan baru saja diperbarui. Muat ulang halaman ini.',
  sudah_ada_izin: 'Orang tuamu sudah memberi izin. Muat ulang halaman ini.',
  terlalu_sering: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.',
  bukan_akun_anak: 'Izin orang tua hanya diperlukan untuk akun di bawah 18 tahun.',
  lainnya: 'Ada gangguan. Coba lagi sebentar lagi.',
};

export const TEKS_WALI: TeksWali = {
  sapaan: (n) => (n ? `${n} meminta izin Anda.` : 'Anak Anda meminta izin Anda.'),
  labelNama: 'Nama lengkap Anda',
  labelHubungan: 'Anda adalah',
  hubungan: { ayah: 'Ayah', ibu: 'Ibu', wali: 'Wali' },
  tombolSetuju: 'Saya mengizinkan',
  selesai: 'Terima kasih. Izin sudah tercatat.',
  simpanKelola: 'Simpan tautan di bawah ini. Lewat tautan ini Anda bisa melihat atau menarik izin kapan saja.',
  tautanTidakBerlaku: {
    tidak_ada: 'Tautan ini tidak dikenal. Minta anak Anda mengirim tautan baru.',
    kedaluwarsa: 'Tautan ini sudah lewat 14 hari. Minta anak Anda mengirim tautan baru.',
    sudah_dipakai: 'Tautan ini sudah dipakai. Bila Anda sudah mengizinkan, tidak perlu melakukan apa pun lagi.',
  },
  galat: GALAT,
  judulKelola: 'Izin penyimpanan dan pengolahan AI di Sulu',
  statusAktif: (t) => `Izin aktif sejak ${t}.`,
  statusDitarik: (t) => `Izin sudah ditarik pada ${t}.`,
  tombolTarik: 'Tarik izin',
  tarikYakin: 'Sesudah ditarik, isian anak Anda tidak lagi disimpan di server. Lanjut?',
  ditarik: 'Izin sudah ditarik.',
};

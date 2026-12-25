// Satu pintu (KEPUTUSAN Raihan 25 Des 2026 18.14: "Kode pribadi dari tim MSP langsung menjadi akun siswa, tanpa Google.
// Izin, simpan, dan jatah AI ikut dari situ."). Alat murni untuk akun yang dibuat dari kode pribadi.
// Akunnya akun Supabase biasa, jadi boleh_simpan, policy, jatah AI per akun, dan Kenali Diri berjalan tanpa jalur kedua.

/** Penanda di app_metadata. Hanya akun bertanda ini yang bisa dibuka dengan kode; akun Google tidak pernah. */
export const MASUK_LEWAT_KODE = "kode";

/** Surel buatan sebagai pengenal akun. Domain .invalid tidak pernah bisa menerima surat (RFC 2606). */
export const surelAkunKode = (pesertaId: string) => `kode-${pesertaId.toLowerCase()}@siswa.sulu.invalid`;

export const metaAkunKode = (lama: Record<string, unknown> = {}) => ({
  ...lama, peran: "siswa", dewasa: false, umur_terkunci: true, umur_sumber: "aktivasi_peserta", masuk_lewat: MASUK_LEWAT_KODE,
});

export function akunDariKode(pengguna: { app_metadata?: Record<string, unknown> } | null | undefined): boolean {
  return pengguna?.app_metadata?.masuk_lewat === MASUK_LEWAT_KODE;
}

/** Bentuk kode pribadi: 8 huruf dan angka. Kode kelas 4 atau 6 karakter, jadi keduanya tidak pernah tertukar. */
export const KODE_PRIBADI = /^[A-Z2-9]{8}$/;

/**
 * Sandi acak yang tidak diketahui siapa pun. Mengganti sandi membuat Supabase Auth mengakhiri semua sesi akun itu
 * (supabase/auth internal/models/user.go UpdatePassword), dipakai saat kode diganti atau dicabut.
 */
export const sandiAcak = (acak: (n: number) => string) => `${acak(40)}aZ7!`;

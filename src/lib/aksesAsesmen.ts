// Akses asesmen (Spine A), diputus per pengguna di sisi klien.
// KEPUTUSAN Raihan: dibuka bertahap. Mahasiswa dan dewasa dulu (3 Jul: "asesmen justru mereka butuhkan"; 6 Jul), lalu siswa
// (18 Nov: "Kasih kapabilitas full"; pencabutan kunci permanen 27 Des 2026). Risiko foreclosure (3 Jul) dijaga lewat urutan:
// orang menjelajah masalah dan bekalnya dulu, asesmen menyusul (lib/authRouter.ts), dan hasilnya bahasa kemungkinan.
// "Setelah Spine A aktif, SEMUA harus lewat login, tak ada guest" (6 Jul);
// "Spine A ya tetap ada tidak dihapus" (25 Jul); build sampai final lalu ditinjau SME (3 Nov).
// Aturan:
//  1. ASESMEN_TERBUKA = tahap 2, semua akun yang masuk termasuk siswa. Mati sampai Raihan menyalakannya.
//  2. Tamu tidak pernah masuk asesmen. Akun wajib (Google atau kode pribadi dari tim).
//  3. Admin selalu bisa masuk, supaya Raihan dan peninjau SME bisa menjalankan asesmen utuh sebelum dibuka.
//  4. ASESMEN_DEWASA_TERBUKA = tahap 1 (Raihan saja), membuka asesmen untuk akun berstatus dewasa (umur 18+ tercatat server).
//     Selama tahap 1, akun di bawah 18 menunggu tahap 2, juga akun yang mengubah umurnya sendiri dari di bawah 18.
import { ASESMEN_TERBUKA, ASESMEN_DEWASA_TERBUKA } from '@/data/flags';
import { getStudentSession } from '@/lib/classSession';

const KUNCI_ADMIN = 'sulu.admin.';

/** Dicatat useAuth sesudah pemeriksaan admin selesai, supaya gerbang sinkron bisa membacanya. */
export function catatAdmin(userId: string, admin: boolean) {
  try { sessionStorage.setItem(KUNCI_ADMIN + userId, admin ? '1' : '0'); } catch { /* abaikan */ }
}

function sesiAuth(): { id?: string; app_metadata?: Record<string, unknown> } | null {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) ?? '';
      if (k.startsWith('sb-') && k.endsWith('-auth-token')) {
        const v = JSON.parse(localStorage.getItem(k) ?? 'null');
        return v?.user ?? null;
      }
    }
  } catch { /* abaikan */ }
  return null;
}

function adminTercatat(uid: string): boolean {
  try { return sessionStorage.getItem(KUNCI_ADMIN + uid) === '1'; } catch { return false; }
}

/** Hapus semua tanda admin (dipanggil saat keluar). */
export function hapusTandaAdmin() {
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const k = sessionStorage.key(i) ?? '';
      if (k.startsWith(KUNCI_ADMIN)) sessionStorage.removeItem(k);
    }
  } catch { /* abaikan */ }
}

export function asesmenTerbuka(): boolean {
  const s = getStudentSession();
  // Sesi tamu tidak pernah masuk, walau tab yang sama masih memegang token admin.
  if (s?.kind === 'guest') return false;
  const u = sesiAuth();
  // Admin cukup punya sesi akun (Google atau email admin), tanpa sesi siswa.
  if (u?.id && adminTercatat(u.id)) return true;
  if (s?.kind !== 'google') return false;
  if (!u?.id || u.id !== s.userId) return false;
  if (ASESMEN_TERBUKA) return true;
  return ASESMEN_DEWASA_TERBUKA && u.app_metadata?.dewasa === true && u.app_metadata?.asesmen_perlu_cek !== true;
}

/** Versi yang menunggu pemeriksaan admin selesai (untuk perutean sesudah login, sebelum useAuth sempat jalan). */
export async function asesmenTerbukaAsync(cekAdmin: (uid: string) => Promise<{ admin: boolean }>): Promise<boolean> {
  if (asesmenTerbuka()) return true;
  const u = sesiAuth();
  if (!u?.id) return false;
  try { await cekAdmin(u.id); } catch { /* catatAdmin sudah dipanggil */ }
  return asesmenTerbuka();
}

/** Akun dewasa (umur 18+ tercatat server); dipakai untuk memilih varian teks asesmen. */
export function akunDewasa(): boolean {
  return sesiAuth()?.app_metadata?.dewasa === true;
}

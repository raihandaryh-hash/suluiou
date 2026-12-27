// Akses asesmen (Spine A). Satu aturan untuk semua umur dan semua peran.
// KEPUTUSAN Raihan 27 Des 2026 22.12, atas usul mencabut kunci asesmen SMA: «Ya, silakan kirim penggantian»; 18 Nov: «Kasih kapabilitas full»; 25 Nov: «Kemampuan penuh semuanya». Menggantikan kunci siswa 1 Jun sampai 6 Jul.
// Aturan:
//  1. ASESMEN_TERBUKA dinyalakan Raihan. Menyala = terbuka untuk semua akun yang masuk, siswa maupun dewasa.
//  2. Asesmen selalu lewat akun: Google atau kode pribadi dari tim («SEMUA harus lewat login, tak ada guest», 6 Jul).
//  3. Admin selalu bisa masuk, supaya Raihan dan peninjau SME bisa menjalankan asesmen utuh sebelum dibuka.
import { ASESMEN_TERBUKA } from '@/data/flags';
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
  return ASESMEN_TERBUKA;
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

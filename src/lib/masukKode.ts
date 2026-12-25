// Satu pintu: kode pribadi dari tim ditukar dengan akun siswa, tanpa Google (KEPUTUSAN Raihan 25 Des 2026 18.14).
// Server memeriksa kode dan memberi token sekali pakai; Supabase Auth menukarnya dengan sesi biasa, jadi izin menyimpan,
// jatah AI, dan semua halaman berjalan sama seperti akun lain.
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { lupakanCacheIzin } from '@/lib/perangkat';
import type { StudentSession } from '@/lib/classSession';

export const rapikanKode = (k: string) => k.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
export const jenisKode = (k: string): 'pribadi' | 'kelas' | 'belum' =>
  k.length === 8 ? 'pribadi' : k.length === 4 || k.length === 6 ? 'kelas' : 'belum';

/** Akun yang dibuka dengan kode; surelnya buatan, jadi tidak pernah ditampilkan atau dikirimi apa pun. */
export const akunDariKode = (u: Pick<User, 'app_metadata'> | null | undefined) => u?.app_metadata?.masuk_lewat === 'kode';

export function sesiDariAkun(u: User, kelas?: { classId: string | null; className: string | null }): StudentSession {
  const meta = u.user_metadata ?? {};
  return {
    kind: 'google',
    userId: u.id,
    email: akunDariKode(u) ? '' : u.email ?? '',
    displayName: (meta.full_name as string | undefined) ?? (meta.name as string | undefined) ?? null,
    classId: kelas?.classId ?? null,
    className: kelas?.className ?? null,
    ...(akunDariKode(u) ? { lewatKode: true } : {}),
  };
}

const tunggu = (ms: number) => new Promise((r) => setTimeout(r, ms));
// Satu kelas di satu jaringan bisa melewati batas penukaran token Supabase (30 sekali waktu, lalu 6 per menit).
// Token tidak hangus saat ditolak karena antre, jadi cukup dicoba lagi.
const JEDA_ANTRE = [3000, 7000, 12000, 20000, 30000];

export async function masukDenganKode(kode: string, saatAntre?: () => void): Promise<{ user: User | null; galat: string | null }> {
  const { data, error } = await supabase.functions.invoke('aktifkan-peserta', { body: { aksi: 'masuk', kode } });
  if (error) {
    let galat = 'lainnya';
    try { const j = await (error as { context?: Response }).context?.json(); if (j?.galat) galat = String(j.galat); } catch { /* */ }
    return { user: null, galat };
  }
  const token_hash = (data as { token_hash?: string } | null)?.token_hash;
  if (!token_hash) return { user: null, galat: 'lainnya' };
  for (let i = 0; ; i++) {
    const h = await supabase.auth.verifyOtp({ token_hash, type: 'email' });
    if (h.data.user && h.data.session) { lupakanCacheIzin(); return { user: h.data.user, galat: null }; }
    if (h.error?.status !== 429 || i >= JEDA_ANTRE.length) return { user: null, galat: 'lainnya' };
    saatAntre?.();
    await tunggu(JEDA_ANTRE[i] + Math.random() * 3000);
  }
}

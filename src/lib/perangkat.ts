// Tonggak 2a · mode perangkat (manifest v0.6 B.2, C.3, C.7).
// Pengguna yang belum berizin menyimpan semua datanya hanya di perangkat ini. Server menolak tulisannya
// (policy restriktif boleh_simpan), jadi klien memutuskan lebih dulu supaya tidak ada galat yang terlihat.
import { supabase } from '@/integrations/supabase/client';

const AWALAN = 'sulu.perangkat.v1.';
export const KEDALUWARSA_MS = 30 * 24 * 60 * 60 * 1000; // 30 hari sejak terakhir dibuka (C.7)
const CEK_ULANG_MS = 5 * 60 * 1000;

interface Simpanan<T> { data: T; disentuh: number }

let cache: { uid: string | null; boleh: boolean; pada: number } | null = null;

/** Apakah akun pemanggil boleh menyimpan di server. Tamu dan kegagalan → false (gagal tertutup). */
let sedangCek: Promise<boolean> | null = null;

export async function bolehSimpan(paksa = false): Promise<boolean> {
  // Panggilan serentak (mis. tiga bacaFase sekaligus) berbagi satu pemeriksaan.
  if (!paksa && sedangCek) return sedangCek;
  const p: Promise<boolean> = bolehSimpanSekali(paksa).finally(() => {
    if (sedangCek === p) sedangCek = null;
  });
  sedangCek = p;
  return p;
}

async function bolehSimpanSekali(paksa: boolean): Promise<boolean> {
  // uid dari sesi lokal (tanpa permintaan ke server); keputusan izin tetap dari RPC boleh_simpan dan policy server.
  const { data: s } = await supabase.auth.getSession();
  const uid = s.session?.user?.id ?? null;
  if (!uid) return false;
  if (!paksa && cache && cache.uid === uid && Date.now() - cache.pada < CEK_ULANG_MS) return cache.boleh;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any).rpc('boleh_simpan', { p_uid: uid });
  const boleh = !error && data === true;
  cache = { uid, boleh, pada: Date.now() };
  return boleh;
}

export function lupakanCacheIzin() { cache = null; cachePenuh = null; }

// Tonggak PW: izin wali hanya membuka penyimpanan isian. Fitur yang lebih dari itu (permintaan Jembatan yang
// berujung kontak, salin prompt ke AI luar) tetap memakai izin penuh: dewasa, admin, atau peserta kelas berizin.
let cachePenuh: { uid: string; boleh: boolean; pada: number } | null = null;
export async function bolehPenuh(): Promise<boolean> {
  const { data: s } = await supabase.auth.getSession();
  const uid = s.session?.user?.id ?? null;
  if (!uid) return false;
  if (cachePenuh && cachePenuh.uid === uid && Date.now() - cachePenuh.pada < CEK_ULANG_MS) return cachePenuh.boleh;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any).rpc('boleh_simpan_penuh', { p_uid: uid });
  const boleh = !error && data === true;
  cachePenuh = { uid, boleh, pada: Date.now() };
  return boleh;
}

function kunci(nama: string, pemilik: string) { return `${AWALAN}${nama}.${pemilik}`; }

export function bacaPerangkat<T>(nama: string, pemilik: string): T | null {
  try {
    const mentah = localStorage.getItem(kunci(nama, pemilik));
    if (!mentah) return null;
    const s = JSON.parse(mentah) as Simpanan<T>;
    if (Date.now() - s.disentuh > KEDALUWARSA_MS) { localStorage.removeItem(kunci(nama, pemilik)); return null; }
    // menyentuh memperpanjang masa simpan
    localStorage.setItem(kunci(nama, pemilik), JSON.stringify({ data: s.data, disentuh: Date.now() }));
    return s.data;
  } catch { return null; }
}

/** Baca tanpa memperpanjang masa simpan (untuk pendengar peristiwa storage; menulis di sana memantul antar-tab). */
export function intipPerangkat<T>(nama: string, pemilik: string): T | null {
  try {
    const mentah = localStorage.getItem(kunci(nama, pemilik));
    if (!mentah) return null;
    const s = JSON.parse(mentah) as Simpanan<T>;
    return Date.now() - s.disentuh > KEDALUWARSA_MS ? null : s.data;
  } catch { return null; }
}

/** Kunci penuh untuk mencocokkan peristiwa storage. */
export function kunciPerangkat(nama: string, pemilik: string) { return kunci(nama, pemilik); }

export function tulisPerangkat<T>(nama: string, pemilik: string, data: T) {
  try { localStorage.setItem(kunci(nama, pemilik), JSON.stringify({ data, disentuh: Date.now() } satisfies Simpanan<T>)); } catch { /* penuh */ }
}

// Kunci Sulu lain yang memuat data pengguna di perangkat (pemeriksa kode 2a, S1).
const KUNCI_SULU_LAIN = ['sulu.studentSession.v1', 'sulu.assessmentComplete.v1', 'jalan_bakti_v1', 'sulu_phase2a', 'sulu_phase2b',
  'sulu_phase4_sintesis', 'sulu_phase5_action_plan', 'sulu_notes_v1', 'sulu_scratchpad_v1', 'kd_session_id', 'sulu.pendingClaim.v1',
  'sulu_insight_persona', 'sulu.analytics.hari.v1'];

/** Tombol "Hapus dari perangkat ini" (C.7): semua data Sulu mode perangkat ikut terhapus. */
export function hapusSemuaDariPerangkat() {
  try {
    const hapus: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith(AWALAN) || k.startsWith('sulu.progressBackup.') || KUNCI_SULU_LAIN.includes(k))) hapus.push(k);
    }
    hapus.forEach((k) => localStorage.removeItem(k));
    sessionStorage.removeItem('sulu.studentSession.v1');
  } catch { /* abaikan */ }
}

/** Buang kedaluwarsa saat aplikasi dimuat. */
export function sapuKedaluwarsa() {
  try {
    const kunciList: string[] = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith(AWALAN)) kunciList.push(k); }
    for (const k of kunciList) {
      try { const s = JSON.parse(localStorage.getItem(k) || 'null'); if (!s || Date.now() - s.disentuh > KEDALUWARSA_MS) localStorage.removeItem(k); }
      catch { localStorage.removeItem(k); }
    }
  } catch { /* abaikan */ }
}

/**
 * Bersihkan nomor HP lama dari penyimpanan perangkat (B.1): sesi tamu lama memuat `phone` dan pengenal
 * `guest_<HP>_<KODE>`; cadangan progres memakai nama kunci yang sama. Semua dibuang, tidak dipindah.
 */
export function bersihkanHpLama() {
  const POLA_HP = /guest_\d{6,}/;
  for (const simpan of [localStorage, sessionStorage]) {
    try {
      const buang: string[] = [];
      for (let i = 0; i < simpan.length; i++) {
        const k = simpan.key(i);
        if (!k) continue;
        if (POLA_HP.test(k)) { buang.push(k); continue; }
        if (k === 'sulu.studentSession.v1') {
          const v = simpan.getItem(k) || '';
          if (/"phone"/.test(v) || POLA_HP.test(v)) buang.push(k);
        }
      }
      buang.forEach((k) => simpan.removeItem(k));
    } catch { /* abaikan */ }
  }
}

// ===== Tabel fase (Kenali Diri, Jalan Bakti, Sintesis, Rencana Aksi) =====
export type TabelFase = 'phase_2a_inventory' | 'phase_2b_skills' | 'phase_3_jalan_bakti' | 'phase_4_sintesis' | 'phase_5_action_plan';
export const TABEL_FASE: TabelFase[] = ['phase_2a_inventory', 'phase_2b_skills', 'phase_3_jalan_bakti', 'phase_4_sintesis', 'phase_5_action_plan'];

// Draf: tulisan yang belum sampai ke tempat simpannya (jeda simpan, sinyal putus, halaman tertutup). Selama ada, semua
// halaman membaca draf, dan draf dibuang begitu simpanan yang lebih baru berhasil.
export function tulisDraf(tabel: TabelFase, userId: string, data: unknown) { tulisPerangkat(`draf_${tabel}`, userId, data); }
export function bacaDraf(tabel: TabelFase, userId: string): unknown | null { return intipPerangkat<unknown>(`draf_${tabel}`, userId); }
function buangDraf(tabel: TabelFase, userId: string, sampai: number) {
  const k = kunci(`draf_${tabel}`, userId);
  try {
    const s = JSON.parse(localStorage.getItem(k) ?? 'null') as Simpanan<unknown> | null;
    if (s && s.disentuh <= sampai) localStorage.removeItem(k);
  } catch { /* abaikan */ }
}

/** Baca data fase: server bila berizin, perangkat bila tidak. Bentuk keluaran sama dengan `.select('data').maybeSingle()`. */
export async function bacaFase(tabel: TabelFase, userId: string): Promise<{ data: { data: unknown } | null; error?: { message: string } | null }> {
  const draf = bacaDraf(tabel, userId);
  if (draf !== null) return { data: { data: draf }, error: null };
  if (await bolehSimpan()) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any).from(tabel).select('data').eq('user_id', userId).maybeSingle();
    // Galat diteruskan: halaman yang menyimpan sendiri tidak boleh menganggap "gagal dibaca" sebagai "belum ada isian".
    return { data: data ?? null, error: error ?? null };
  }
  const d = bacaPerangkat<unknown>(tabel, userId);
  return { data: d === null ? null : { data: d } };
}

export async function simpanFase(tabel: TabelFase, userId: string, data: unknown): Promise<{ error: { message: string } | null }> {
  const mulai = Date.now();
  if (await bolehSimpan()) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from(tabel).upsert({ user_id: userId, data, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    if (error) return { error };
  } else {
    tulisPerangkat(tabel, userId, data);
  }
  buangDraf(tabel, userId, mulai);
  return { error: null };
}

/** Sesudah aktivasi kode peserta (B.3): unggah data fase perangkat ke akun, lalu hapus dari perangkat. */
export async function unggahPerangkatKeAkun(userId: string): Promise<number> {
  lupakanCacheIzin();
  if (!(await bolehSimpan(true))) return 0;
  let n = 0;
  for (const t of TABEL_FASE) {
    const d = bacaPerangkat<unknown>(t, userId);
    if (d === null) continue;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from(t).upsert({ user_id: userId, data: d, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    if (!error) { try { localStorage.removeItem(kunci(t, userId)); } catch { /* */ } n++; }
  }
  // Tonggak PW: sesudah data berpindah ke akun, penanda pemindahan lama dibuang supaya bila izin wali kelak
  // ditarik, pindahkanDataServerKePerangkat berjalan lagi (data kembali ke perangkat, lalu dihapus dari server).
  try { localStorage.removeItem(`${AWALAN}pindah_selesai.${userId}`); } catch { /* */ }
  return n;
}

/** Tamu yang lalu masuk Google: data perangkat pindah dari pengenal tamu ke akun (tetap di perangkat). */
export function pindahPemilikPerangkat(dari: string, ke: string) {
  try {
    const pindah: [string, string][] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      if (k.startsWith(AWALAN) && k.endsWith('.' + dari)) pindah.push([k, k.slice(0, -dari.length) + ke]);
      if (k === `sulu.progressBackup.guest_${dari}`) pindah.push([k, `sulu.progressBackup.user_${ke}`]);
    }
    for (const [a, b] of pindah) { const v = localStorage.getItem(a); if (v !== null) localStorage.setItem(b, v); localStorage.removeItem(a); }
  } catch { /* abaikan */ }
}

/**
 * Data lama akun anak tanpa izin (manifest Putusan 2), juga sesudah izin wali ditarik (Tonggak PW): salin data fase
 * dari server ke perangkat, lalu minta server menghapusnya. Server hanya menghapus bila umur akun terkunci di bawah 18
 * dan akun itu tidak berizin. Salinan perangkat yang sudah ada tidak ditimpa: isian yang ditulis di perangkat sesudah
 * izin ditarik lebih baru daripada salinan server.
 * Hasil: true bila ada data yang baru disalin ke perangkat dan server sudah menghapusnya.
 */
export async function pindahkanDataServerKePerangkat(userId: string): Promise<boolean> {
  try {
    const { data: u } = await supabase.auth.getUser();
    const meta = (u.user?.app_metadata ?? {}) as Record<string, unknown>;
    if (meta.umur_terkunci !== true || meta.dewasa === true) return false;
    if (await bolehSimpan(true)) return false;
    const KUNCI_SELESAI = `${AWALAN}pindah_selesai.${userId}`;
    if (localStorage.getItem(KUNCI_SELESAI)) return false;
    let ada = false;
    for (const t of TABEL_FASE) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase as any).from(t).select('data').eq('user_id', userId).maybeSingle();
      if (data?.data && bacaPerangkat<unknown>(t, userId) === null) { tulisPerangkat(t, userId, data.data); ada = true; }
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).rpc('sulu_hapus_data_sendiri');
    if (error) return false;
    localStorage.setItem(KUNCI_SELESAI, String(Date.now()));
    return ada;
  } catch { return false; /* coba lagi pada pemuatan berikutnya */ }
}

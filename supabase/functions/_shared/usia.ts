// Tonggak 1 · penentu usia di server (KEPUTUSAN Raihan 11 Nov 2026 10.21, butir 1: mode (c) untuk di bawah 18).
// Tonggak 2a (manifest v0.6 A.5): status dewasa hanya dari app_metadata.dewasa, yang ditulis service role lewat
// atur-peran, aktivasi kode peserta, atau backfill 0007. user_metadata (bisa diubah pengguna) tidak lagi dibaca.
// Selain dewasa === true (tamu, token anon, akun tanpa status, gagal membaca) → bawah18 (gagal tertutup).

// G2-13 (23 Nov 2026): "anon" = tidak ada akun sah di permintaan. Fungsi AI menolaknya (gerbang.ts).
export type StatusUsia = "dewasa" | "bawah18" | "anon";

export function putuskanUsia(pengguna: unknown): StatusUsia {
  const p = pengguna as { app_metadata?: { dewasa?: unknown }; is_anonymous?: unknown } | null;
  // G3-016: sesi Anonymous Sign-In Supabase ditolak sebagai "anon" (tidak boleh lolos gerbangAI).
  if (p?.is_anonymous === true) return "anon";
  return p?.app_metadata?.dewasa === true ? "dewasa" : "bawah18";
}

export type IdentitasPermintaan = {
  usia: StatusUsia;
  userId: string | null;
  /** Peran yang dipilih pengguna di pintu masuk (app_metadata.peran, ditulis server); null bila tidak ada. */
  peran?: string | null;
};

const PERAN_SAH = ["siswa", "mahasiswa", "orang_tua", "guru_bk", "guru", "umum"];

/** Sebutan pembaca untuk perintah AI, menurut peran akun (KEPUTUSAN 8 Nov 21.45: Sulu untuk siapa pun). */
export function sebutanPembaca(peran: string | null | undefined): string {
  switch (peran) {
    case "siswa": return "siswa SMA/MA/SMK";
    case "mahasiswa": return "mahasiswa";
    case "orang_tua": return "orang tua yang sedang menimbang arah hidupnya sendiri";
    case "guru_bk": return "guru BK yang sedang mengenali dirinya sendiri";
    case "guru": return "guru yang sedang menimbang arah kariernya";
    case "umum": return "orang dewasa yang sedang menimbang arah";
    default: return "orang yang sedang menimbang arah hidupnya";
  }
}

/**
 * Baca status usia dan user.id pemanggil dari token permintaan.
 * Tanpa token, token anon/publishable, akun is_anonymous, token tidak sah, galat, atau lewat batas waktu -> { usia: "anon", userId: null }.
 */
export async function identitasPermintaan(
  req: Request,
  env: { supabaseUrl?: string; anonKey?: string },
  fetchFn: typeof fetch = fetch,
  timeoutMs = 2500,
): Promise<IdentitasPermintaan> {
  const auth = req.headers.get("authorization");
  if (!auth || !env.supabaseUrl || !env.anonKey) return { usia: "anon", userId: null };
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), timeoutMs);
  try {
    const r = await fetchFn(`${env.supabaseUrl}/auth/v1/user`, { headers: { authorization: auth, apikey: env.anonKey }, signal: c.signal });
    if (!r.ok) return { usia: "anon", userId: null };
    const u = await r.json();
    const usia = putuskanUsia(u);
    if (usia === "anon") return { usia: "anon", userId: null };
    const rawId = (u as { id?: unknown } | null)?.id;
    const userId = typeof rawId === "string" && rawId.trim() ? rawId.trim() : null;
    const rawPeran = (u as { app_metadata?: { peran?: unknown } } | null)?.app_metadata?.peran;
    const peran = typeof rawPeran === "string" && PERAN_SAH.includes(rawPeran) ? rawPeran : null;
    return { usia, userId, peran };
  } catch {
    return { usia: "anon", userId: null }; // termasuk lewat batas waktu
  } finally {
    clearTimeout(t);
  }
}

/**
 * Baca akun pemanggil dari token permintaan.
 * Tanpa token, token anon/publishable, akun is_anonymous, token tidak sah, galat, atau lewat batas waktu -> "anon" (ditolak, gagal tertutup).
 * Akun sah tanpa status dewasa -> "bawah18".
 */
export async function statusUsiaPermintaan(
  req: Request,
  env: { supabaseUrl?: string; anonKey?: string },
  fetchFn: typeof fetch = fetch,
  timeoutMs = 2500,
): Promise<StatusUsia> {
  const { usia } = await identitasPermintaan(req, env, fetchFn, timeoutMs);
  return usia;
}

/**
 * Mode (c) untuk di bawah 18. KEPUTUSAN Raihan 30 Nov 2026 (butir 2, menggantikan 18 Nov 15.47 dan 25 Nov 04.32 untuk
 * pengguna di bawah 18 tanpa izin wali): sebelum orang tua/wali memberi izin AI (izin wali teks pw-2 ke atas, migrasi 0012),
 * teks bebas tidak dikirim ke model utama; pilihan terstruktur tetap. Sesudah izin, kemampuan penuh dengan samaran.
 * Dasar: UU 27/2022 Pasal 25 ayat (2). Lapis distress (regex dan pengklasifikasi) tetap berjalan seperti rancangan Tonggak 1.
 * SULU_AI_ANAK_PENUH = "1"/"true"/"ya" adalah jalan balik darurat ke kemampuan penuh tanpa izin (keputusan Raihan saja).
 */
export function aiAnakPenuhDarurat(get: (k: string) => string | undefined): boolean {
  return ["1", "true", "ya"].includes((get("SULU_AI_ANAK_PENUH") || "").trim().toLowerCase());
}

/** Apakah akun di bawah 18 punya izin AI aktif dari wali. Galat, batas waktu, atau tanpa konfigurasi -> false (gagal tertutup). */
export async function izinAIAnakAktif(
  userId: string | null,
  env: { supabaseUrl?: string; serviceKey?: string },
  fetchFn: typeof fetch = fetch,
  timeoutMs = 2500,
): Promise<boolean> {
  if (!userId || !env.supabaseUrl || !env.serviceKey) return false;
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), timeoutMs);
  try {
    const r = await fetchFn(`${env.supabaseUrl}/rest/v1/rpc/sulu_izin_ai_aktif`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: env.serviceKey, authorization: `Bearer ${env.serviceKey}` },
      body: JSON.stringify({ p_uid: userId }),
      signal: c.signal,
    });
    if (!r.ok) return false;
    return (await r.json()) === true;
  } catch {
    return false;
  } finally {
    clearTimeout(t);
  }
}

/** Teks statis obrolan terkunci untuk di bawah 18 tanpa izin AI dari wali (dipakai lagi sejak KEPUTUSAN 30 Nov 2026). */
export const TEKS_OBROLAN_TERKUNCI =
  "Obrolan bebas dengan Sulu akan terbuka setelah orang tua atau wali kamu memberi izin. Sementara itu, semua tahap perjalananmu di Sulu tetap bisa kamu jalani. Kalau kamu sudah berusia 18 tahun, pastikan pilihan umurmu sudah terisi saat masuk. Kalau ada yang sedang berat dan ingin kamu ceritakan, bicarakan dengan guru BK atau orang dewasa yang kamu percaya.";

/** Baris konteks pembaca untuk systemInstruction semua fungsi AI. Sulu untuk beragam pengguna (KEPUTUSAN 8 Nov 21.45);
 *  dijaga uji _uji/pembaca_semua_fungsi_test.ts agar fungsi AI baru tidak lupa. */
export function barisPembaca(peran: string | null | undefined): string {
  return `\nPEMBACA: ${sebutanPembaca(peran)}. Sulu dipakai beragam pengguna (siswa, mahasiswa, orang tua, guru BK, guru, umum); sesuaikan contoh, jalur, dan sapaan dengan pembaca ini.\n`;
}

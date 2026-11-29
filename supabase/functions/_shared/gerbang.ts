// G2-13 (tinjauan Gemini 23 Nov 2026): gerbang semua fungsi AI.
// Dipanggil SESUDAH siapkanAI dan SEBELUM pengklasifikasi (cabangKlasifikasi) serta panggilan model,
// jadi pemanggil tanpa akun tidak pernah memicu satu pun panggilan ke penyedia AI.
// 1) Tanpa akun sah ("anon": tanpa token, token anon/publishable, token tidak sah, gagal membaca) -> 401.
// 2) Batas laju per IP lewat sulu_laju_ok_ip (migrasi drizzle 0007). Gagal membaca -> 429 (gagal tertutup).
import { ipDari, klienLayanan, lajuOk } from "./pintu.ts";
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

/** Batas per IP per jendela 10 menit (per /24 = dua kali lipat; IP mitra sekolah memakai pengali). */
export const BATAS_LAJU_AI = 120;
/** G3-016: batas per akun (user.id) per jendela 10 menit, tidak dikalikan pengali IP mitra. */
export const BATAS_LAJU_AI_AKUN = 60;
/**
 * Hemat AI (29 Nov 2026): kuota harian per akun (hari WIB), di atas batas 10 menit. Bawaan 60 permintaan AI per hari,
 * cukup untuk satu alur asesmen lengkap ditambah percakapan panjang. SULU_KUOTA_AI_HARIAN mengganti angkanya;
 * "0" mematikan kuota harian. Gagal membaca kuota = lolos dengan catatan log, karena batas 10 menit (gagal tertutup)
 * tetap menjaga, dan migrasi 0011 mungkin belum dijalankan saat fungsi sudah di-deploy.
 */
export const KUOTA_HARIAN_AI_AKUN = 60;

export function kuotaHarianDari(get: (k: string) => string | undefined = (k) => Deno.env.get(k)): number {
  const n = Number((get("SULU_KUOTA_AI_HARIAN") || "").trim());
  return Number.isFinite(n) && n >= 0 && (get("SULU_KUOTA_AI_HARIAN") || "").trim() !== "" ? Math.floor(n) : KUOTA_HARIAN_AI_AKUN;
}

export async function gerbangAI(
  req: Request,
  fn: string,
  corsHeaders: Record<string, string>,
  siap: { anon: boolean; userId?: string | null },
  laju: (req: Request, aksi: string, userId?: string | null) => Promise<boolean | "kuota"> = lajuBawaan,
): Promise<Response | null> {
  if (siap.anon) {
    console.log(JSON.stringify({ evt: "ai_tolak_anon", fn, t: new Date().toISOString() }));
    return new Response(JSON.stringify({ error: "Masuk dulu untuk memakai fitur ini." }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const hasilLaju = await laju(req, `ai:${fn}`, siap.userId);
  if (hasilLaju === "kuota") {
    // Hemat AI: jatah harian habis. Pesan berbeda supaya pengguna tidak mencoba ulang percuma.
    return new Response(JSON.stringify({ error: "Jatah AI kamu untuk hari ini sudah habis. Lanjut besok, ya.", kode: "kuota_harian" }), {
      status: 429,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  if (!hasilLaju) {
    console.log(JSON.stringify({ evt: "ai_tolak_laju", fn, t: new Date().toISOString() }));
    return new Response(JSON.stringify({ error: "Terlalu banyak permintaan, coba lagi nanti." }), {
      status: 429,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  return null;
}

async function lajuBawaan(req: Request, aksi: string, userId?: string | null): Promise<boolean | "kuota"> {
  try {
    const layanan = klienLayanan();
    const ip = ipDari(req).ip;
    const kunciAkun = `uid:${userId && userId.trim() ? userId.trim() : "tanpa-id"}`;
    const [okIp, okAkun] = await Promise.all([
      lajuOk(layanan, aksi, BATAS_LAJU_AI, ip),
      lajuOk(layanan, `${aksi}:uid`, BATAS_LAJU_AI_AKUN, kunciAkun),
    ]);
    if (!(okIp && okAkun)) return false;
    // Kuota harian dihitung hanya bila batas 10 menit lolos, supaya penolakan laju tidak memakan jatah harian.
    return await periksaKuotaHarian(layanan, userId, kunciAkun);
  } catch {
    return false;
  }
}

/**
 * Gerbang asesmen di server (Spine A). KEPUTUSAN 1 Jun, 3 Jul, 6 Jul: tertutup untuk siswa; untuk mahasiswa (dewasa) lewat login.
 * Urutan:
 *  - SULU_ASESMEN_TERBUKA = "1": semua akun (keputusan Raihan saja, sesudah SME).
 *  - admin: selalu, untuk peninjauan Raihan dan SME.
 *  - akun dewasa: hanya bila SULU_ASESMEN_DEWASA_TERBUKA = "1" (keputusan Raihan saja, pasangan flag klien ASESMEN_DEWASA_TERBUKA).
 *  - selain itu: 503 {"error":"asesmen_tertutup"}, kode yang sudah dikenali klien (services/api.ts bacaDitutup).
 */
export async function gerbangAsesmen(
  fn: string,
  corsHeaders: Record<string, string>,
  siap: { usia: string; userId?: string | null },
  get: (k: string) => string | undefined = (k) => Deno.env.get(k),
  cekAdmin: (uid: string) => Promise<boolean> = adminBawaan,
): Promise<Response | null> {
  if ((get("SULU_ASESMEN_TERBUKA") || "").trim() === "1") return null;
  if (siap.usia === "dewasa" && (get("SULU_ASESMEN_DEWASA_TERBUKA") || "").trim() === "1") return null;
  if (siap.userId) {
    try { if (await cekAdmin(siap.userId)) return null; } catch { /* gagal tertutup */ }
  }
  console.log(JSON.stringify({ evt: "asesmen_tertutup", fn, t: new Date().toISOString() }));
  return new Response(JSON.stringify({ error: "asesmen_tertutup" }), {
    status: 503,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function adminBawaan(uid: string): Promise<boolean> {
  const { klienLayanan, adalahAdmin } = await import("./pintu.ts");
  return adalahAdmin(klienLayanan(), uid);
}

/** Kuota harian lintas semua fungsi AI untuk satu akun (migrasi 0011, sulu_kuota_harian_ok). */
export async function kuotaHarianOk(layanan: Pick<SupabaseClient, "rpc">, kunciAkun: string, batas: number): Promise<boolean> {
  try {
    const { data, error } = await layanan.rpc("sulu_kuota_harian_ok", { p_aksi: "ai:harian", p_kunci: kunciAkun, p_batas: batas });
    if (error) {
      console.log(JSON.stringify({ evt: "ai_kuota_tak_terbaca", t: new Date().toISOString() }));
      return true;
    }
    if (data !== true) console.log(JSON.stringify({ evt: "ai_tolak_kuota_harian", t: new Date().toISOString() }));
    return data === true;
  } catch {
    console.log(JSON.stringify({ evt: "ai_kuota_tak_terbaca", t: new Date().toISOString() }));
    return true;
  }
}

/**
 * Langkah kuota harian di lajuBawaan, dipisah supaya bisa diuji. Admin (peninjauan Raihan dan SME) tidak dibatasi
 * harian; cek admin hanya dijalankan saat jatah sudah lewat.
 */
export async function periksaKuotaHarian(
  layanan: Pick<SupabaseClient, "rpc">,
  userId: string | null | undefined,
  kunciAkun: string,
  kuota = kuotaHarianDari(),
  cekAdmin: (uid: string) => Promise<boolean> = adminBawaan,
): Promise<true | "kuota"> {
  if (kuota <= 0 || !userId) return true;
  if (await kuotaHarianOk(layanan, kunciAkun, kuota)) return true;
  try { if (await cekAdmin(userId)) return true; } catch { /* bukan admin */ }
  return "kuota";
}

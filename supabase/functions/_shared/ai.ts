// Tonggak 1 · persiapan AI per permintaan (Deno). Satu tempat untuk: penyedia (penyedia.ts), status usia
// (usia.ts), dan samaran bolak-balik (samaran.ts).
// KEPUTUSAN Raihan 25 Des 2026 17.27: AI membaca semua yang masuk, untuk semua umur; izin diurus tim MSP sebelum kode
// siswa dibagikan (menggantikan kunci teks bebas 30 Nov butir 2). Samaran untuk di bawah 18 dan lapis distress tetap.
// Dewasa (jalur mahasiswa IOU) memakai Anthropic tanpa samaran, sesuai KEPUTUSAN 10 Nov 22.23
// (samaran otomatis hanya untuk model non-Anthropic); bila saklar balik ke Gemini, samaran dipakai semua orang.
import { buatFetchAI, konfigDariEnv, type KonfigAI } from "./penyedia.ts";
import { cariPribadi, Samaran, type JenisPribadi } from "./samaran.ts";
import { identitasPermintaan, type StatusUsia } from "./usia.ts";
import { ARAHAN_LAPIS_KEDUA } from "./distressServer.ts";
import { buatPencatatPakai, namaFungsiDari } from "./pakai.ts";

export type PersiapanAI = {
  ai: KonfigAI;
  /** Status usia mentah: "dewasa", "bawah18", atau "anon" (tanpa akun sah; ditolak gerbangAI). */
  usia: StatusUsia;
  /** true bila tidak ada akun sah. Fungsi AI wajib menolak lewat gerbangAI sebelum memanggil AI. */
  anon: boolean;
  /** G3-016: user.id akun sah untuk batas laju per-akun di gerbangAI. */
  userId: string | null;
  /** Peran akun dari app_metadata.peran (siswa, mahasiswa, orang_tua, guru_bk, guru, umum); null bila tak ada. */
  peran: string | null;
  /** Lihat usia.ts: asesmen tetap tertutup walau akun kini dewasa. */
  asesmenPerluCek?: boolean;
  samaran?: Samaran;
  aiFetch: typeof fetch;
};

const env = (k: string) => Deno.env.get(k);


/**
 * pribadi: nilai pribadi yang diketahui dari badan permintaan (nama, sekolah, kelas, HP, surel) untuk didaftarkan.
 * semuaTeks: seluruh badan permintaan, agar nilai tiruan tidak bertabrakan dengan isi siswa.
 */
export async function siapkanAI(
  req: Request,
  semuaTeks: unknown,
  pribadi: Array<[JenisPribadi, unknown]> = [],
): Promise<PersiapanAI> {
  const ai = konfigDariEnv(env);
  // Hemat AI (29 Nov 2026): meter token per fungsi per hari, tanpa identitas.
  ai.catatPakai = buatPencatatPakai(namaFungsiDari(req.url), ai.model);
  const { usia, userId, peran, asesmenPerluCek } = await identitasPermintaan(req, { supabaseUrl: env("SUPABASE_URL"), anonKey: env("SUPABASE_ANON_KEY") });
  // Pengaman celah pengakuan jalur mahasiswa (PUTUSAN ATAS DELEGASI 11 Nov 2026, berlaku sampai verifikasi
  // akun mahasiswa IOU di Tonggak 2, paling lambat 16 Jan 2027): hitung pemakaian jalur dewasa tanpa identitas,
  // supaya lonjakan yang tidak cocok dengan jumlah mahasiswa IOU terlihat.
  if (usia === "dewasa") console.log(JSON.stringify({ evt: "jalur_dewasa", t: new Date().toISOString() }));
  const pakaiSamaran = usia !== "dewasa" || ai.penyedia !== "anthropic";
  let samaran: Samaran | undefined;
  if (pakaiSamaran) {
    samaran = new Samaran(JSON.stringify(semuaTeks ?? ""));
    samaran.biarkan(ARAHAN_LAPIS_KEDUA);
    for (const [jenis, nilai] of [...pribadi, ...cariPribadi(semuaTeks)]) samaran.daftar(jenis, nilai);
  }
  return { ai, usia, anon: usia === "anon", userId, peran: peran ?? null, asesmenPerluCek: asesmenPerluCek === true, samaran, aiFetch: buatFetchAI(ai, samaran) };
}

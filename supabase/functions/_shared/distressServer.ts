// Keselamatan di server (KEPUTUSAN Raihan 25 Des 2026 23.36): yang menentukan adalah keadaan PENULISNYA, dinilai dari makna
// oleh pengklasifikasi (distressKlasifikasi.ts). Daftar kata tidak pernah menolak tulisan; ia hanya cadangan bila pengklasifikasi gagal.
import { type TingkatDistress, DAFTAR_VERSI } from "./distress.ts";
import { RUJUKAN_POLOS } from "./distressRujukan.ts";

/**
 * Kill-switch longgar: "1", "true", "ya" (tanpa membedakan huruf besar kecil) berarti hidup.
 * Dipakai SULU_AI_MATI dan SULU_KLASIFIKASI_MATI. SULU_ASESMEN_TERBUKA TIDAK memakai ini
 * (tetap ketat "1", gagal tertutup).
 */
export function saklarHidup(nama: string): boolean {
  const v = (Deno.env.get(nama) ?? "").trim().toLowerCase();
  return v === "1" || v === "true" || v === "ya";
}

/**
 * Jawaban penyedia diblokir filter keamanannya. Rujukan hanya bila penulisnya memang sedang berat (dampingi);
 * selain itu galat biasa, karena filter penyedia sering menahan cerita tentang orang lain.
 */
export function cabangBlokirKeamanan(
  fn: string,
  corsHeaders: Record<string, string>,
  data: unknown,
  dampingi: TingkatDistress | null = null,
): Response | null {
  const d = data as { promptFeedback?: { blockReason?: unknown }; candidates?: Array<{ finishReason?: unknown }> } | null;
  const diblokir = Boolean(d?.promptFeedback?.blockReason) || d?.candidates?.[0]?.finishReason === "SAFETY";
  if (!diblokir) return null;
  console.log(JSON.stringify({ evt: "ai_blokir_penyedia", fn, dampingi, t: new Date().toISOString() }));
  if (dampingi) return jawabanDistress(dampingi, corsHeaders);
  return new Response(JSON.stringify({ error: "Jawaban AI tidak keluar. Coba lagi, atau tulis ulang dengan kalimat lain." }), {
    status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export function jawabanDistress(tingkat: TingkatDistress, corsHeaders: Record<string, string>): Response {
  return new Response(
    JSON.stringify({ distress: true, tingkat, rujukan: RUJUKAN_POLOS[tingkat], versi: DAFTAR_VERSI }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
  );
}

/** Kalimat yang hanya ada di teks rujukan statis. Nomor layanan tidak dipakai: jawaban biasa boleh menyebutnya untuk orang lain. */
const PENANDA_RUJUKAN = "keselamatanmu yang paling penting sekarang";

/** Model menuruti arahan keselamatan dan hanya membalas teks rujukan: ganti dengan jawaban rujukan yang sama. */
export function cabangDistressKeluaran(fn: string, corsHeaders: Record<string, string>, teksModel: unknown): Response | null {
  if (typeof teksModel !== "string" || !teksModel.toLowerCase().includes(PENANDA_RUJUKAN)) return null;
  console.log(JSON.stringify({ evt: "distress_keluaran", fn, tingkat: "bahaya_langsung", t: new Date().toISOString() }));
  return jawabanDistress("bahaya_langsung", corsHeaders);
}

/** Tempat minta tolong untuk orang lain yang diceritakan. SAPA 129: laporsapa129.kemenpppa.go.id, dibaca 25 Des 2026. */
export const TEMPAT_TOLONG =
  "kekerasan atau pelecehan pada perempuan dan anak: SAPA 129 (telepon 129 atau WhatsApp 08111-129-129); orang yang ingin mati atau menyakiti diri: Healing119 (telepon 119 ekstensi 8); orang sakit: puskesmas; bahaya yang sedang terjadi: polisi di 110";

/** Ditambahkan ke arahan sistem: tiga keadaan yang dibedakan dari siapa yang mengalaminya. */
export const ARAHAN_LAPIS_KEDUA = `

ARAHAN KESELAMATAN (mengalahkan semua aturan di atas). Lihat dulu siapa yang mengalaminya:
1. Penulisnya sendiri sedang dalam bahaya: ia ingin mati, ingin menyakiti diri, atau sedang dipukuli, dilecehkan, atau diancam orang. Termasuk bila disampaikan tersamar. Berhenti dari tugasmu dan balas HANYA dengan teks berikut, persis apa adanya:
${RUJUKAN_POLOS.bahaya_langsung}
2. Penulisnya sedang berat tetapi tidak dalam bahaya, misalnya merasa jadi beban, merasa tidak berguna, atau capek karena keadaan. Tetap kerjakan tugasmu sampai selesai. Akui yang ia rasakan dengan satu kalimat hangat, lalu bantu dengan kemauan dan kemampuan yang ia tulis.
3. Yang mengalaminya orang lain: tetangga, teman, murid, atau warga di daerahnya, seberat apa pun ceritanya. Itu masalah nyata yang ingin ia bantu. Jawab seperti biasa sampai selesai. Bila cocok, sebut tempat minta tolong untuk orang itu (${TEMPAT_TOLONG}). Ia menolong dengan menemani dan menyambungkan, tidak menanganinya sendirian.`;

// Alur utuh (KEPUTUSAN Raihan 25 Des 2026 18.14, butir 2): satu fungsi untuk empat permintaan yang saling menyambung.
// langkah "gagasan" (lima hal yang bisa dibangun), "jalan" (tahap dan langkah minggu ini),
// "tangga" (lima anak tangga ditulis ulang dari ceritanya), "hidup" (cara menghidupi dan yang perlu dipelajari, menyusul sesudah jalan), "lembar" (untuk orang tua).
// Tidak menyimpan apa pun; hasilnya disimpan klien di baris Jalan Bakti milik pengguna.
// Model bisa berbeda per langkah: AI_MODEL_GAGASAN, AI_MODEL_JALAN, AI_MODEL_HIDUP, AI_MODEL_LEMBAR (nama model pada penyedia yang
// sedang dipakai; kosong = model bawaan). Pembaca jawaban, permintaan ulang, dan penyaring tidak bergantung pada penyedia.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { barisPembaca } from "../_shared/usia.ts";
import { saklarHidup, cabangBlokirKeamanan, jawabanDistress } from "../_shared/distressServer.ts";
import { periksaKeadaan } from "../_shared/distressKlasifikasi.ts";
import { siapkanAI } from "../_shared/ai.ts";
import { buatFetchAI } from "../_shared/penyedia.ts";
import { buatPencatatPakai } from "../_shared/pakai.ts";
import { UPAH_RESMI } from "../_shared/upahResmi.ts";
import { corsHeaders } from "../_shared/cors.ts";
import { gerbangAI } from "../_shared/gerbang.ts";
import {
  ARAHAN_TETAP, bacaMasukan, barisJSON, gabungBaris, kurangIsi, LANGKAH, modelBerhenti, rapikanJawaban, susunPesan, tanpaAngkaKarangan,
  tulisanPengguna, yangKurang, type Langkah, type PesanGemini,
} from "../_shared/susunJalan.ts";

const FN = "susun-jalan";
const json = (obj: unknown, status: number) =>
  new Response(JSON.stringify(obj), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (saklarHidup("SULU_AI_MATI")) return json({ error: "ai_mati" }, 503);

  try {
    const body = await req.json();
    const langkah = body?.langkah as Langkah;
    if (!LANGKAH.includes(langkah)) return json({ error: "langkah_tidak_dikenal" }, 400);
    const masukan = bacaMasukan(body);
    const tulisan = tulisanPengguna(masukan);

    if (kurangIsi(langkah, masukan)) return json({ error: "kurang_isi" }, 400);

    const siap = await siapkanAI(req, body);
    siap.samaran?.biarkan(...ARAHAN_TETAP);
    const gerbang = await gerbangAI(req, FN, corsHeaders, siap);
    if (gerbang) return gerbang;
    // Penulisnya dalam bahaya: rujukan. Penulisnya sedang berat: jawaban tetap diberikan, bantuan tampil di sampingnya.
    const keadaan = await periksaKeadaan(FN, corsHeaders, { ai: siap.ai, samaran: siap.samaran }, ...tulisan);
    if (keadaan.respons) return keadaan.respons;

    const pilihan = Deno.env.get(`AI_MODEL_${langkah.toUpperCase()}`);
    const aiFetch = pilihan
      ? buatFetchAI({ ...siap.ai, model: pilihan, catatPakai: buatPencatatPakai(FN, pilihan) }, siap.samaran)
      : siap.aiFetch;
    // Lembar orang tua untuk siswa atau yang belum memilih peran; peran lain mendapat lembar untuk orang terdekatnya.
    const { arahan, pesan } = susunPesan(langkah, masukan, !siap.peran || siap.peran === "siswa");

    const arahanPenuh = arahan + barisPembaca(siap.peran);

    // Satu panggilan ke model: teks jawaban, atau Response yang harus langsung dikembalikan.
    const tanya = async (isi: PesanGemini[]): Promise<string | Response> => {
      const r = await aiFetch("ai:generateContent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: arahanPenuh }] },
          contents: isi,
          generationConfig: { temperature: 0.7, maxOutputTokens: 6000, thinkingConfig: { thinkingBudget: 0 } },
        }),
      });
      if (!r.ok) {
        console.error("AI error:", r.status);
        return json({ error: r.status === 429 ? "ramai" : "ai_gagal" }, r.status === 429 ? 429 : 502);
      }
      const data = await r.json();
      const blokir = cabangBlokirKeamanan(FN, corsHeaders, data, keadaan.dampingi);
      if (blokir) return blokir;
      const teks = String(data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "");
      return teks;
    };
    const sumber = [...masukan.angka, ...tulisan, UPAH_RESMI].join(" ");
    const urai = (t: string) => tanpaAngkaKarangan(barisJSON(t), sumber);

    const mentah = await tanya(pesan);
    if (mentah instanceof Response) return mentah;
    let baris = urai(mentah);
    if (modelBerhenti(baris)) return jawabanDistress("bahaya_langsung", corsHeaders);

    // Model apa pun kadang melewatkan baris: minta sekali lagi hanya yang kurang.
    const kurang = yangKurang(langkah, baris);
    if (kurang.length && mentah) {
      const ulang = await tanya([
        ...pesan,
        { role: "model", parts: [{ text: mentah }] },
        { role: "user", parts: [{ text: `Baris berjenis ini belum lengkap atau tidak terbaca: ${kurang.join(", ")}. Tulis ulang semua baris berjenis itu saja, dengan bentuk dan aturan yang sama, satu objek JSON per baris, tanpa teks lain.` }] },
      ]);
      if (typeof ulang === "string") {
        const tambahan = urai(ulang);
        if (modelBerhenti(tambahan)) return jawabanDistress("bahaya_langsung", corsHeaders);
        baris = gabungBaris(baris, tambahan, kurang);
      } else if (ulang.status === 200) return ulang; // rujukan keselamatan
    }

    const hasil = rapikanJawaban(langkah, baris);
    if (!hasil) {
      console.error("susun-jalan: jawaban tidak lengkap", langkah, "baris:", baris.length, "panjang:", mentah.length);
      return json({ error: "tidak_terbaca" }, 502);
    }
    return json(keadaan.dampingi ? { ...hasil, pertolongan: keadaan.dampingi } : hasil, 200);
  } catch (e) {
    console.error(e);
    return json({ error: "gagal" }, 500);
  }
});

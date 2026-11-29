// Hemat AI (29 Nov 2026) · meter pemakaian token per fungsi per hari.
// Dasar: Raihan 29 Nov 2026 19.51, menanyakan cara menjalankan mesin AI Sulu "dengan efektif dan efisien".
// Praktik baku: ukur dulu sebelum mengatur ("meter before you manage"). Yang dicatat hanya agregat per hari,
// per fungsi, per model: jumlah panggilan dan token. Tanpa user id, tanpa isi, tanpa IP.
// Gagal mencatat tidak pernah menggagalkan jawaban (meter bukan gerbang).
import type { PakaiAI } from "./penyedia.ts";
import { klienLayanan } from "./pintu.ts";

/** Nama fungsi dari URL permintaan edge function (/functions/v1/<fn> atau /<fn>). */
export function namaFungsiDari(url: string): string {
  try {
    const bagian = new URL(url).pathname.split("/").filter(Boolean);
    const fn = bagian[bagian.length - 1] || "tak-dikenal";
    return /^[a-z0-9-]{1,40}$/.test(fn) ? fn : "tak-dikenal";
  } catch {
    return "tak-dikenal";
  }
}

type Rpc = (nama: string, arg: Record<string, unknown>) => PromiseLike<{ error: unknown }>;

/** Pencatat untuk KonfigAI.catatPakai. rpc bisa diganti di uji. */
export function buatPencatatPakai(fn: string, model: string, rpc?: Rpc): (p: PakaiAI) => void {
  return (p0: PakaiAI) => {
    const { bagian, ...p } = p0;
    const fnBagian = bagian ? `${fn}:${bagian}`.slice(0, 40) : fn;
    console.log(JSON.stringify({ evt: "ai_pakai", fn: fnBagian, model, ...p, t: new Date().toISOString() }));
    try {
      const panggil: Rpc = rpc ?? ((nama, arg) => klienLayanan().rpc(nama, arg));
      const janji = Promise.resolve(panggil("sulu_catat_pakai_ai", {
        p_fn: fnBagian, p_model: model, p_masuk: p.masuk, p_keluar: p.keluar, p_cache_baca: p.cacheBaca, p_cache_tulis: p.cacheTulis,
      })).then((r) => {
        if (r?.error) console.log(JSON.stringify({ evt: "ai_pakai_gagal_catat", fn: fnBagian }));
      }, () => console.log(JSON.stringify({ evt: "ai_pakai_gagal_catat", fn: fnBagian })));
      // Supabase Edge Runtime: jaga agar pencatatan selesai walau jawaban sudah terkirim.
      (globalThis as { EdgeRuntime?: { waitUntil?: (p: Promise<unknown>) => void } }).EdgeRuntime?.waitUntil?.(janji);
    } catch {
      console.log(JSON.stringify({ evt: "ai_pakai_gagal_catat", fn: fnBagian }));
    }
  };
}

// Uji Hemat AI (29 Nov 2026): meter pemakaian, kuota harian, prompt caching.
// Jalankan: deno test -A --no-check --import-map=supabase/functions/_uji/import_map.json supabase/functions/_uji/
import { assertEquals, assert } from "jsr:@std/assert@1";
import { aliranAI, panggilAI, sistemAnthropic, konfigDariEnv, type PakaiAI } from "../_shared/penyedia.ts";
import { buatPencatatPakai, namaFungsiDari } from "../_shared/pakai.ts";
import { kuotaHarianDari, kuotaHarianOk } from "../_shared/gerbang.ts";

const cfg = (catat: (p: PakaiAI) => void) => ({ penyedia: "anthropic" as const, apiKey: "x", model: "claude-haiku-5-5", baseUrl: "https://a", cache: true, catatPakai: catat });
const permintaan = { system: "arah", pesan: [{ role: "user" as const, content: "hai" }], maxTokens: 50, temperature: 0 };

Deno.test("aliran: pemakaian dicatat sekali di akhir, masuk dari message_start, keluar dari message_delta", async () => {
  const catatan: PakaiAI[] = [];
  const sse = [
    { type: "message_start", message: { usage: { input_tokens: 120, cache_read_input_tokens: 900, cache_creation_input_tokens: 0, output_tokens: 1 } } },
    { type: "content_block_delta", delta: { type: "text_delta", text: "Halo" } },
    { type: "message_delta", delta: { stop_reason: "end_turn" }, usage: { output_tokens: 42 } },
    { type: "message_stop" },
  ].map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join("");
  const fetchFn = (async () => new Response(sse, { status: 200 })) as typeof fetch;
  const { aliran } = await aliranAI(cfg((p) => catatan.push(p)), permintaan, { fetchFn });
  assertEquals(await new Response(aliran).text().then((t) => t.includes("Halo")), true);
  assertEquals(catatan, [{ masuk: 120, keluar: 42, cacheBaca: 900, cacheTulis: 0 }]);
});

Deno.test("panggilan biasa: usage dicatat; pencatat yang melempar tidak menggagalkan jawaban", async () => {
  const fetchFn = (async () => new Response(JSON.stringify({ content: [{ type: "text", text: "ok" }], usage: { input_tokens: 10, output_tokens: 3 } }), { status: 200 })) as typeof fetch;
  const d = await panggilAI(cfg(() => { throw new Error("meter rusak"); }), permintaan, { fetchFn });
  assertEquals(d.candidates[0].content.parts[0].text, "ok");
});

Deno.test("prompt caching: blok ber-cache_control, bagian tetap dipisah sebelum <konteks_siswa>, SULU_AI_CACHE=0 mematikan", () => {
  assertEquals(sistemAnthropic("abc", false), "abc");
  const satu = sistemAnthropic("abc", true) as Array<Record<string, unknown>>;
  assertEquals(satu.length, 1);
  const dua = sistemAnthropic("tetap <konteks_siswa>x</konteks_siswa>", true) as Array<{ text: string }>;
  assertEquals(dua.map((b) => b.text), ["tetap ", "<konteks_siswa>x</konteks_siswa>"]);
  const get = (m: Record<string, string>) => (k: string) => m[k];
  assertEquals(konfigDariEnv(get({ ANTHROPIC_API_KEY: "k" })).cache, true);
  assertEquals(konfigDariEnv(get({ ANTHROPIC_API_KEY: "k", SULU_AI_CACHE: "0" })).cache, false);
});

Deno.test("pencatat: hanya agregat (fn, model, token), tanpa identitas; gagal rpc tidak melempar", async () => {
  const arg: Record<string, unknown>[] = [];
  buatPencatatPakai("career-chat", "claude-haiku-5-5", async (_n, a) => { arg.push(a); return { error: null }; })({ masuk: 1, keluar: 2, cacheBaca: 3, cacheTulis: 4 });
  buatPencatatPakai("career-chat", "m", () => Promise.reject(new Error("db mati")))({ masuk: 1, keluar: 1, cacheBaca: 0, cacheTulis: 0 });
  await new Promise((r) => setTimeout(r, 0));
  assertEquals(Object.keys(arg[0]).sort(), ["p_cache_baca", "p_cache_tulis", "p_fn", "p_keluar", "p_masuk", "p_model"]);
  assertEquals(namaFungsiDari("https://x.supabase.co/functions/v1/career-chat"), "career-chat");
  assertEquals(namaFungsiDari("https://x/generate-sintesis?a=1"), "generate-sintesis");
  assertEquals(namaFungsiDari("bukan url"), "tak-dikenal");
});

Deno.test("kuota harian: angka dari env, 0 mematikan, ditolak saat melewati batas, lolos saat tak terbaca", async () => {
  assertEquals(kuotaHarianDari(() => undefined), 60);
  assertEquals(kuotaHarianDari((k) => (k === "SULU_KUOTA_AI_HARIAN" ? "25" : undefined)), 25);
  assertEquals(kuotaHarianDari((k) => (k === "SULU_KUOTA_AI_HARIAN" ? "0" : undefined)), 0);
  assertEquals(kuotaHarianDari((k) => (k === "SULU_KUOTA_AI_HARIAN" ? "abc" : undefined)), 60);
  let n = 0;
  const db = { rpc: async (_f: string, a: { p_batas: number }) => ({ data: ++n <= a.p_batas, error: null }) };
  assert(await kuotaHarianOk(db as never, "uid:u1", 2));
  assert(await kuotaHarianOk(db as never, "uid:u1", 2));
  assertEquals(await kuotaHarianOk(db as never, "uid:u1", 2), false);
  const rusak = { rpc: async () => ({ data: null, error: { message: "function does not exist" } }) };
  assert(await kuotaHarianOk(rusak as never, "uid:u1", 2), "gagal membaca = lolos, batas 10 menit tetap menjaga");
});

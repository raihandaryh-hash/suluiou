// Alur utuh (KEPUTUSAN Raihan 25 Des 2026 18.14 butir 2) dan syarat "agnostik" penyedia AI (25 Des 18.27).
import { assert, assertEquals } from "jsr:@std/assert@1";
import { bacaMasukan, barisJSON, gabungBaris, rapikanJawaban, susunPesan, tanpaAngkaKarangan, yangKurang } from "../_shared/susunJalan.ts";
import { BANK_BANGUN } from "../_shared/bankBangun.ts";
import { konfigDariEnv, panggilAI, aliranAI } from "../_shared/penyedia.ts";

for (const [k, v] of Object.entries({ SUPABASE_URL: "https://uji.supabase.co", SUPABASE_ANON_KEY: "a", SUPABASE_SERVICE_ROLE_KEY: "b", ANTHROPIC_API_KEY: "palsu" })) Deno.env.set(k, v);

const g = (n: number) => ({ t: "gagasan", bentuk: "alat", judul: `Hal ${n}`, gambaran: "Sebuah adegan.", siapa: "ibu", bekal: "tekun", aku: `Aku mau bikin hal ${n}.`, baru: false });
const GAGASAN = [{ t: "baca", teks: "Simpulnya air." }, g(1), g(2), g(3), g(4), g(5)];
let jawaban: string[] = [];
let risiko = "aman";
let badan: Array<{ system: string; messages: Array<{ role: string; content: string }>; model: string }> = [];
let pengguna: unknown = { id: "s1", app_metadata: { peran: "siswa" } };
const asli = globalThis.fetch;
globalThis.fetch = (async (u: RequestInfo | URL, init?: RequestInit) => {
  const url = String(u instanceof Request ? u.url : u);
  if (url.endsWith("/auth/v1/user")) return new Response(JSON.stringify(pengguna ?? {}), { status: pengguna ? 200 : 401 });
  if (url.includes("anthropic.com")) {
    const isi = JSON.parse(String(init?.body));
    const teks = isi.max_tokens === 32 ? JSON.stringify({ risiko }) : (badan.push({ ...isi, system: JSON.stringify(isi.system) }), jawaban.shift() ?? "");
    return new Response(JSON.stringify({ content: [{ type: "text", text: teks }], stop_reason: "end_turn" }), { status: 200 });
  }
  return asli(u, init);
}) as typeof fetch;

const stub = await import("./stub_serve.ts");
await import("../susun-jalan/index.ts");
const fungsi = stub.handler!;
const minta = async (body: unknown) => {
  badan = [];
  const r = await fungsi(new Request("https://x/susun-jalan", { method: "POST", body: JSON.stringify(body), headers: { authorization: "Bearer t" } }));
  return { status: r.status, d: await r.json() };
};
const isi = { langkah: "gagasan", tempat: "Kab. Ende", lihat: "Sumur kampung kering tiap kemarau.", punya: "bisa membetulkan motor", subPicks: ["k6d", "k6d<x>"] };

Deno.test("gagasan: tulisan, tempat, dan bekal sampai ke model; bahan dari tantangan yang ditandai ikut", async () => {
  jawaban = [GAGASAN.map((x) => JSON.stringify(x)).join("\n")];
  const { status, d } = await minta(isi);
  assertEquals([status, d.gagasan.length, d.baca], [200, 5, "Simpulnya air."]);
  const p = badan[0].messages[0].content;
  assert(p.includes("Sumur kampung kering") && p.includes("Kab. Ende") && p.includes("membetulkan motor") && p.includes(BANK_BANGUN.k6d[0]));
  assert(!badan[0].system.includes("Sumur kampung kering"));
});

Deno.test("baris yang kurang diminta sekali lagi lalu digabung", async () => {
  jawaban = [GAGASAN.slice(1, 3).map((x) => JSON.stringify(x)).join("\n"), GAGASAN.map((x) => JSON.stringify(x)).join("\n")];
  const { d } = await minta(isi);
  assertEquals([badan.length, d.gagasan.length, d.baca], [2, 5, "Simpulnya air."]);
});

Deno.test("jawaban yang tidak terbaca dua kali menjadi galat yang bisa dicoba lagi", async () => {
  jawaban = ["maaf", "maaf"];
  assertEquals((await minta(isi)).status, 502);
});

Deno.test("penulis dalam bahaya, menurut penilai atau model, mendapat pertolongan; penulis berat tetap dijawab", async () => {
  jawaban = ['{"t":"berhenti"}'];
  assertEquals((await minta(isi)).d.distress, true);
  risiko = "bahaya_langsung";
  const r = await minta({ ...isi, lihat: "aku ingin bunuh diri" });
  assertEquals([r.d.distress, badan.length], [true, 0]);
  risiko = "tanda_berat"; jawaban = [GAGASAN.map((x) => JSON.stringify(x)).join("\n")];
  const b = await minta({ ...isi, lihat: "Aku merasa jadi beban keluarga, jadi aku mau cari cara" });
  risiko = "aman";
  assertEquals([b.status, b.d.gagasan.length, b.d.pertolongan], [200, 5, "tanda_berat"]);
});

Deno.test("tanpa akun ditolak; tanpa cerita atau rumusan model tidak dipanggil", async () => {
  assertEquals((await minta({ langkah: "gagasan" })).status, 400);
  assertEquals((await minta({ langkah: "jalan", lihat: "x" })).status, 400);
  const semula = pengguna; pengguna = null;
  assertEquals((await minta(isi)).status, 401);
  assertEquals(badan.length, 0);
  pengguna = semula;
});

Deno.test("hidup dan lembar: jalan sebelumnya ikut di pesan yang sama; peran selain siswa mendapat lembar untuk orang terdekat", () => {
  const m = bacaMasukan({ ...isi, rumusan: "Aku mau bikin penampung air.", jalan: { inti: { judul: "Air" }, tahap: [{ waktu: "Kelak" }], nafkah: { pembayar: "Warga" } } });
  const isiPesan = (l: "hidup" | "lembar", ortu: boolean) => { const p = susunPesan(l, m, ortu).pesan; assertEquals(p.map((x) => x.role), ["user"]); return p[0].parts[0].text; };
  for (const l of ["hidup", "lembar"] as const) assert(isiPesan(l, true).includes('{"t":"inti","judul":"Air"}\n{"t":"tahap","waktu":"Kelak"}\n{"t":"nafkah"'));
  assert(!isiPesan("lembar", true).includes("PEMBACA LEMBAR KALI INI") && isiPesan("lembar", false).includes("PEMBACA LEMBAR KALI INI"));
});

Deno.test("pembaca jawaban menerima gaya berbagai model", () => {
  const larik = "Berikut jawabannya:\n```json\n" + JSON.stringify(GAGASAN, null, 2) + "\n```";
  assertEquals(barisJSON(larik).length, 6);
  assertEquals(barisJSON(JSON.stringify({ baris: GAGASAN })).length, 6);
  assertEquals(barisJSON('{"t":"baca","teks":"kurung } di dalam"}\n{rusak\n{"t":"niat","tanya":"?"}').length, 2);
  assertEquals(yangKurang("gagasan", GAGASAN.slice(1)), ["baca"]);
  assertEquals(gabungBaris(GAGASAN.slice(1), [GAGASAN[0]], ["baca"]).length, 6);
});

Deno.test("angka karangan dibuang, angka resmi dan angka milik pengguna tetap", () => {
  const f = (s: string) => tanpaAngkaKarangan(s, "Pada 2026, 15,1 persen penduduk miskin. dibayar 20 ribu");
  assertEquals(f("Banyak yang butuh. Sekitar 40 persen warga gagal."), "Banyak yang butuh.");
  assertEquals(f("Ada 15,1 persen warga."), "Ada 15,1 persen warga.");
  assertEquals(f("Modalnya Rp 500.000 saja. Mulai dari tiga tetangga."), "Mulai dari tiga tetangga.");
});

Deno.test("hidup: teladan yang ditolak disaring, kepala desa boleh, tanda pisah panjang hilang", () => {
  const h = rapikanJawaban("hidup", [
    { t: "nafkah", pembayar: "Warga — sekitar", cara: [] },
    { t: "orang", siapa: "Relawan" }, { t: "orang", siapa: "Kepala desa yang berlatar ilmu tanah" },
  ]) as { orang: unknown[]; nafkah: { pembayar: string } };
  assertEquals([h.orang.length, h.nafkah.pembayar], [1, "Warga, sekitar"]);
});

Deno.test("penyedia bergaya chat/completions: panggilan biasa dan beraliran", async () => {
  const env: Record<string, string> = { AI_PROVIDER: "openai", AI_API_KEY: "k", AI_MODEL: "m", AI_BASE_URL: "https://ai.contoh/v1/", AI_TAMBAHAN: '{"enable_thinking":false}' };
  const cfg = konfigDariEnv((k) => env[k]);
  const p = { system: "S", pesan: [{ role: "user" as const, content: "U" }], maxTokens: 9, temperature: 0.1 };
  let kirim: { url: string; badan: Record<string, unknown> } | null = null;
  const biasa = (async (u: string, i: RequestInit) => {
    kirim = { url: u, badan: JSON.parse(String(i.body)) };
    return new Response(JSON.stringify({ choices: [{ message: { content: "<think>hmm</think>\nHalo" } }] }));
  }) as unknown as typeof fetch;
  const d = await panggilAI(cfg, p, { fetchFn: biasa });
  assertEquals(d.candidates[0].content.parts[0].text, "Halo");
  assertEquals(kirim!.url, "https://ai.contoh/v1/chat/completions");
  assertEquals([kirim!.badan.enable_thinking, (kirim!.badan.messages as unknown[]).length], [false, 2]);
  const alir = (async () => new Response('data: {"choices":[{"delta":{"role":"assistant"}}]}\n\ndata: {"choices":[{"delta":{"content":"Ha"}}]}\n\ndata: {"choices":[{"delta":{"content":"lo"}}]}\n\ndata: [DONE]\n\n')) as unknown as typeof fetch;
  const teks = await new Response((await aliranAI(cfg, p, { fetchFn: alir })).aliran).text();
  assert(teks.includes('"Ha"') && teks.includes('"lo"'));
});

const ANAK = [1, 2, 3, 4, 5].map((ke) => ({ t: "anak", ke, bangun: `Karya ${ke}`, belajar: ["a", "b", "c"], ulang: "latih satu hal." }));
const isiTangga = { langkah: "tangga", puncak: "Kuliah di luar negeri. Ia kelas 10.", tangga: ["satu", "dua", "tiga", "empat", "lima"], lihat: "Tomat dibuang waktu panen.", punya: "Bisa jualan" };
Deno.test("tangga: puncak, tangga umum, dan cerita sampai ke model; lima anak tangga kembali berurutan", async () => {
  jawaban = [[...ANAK].reverse().map((x) => JSON.stringify(x)).join("\n")];
  const { status, d } = await minta(isiTangga);
  assertEquals([status, d.anak.length, d.anak[0].bangun, d.anak[0].ulang], [200, 5, "Karya 1", "latih satu hal"]);
  const p = badan[0].messages[0].content;
  assert(p.includes("Kuliah di luar negeri") && p.includes("5. lima") && p.includes("Tomat dibuang"));
});
Deno.test("tangga: tanpa puncak model tidak dipanggil; anak tangga yang kurang diminta sekali lagi", async () => {
  assertEquals((await minta({ ...isiTangga, puncak: "" })).status, 400);
  jawaban = [ANAK.slice(0, 3).map((x) => JSON.stringify(x)).join("\n"), ANAK.map((x) => JSON.stringify(x)).join("\n")];
  assertEquals((await minta(isiTangga)).d.anak.length, 5);
});

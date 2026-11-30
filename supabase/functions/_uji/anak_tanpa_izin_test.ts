// KEPUTUSAN 30 Nov 2026 butir 2 (Gelombang 0, saran pemeriksa 7): untuk di bawah 18 tanpa izin AI dari wali,
// teks bebas tidak sampai ke model utama broaden-roles dan generate-sintesis; pilihan terstruktur tetap.
import { assert, assertEquals } from "jsr:@std/assert@1";

Deno.env.set("SUPABASE_URL", "https://uji.supabase.co");
Deno.env.set("SUPABASE_ANON_KEY", "kunci-anon-uji");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "layanan-uji");
Deno.env.set("ANTHROPIC_API_KEY", "palsu");

let badanUtama: string[] = [];
let izinAI = false;
let pengguna: unknown = { id: "anak1", app_metadata: {} };
const fetchAsli = globalThis.fetch;
globalThis.fetch = (async (u: RequestInfo | URL, init?: RequestInit) => {
  const url = String(u instanceof Request ? u.url : u);
  if (url.endsWith("/rest/v1/rpc/sulu_izin_ai_aktif")) return new Response(JSON.stringify(izinAI), { status: 200 });
  if (url.endsWith("/auth/v1/user")) return new Response(JSON.stringify(pengguna), { status: 200 });
  if (url.includes("anthropic.com")) {
    const isi = init?.body ? JSON.parse(String(init.body)) : {};
    if (isi.max_tokens === 32) {
      return new Response(JSON.stringify({ content: [{ type: "text", text: '{"risiko":"aman"}' }], stop_reason: "end_turn" }), { status: 200 });
    }
    badanUtama.push(String(init?.body));
    return new Response(JSON.stringify({ content: [{ type: "text", text: '{"roles":[]}' }], stop_reason: "end_turn" }), { status: 200 });
  }
  return fetchAsli(u, init);
}) as typeof fetch;

const stub = await import("./stub_serve.ts");
await import("../broaden-roles/index.ts");
const broaden = stub.handler!;
await import("../generate-sintesis/index.ts");
const sintesis = stub.handler!;
assert(broaden && sintesis && broaden !== sintesis, "dua handler tertangkap");

const RAHASIA = "RAHASIA-TULISAN-ANAK";
const minta = (h: typeof broaden, body: unknown) =>
  h(new Request("https://x/f", { method: "POST", body: JSON.stringify(body), headers: { authorization: "Bearer token-anak" } }));

const badanBroaden = { medan: { nama: "Pendidikan" }, subPicks: ["Guru yang kelelahan"], personSide: { skills: RAHASIA, values: RAHASIA } };
const badanSintesis = {
  fondasi: [{ q: "Yang menenangkan", a: RAHASIA }], skills: ["Komunikasi"], bakti: ["Pendidikan"], siapa: ["Anak yatim"],
  roles: ["Guru BK", `Peran rumusanku: ${RAHASIA}`], langkah: RAHASIA,
};

Deno.test("broaden-roles: anak tanpa izin -> skill dan nilai tertulis tidak sampai ke model utama", async () => {
  badanUtama = []; izinAI = false;
  await (await minta(broaden, badanBroaden)).text();
  assert(badanUtama.length >= 1, "model utama dipanggil dengan pilihan terstruktur");
  assert(badanUtama.every((b) => !b.includes(RAHASIA)), "teks bebas tidak terkirim");
  assert(badanUtama.some((b) => b.includes("Guru yang kelelahan")), "pilihan terstruktur tetap terkirim");
});

Deno.test("generate-sintesis: anak tanpa izin -> fondasi, langkah, dan peran rumusan tidak sampai ke model utama", async () => {
  badanUtama = []; izinAI = false;
  await (await minta(sintesis, badanSintesis)).text();
  assert(badanUtama.length >= 1, "model utama dipanggil");
  assert(badanUtama.every((b) => !b.includes(RAHASIA)), "teks bebas tidak terkirim");
  assert(badanUtama.some((b) => b.includes("Guru BK")), "peran dari daftar tetap terkirim");
});

Deno.test("anak dengan izin AI wali -> teks tertulis ikut (dengan samaran)", async () => {
  badanUtama = []; izinAI = true;
  await (await minta(broaden, badanBroaden)).text();
  izinAI = false;
  assertEquals(badanUtama.some((b) => b.includes(RAHASIA)), true);
});

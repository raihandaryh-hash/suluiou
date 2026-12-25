// KEPUTUSAN Raihan 25 Des 2026 17.27 ("pokoknya AI itu ketika dapat data dia baca"), menggantikan 30 Nov butir 2:
// tulisan siswa di bawah 18 sampai ke model utama tanpa menunggu izin wali, dengan nama dan kontak tetap disamarkan.
import { assert, assertEquals } from "jsr:@std/assert@1";

Deno.env.set("SUPABASE_URL", "https://uji.supabase.co");
Deno.env.set("SUPABASE_ANON_KEY", "kunci-anon-uji");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "layanan-uji");
Deno.env.set("ANTHROPIC_API_KEY", "palsu");

let badanUtama: string[] = [];
let pengguna: unknown = { id: "anak1", app_metadata: {} };
const fetchAsli = globalThis.fetch;
globalThis.fetch = (async (u: RequestInfo | URL, init?: RequestInit) => {
  const url = String(u instanceof Request ? u.url : u);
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

Deno.test("broaden-roles: kemampuan dan nilai yang ditulis siswa sampai ke model utama", async () => {
  badanUtama = [];
  await (await minta(broaden, badanBroaden)).text();
  assert(badanUtama.some((b) => b.includes(RAHASIA) && b.includes("Guru yang kelelahan")));
});

Deno.test("generate-sintesis: fondasi, langkah, dan peran rumusan siswa sampai ke model utama", async () => {
  badanUtama = [];
  await (await minta(sintesis, badanSintesis)).text();
  assert(badanUtama.some((b) => b.includes(RAHASIA) && b.includes("Peran rumusanku")));
});

Deno.test("samaran tetap: nomor HP dan surel siswa di bawah 18 tidak sampai ke model utama", async () => {
  badanUtama = [];
  await (await minta(broaden, { ...badanBroaden, personSide: { skills: "Hubungi aku di 081234567890 atau anak@contoh.id", values: "jujur" } })).text();
  assertEquals(badanUtama.length, 1);
  assert(!badanUtama[0].includes("081234567890") && !badanUtama[0].includes("anak@contoh.id"));
});

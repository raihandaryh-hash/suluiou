// Fungsi server Sulu yang sebenarnya, dijalankan di peramban di atas database tiruan. Panggilan ke penyedia AI dialihkan ke Claude
// milik pembuka halaman.
import "./simpanan";
import "./setelan";
import { baca, tulis } from "./simpanan";
import { DbPalsu, type Akun } from "../supabase/functions/_uji/db_palsu";
import { hmac } from "../supabase/functions/_shared/pintu";
import "../supabase/functions/aktifkan-peserta/index";
import "../supabase/functions/atur-peran/index";
import "../supabase/functions/broaden-roles/index";
import "../supabase/functions/career-chat/index";
import "../supabase/functions/generate-sintesis/index";
import "../supabase/functions/susun-jalan/index";

const KUNCI_DB = "percobaan.db";
export const db = new DbPalsu();
Object.assign(globalThis, { DB_PALSU: db });
const lama = baca<Pick<DbPalsu, "tabel" | "akun" | "token">>(KUNCI_DB);
if (lama) Object.assign(db, lama);
export const simpanDb = () => tulis(KUNCI_DB, { tabel: db.tabel, akun: db.akun, token: db.token });

export const KODE_CONTOH = "SULU2345";
export async function siapkanContoh() {
  if (db.tabel.sulu_peserta?.length) return;
  await db.dari("sulu_peserta").insert({
    class_id: "kelas-contoh", nama_panggilan: "Rani", kode_hmac: await hmac("percobaan", KODE_CONTOH), kunci_versi: 1,
    user_id_aktif: null, dicabut_pada: null, izin_asesmen_ai: true,
  });
  simpanDb();
}

type Penangan = (r: Request) => Promise<Response> | Response;
/** Diisi tiap fungsi server saat dimuat; vite.config.ts mengganti serve(...) menjadi pendaftaran bernama. */
const penangan = (globalThis as unknown as { FUNGSI: Record<string, Penangan> }).FUNGSI;

export async function panggilFungsi(nama: string, badan: unknown, token?: string): Promise<Response> {
  const f = penangan[nama];
  if (!f) return new Response(JSON.stringify({ error: "tidak ada di percobaan" }), { status: 404 });
  const r = await f(new Request(`https://percobaan.invalid/functions/v1/${nama}`, {
    method: "POST", body: JSON.stringify(badan ?? {}), headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
  }));
  simpanDb();
  return r;
}

export const akunDariToken = (t: string): Akun | null => db.akun.find((a) => `sesi:${a.id}` === t) ?? null;

// ── AI ──
type Sampel = (masukan: unknown, opsi: Record<string, unknown>) => Promise<{ text: string }>;
type Claude = { use: (nama: string) => Promise<Sampel | null> };
async function tanyaClaude(badan: { system?: unknown; messages: Array<{ role: string; content: string }>; stream?: boolean }): Promise<Response> {
  const sampel = await (window as unknown as { claude?: Claude }).claude?.use("sample");
  if (!sampel) return new Response("{}", { status: 503 });
  const arahan = typeof badan.system === "string" ? badan.system : (badan.system as Array<{ text: string }> | undefined)?.map((x) => x.text).join("") ?? "";
  const pesan = badan.messages.map((m) => ({ ...m }));
  pesan[0].content = `${arahan}\n\n${pesan[0].content}`;
  let teks: string;
  try { teks = (await sampel(pesan, { modelTier: "default", cache: false })).text; }
  catch (e) {
    const kode = String((e as { code?: string }).code ?? "");
    console.warn("AI percobaan:", kode, (e as Error).message);
    return new Response("{}", { status: /rate|limit|quota/i.test(kode) ? 429 : 502 });
  }
  if (!badan.stream) return new Response(JSON.stringify({ content: [{ type: "text", text: teks }], stop_reason: "end_turn" }));
  const baris = [{ type: "content_block_delta", delta: { type: "text_delta", text: teks } }, { type: "message_delta", delta: { stop_reason: "end_turn" } }];
  return new Response(baris.map((x) => `data: ${JSON.stringify(x)}\n\n`).join(""), { headers: { "content-type": "text/event-stream" } });
}

const fetchAsli = window.fetch.bind(window);
window.fetch = async (u: RequestInfo | URL, init?: RequestInit) => {
  const url = String(u instanceof Request ? u.url : u);
  const kepala = new Headers(init?.headers);
  const token = (kepala.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (url.startsWith("https://ai.percobaan.invalid")) return tanyaClaude(JSON.parse(String(init?.body)));
  if (url === "https://percobaan.invalid/auth/v1/user") {
    const a = akunDariToken(token);
    return new Response(JSON.stringify(a ?? {}), { status: a ? 200 : 401 });
  }
  if (url.startsWith("https://percobaan.invalid/functions/v1/")) return panggilFungsi(url.split("/").pop()!, JSON.parse(String(init?.body ?? "{}")), token);
  if (url.startsWith("https://percobaan.invalid")) return new Response("{}", { status: 404 });
  return fetchAsli(u, init);
};

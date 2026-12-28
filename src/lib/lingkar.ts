// Lingkar pendamping: siswa mengirim lembarnya, orang tua atau Guru BK menjawab, jawabannya kembali ke siswa.
// Raihan 6 Jul 2026: «Sulu can be a program that is implemented by Guru BK, that fosters co-agency between the students,
// and their teachers, and their parents.» Kembali lewat Guru BK disetujui 27 Jul 2026.
// Tanpa server: isi lembar dan jawaban ikut di dalam tautan (dipadatkan, sesudah tanda #). Penerima tidak butuh akun.
import { bacaDraf, bacaFase, simpanFase } from "@/lib/perangkat";
import type { ProposalDiri } from "@/lib/proposalDiri";
import { LEMBAR_KOSONG, type Lembar } from "@/lib/alurBakti";
import type { IdKhawatir } from "@/data/pendampingContent";

export type Pembaca = "ortu" | "bk" | "lain";
export interface KirimanLembar { v: 1; j: "lembar"; id: string; u: Pembaca; n: string; l: Partial<Lembar>; i?: string; t?: string; d: string;
  /** Permintaan "apa kelebihanku menurutmu?", tanpa lembar. */
  m?: 1;
  /** Kelebihan yang sudah disebut orang terdekatnya. */
  o?: string[] }
export type Sikap = "dukung" | "tanya" | "khawatir";
export interface Jawaban {
  v: 1; j: "jawab"; id: string; ke: string; u: Pembaca;
  /** Nama atau sebutan yang menjawab. */
  n: string; s: Sikap;
  /** Kekuatan yang dilihat pada penulis lembar. */
  k?: string; w?: IdKhawatir[]; q?: string[]; b?: string[]; c?: string; kp?: string; d: string;
  /** Jawaban atas "apa kelebihanku menurutmu?": sifat yang dipilih; ceritanya di k. */
  m?: 1; a?: string[];
}
type Isi = KirimanLembar | Jawaban;

export const idBaru = () => (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/-/g, "").slice(0, 12);

// ---------- memadatkan ----------
const keTeks = (b: Uint8Array) => { let s = ""; b.forEach((x) => { s += String.fromCharCode(x); }); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const dariTeks = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
async function alir(b: Uint8Array, s: GenericTransformStream): Promise<Uint8Array> {
  const w = s.writable.getWriter();
  void w.write(b).catch(() => undefined);
  void w.close().catch(() => undefined);
  return new Uint8Array(await new Response(s.readable).arrayBuffer());
}
/** Awalan 1 = dipadatkan; 0 = apa adanya, untuk peramban lama. */
export async function kemas(x: Isi): Promise<string> {
  const b = new TextEncoder().encode(JSON.stringify(x));
  try {
    if (typeof CompressionStream !== "undefined") return "1" + keTeks(await alir(b, new CompressionStream("deflate-raw")));
  } catch { /* pakai bentuk biasa */ }
  return "0" + keTeks(b);
}
export async function buka(s: string): Promise<Isi | null> {
  try {
    const t = s.replace(/^#/, "").trim();
    const b = dariTeks(t.slice(1));
    const x = JSON.parse(new TextDecoder().decode(t[0] === "1" ? await alir(b, new DecompressionStream("deflate-raw")) : b));
    return x?.v === 1 && (x.j === "lembar" || x.j === "jawab") && typeof x.id === "string" ? bersih(x) : null;
  } catch {
    return null;
  }
}
// Tautan bisa disunting siapa pun, jadi bentuknya diperiksa sebelum ditampilkan.
const T_ = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
const D_ = (v: unknown, n: number) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 12).map((x) => x.slice(0, n)) : []);
const pembaca = (v: unknown): Pembaca => (v === "ortu" || v === "bk" ? v : "lain");
function bersih(x: Record<string, unknown>): Isi {
  const dasar = { v: 1 as const, id: T_(x.id, 24), u: pembaca(x.u), n: T_(x.n, 60), d: T_(x.d, 10) };
  if (x.j === "lembar") {
    const l = (x.l ?? {}) as Record<string, unknown>;
    return { ...dasar, j: "lembar", l: Object.fromEntries(Object.keys(LEMBAR_KOSONG).map((k) => [k, T_(l[k], 4000)])) as Partial<Lembar>, i: T_(x.i, 1000), t: T_(x.t, 2000), o: D_(x.o, 200), ...(x.m === 1 ? { m: 1 as const } : {}) };
  }
  const s = x.s === "dukung" || x.s === "khawatir" ? x.s : "tanya";
  return { ...dasar, j: "jawab", ke: T_(x.ke, 24), s, k: T_(x.k, 1500), w: D_(x.w, 20) as IdKhawatir[], q: D_(x.q, 300), b: D_(x.b, 200), c: T_(x.c, 2000), kp: T_(x.kp, 80), a: D_(x.a, 60), ...(x.m === 1 ? { m: 1 as const } : {}) };
}

// ---------- lembar yang dikirim ----------
/** Orang yang belum menulis lembar tetap bisa mengirim: isinya disusun dari yang sudah ia tulis di halaman lain. */
export function lembarDari(p: ProposalDiri): Partial<Lembar> {
  if (p.lembar) return Object.fromEntries(Object.entries(p.lembar).filter(([, v]) => v.trim()));
  const r = (re: RegExp) => p.arah.rumusan.filter((b) => re.test(b.label)).map((b) => b.isi).join(" ");
  const kubangun = r(/bangun|rancang|solusi/i) || p.arah.peran.slice(0, 4).join(", ");
  const o: Partial<Lembar> = {
    kulihat: r(/masalah|lihat/i),
    kupunya: [...p.bekal.kompetensi.slice(0, 6), ...p.bekal.sering.slice(0, 4)].join(", "),
    kubangun: kubangun || p.arah.medan.join(", "),
    mingguini: p.langkah.find((x) => x.isi)?.isi ?? "",
  };
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v));
}
/** Nomor lembar tetap sama selama isinya sama, supaya jawaban bisa dicocokkan dan kiriman ulang tidak menjadi lembar baru. */
export function sidik(s: string): string {
  let a = 0x811c9dc5, b = 0x1b873593;
  for (const c of s) { a = Math.imul(a ^ c.codePointAt(0)!, 16777619); b = Math.imul(b ^ c.codePointAt(0)!, 2246822519); }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
export const susunCermin = (nama: string, tanggal: string): KirimanLembar => ({ v: 1, j: "lembar", id: sidik("cermin" + nama + tanggal), u: "lain", n: nama, l: {}, m: 1, d: tanggal });
/** Kelebihan yang disebut orang lain, yang paling sering disebut lebih dulu. */
export function kataOrang(J: Jawaban[]): Array<{ apa: string; oleh: string[] }> {
  const m = new Map<string, string[]>();
  for (const j of J.filter((x) => x.m)) for (const a of j.a ?? []) m.set(a, [...(m.get(a) ?? []), j.n]);
  return [...m].map(([apa, oleh]) => ({ apa, oleh })).sort((x, y) => y.oleh.length - x.oleh.length);
}
export function susunKiriman(p: ProposalDiri, nama: string, u: Pembaca, tanggal: string, o: string[] = []): KirimanLembar {
  const l = lembarDari(p);
  return { v: 1, j: "lembar", id: sidik(nama + JSON.stringify(l) + p.identitas + p.tanya), u, n: nama, l, ...(p.identitas ? { i: p.identitas } : {}), ...(p.tanya ? { t: p.tanya } : {}), ...(o.length ? { o } : {}), d: tanggal };
}

// ---------- jawaban yang diterima siswa ----------
const LS_JAWAB = "sulu_jawaban_v1";
export const KUNCI_JAWABAN = "proposal_jawaban";
const bacaLs = <T,>(k: string, kosong: T): T => { try { return (JSON.parse(localStorage.getItem(k) ?? "null") as T) ?? kosong; } catch { return kosong; } };
const satukan = (a: Jawaban[]): Jawaban[] => [...new Map(a.filter((x) => x?.j === "jawab").map((x) => [x.id, x])).values()].sort((x, y) => (x.d < y.d ? 1 : -1)).slice(0, 40);

export async function bacaJawaban(userId: string | null): Promise<Jawaban[]> {
  const lokal = bacaLs<Jawaban[]>(LS_JAWAB, []);
  if (!userId) return satukan(lokal);
  const r = await bacaFase("phase_5_action_plan", userId);
  const akun = ((r.data?.data ?? {}) as Record<string, unknown>)[KUNCI_JAWABAN];
  return satukan([...lokal, ...(Array.isArray(akun) ? (akun as Jawaban[]) : [])]);
}
/** Disimpan di perangkat dulu (tautan sering terbuka di peramban yang belum masuk akun), lalu ikut ke akun bila ada. */
export async function simpanJawaban(j: Jawaban, userId: string | null): Promise<boolean> {
  try { localStorage.setItem(LS_JAWAB, JSON.stringify(satukan([j, ...bacaLs<Jawaban[]>(LS_JAWAB, [])]))); } catch { if (!userId) return false; }
  return userId ? selaraskanJawaban(userId) : true;
}
/** Jawaban di perangkat dipindahkan ke akun. Isian lain di Rencana Aksi tidak disentuh; bila akun gagal dibaca, tidak menulis. */
export async function selaraskanJawaban(userId: string): Promise<boolean> {
  const lokal = bacaLs<Jawaban[]>(LS_JAWAB, []);
  if (!lokal.length) return true;
  const r = await bacaFase("phase_5_action_plan", userId);
  if (r.error) return false;
  const kini = (bacaDraf("phase_5_action_plan", userId) ?? r.data?.data ?? {}) as Record<string, unknown>;
  const lama = Array.isArray(kini[KUNCI_JAWABAN]) ? (kini[KUNCI_JAWABAN] as Jawaban[]) : [];
  const gabung = satukan([...lokal, ...lama]);
  if (gabung.length === lama.length && gabung.every((x) => lama.some((y) => y.id === x.id))) return true;
  const { error } = await simpanFase("phase_5_action_plan", userId, { ...kini, [KUNCI_JAWABAN]: gabung });
  return !error;
}

// ---------- catatan Guru BK, di perangkat guru sendiri ----------
export interface SiswaBerbagi { k: KirimanLembar; diterima: string; jawab?: Jawaban; kabar: string[]; catatan?: string; selesai?: boolean }
export interface CatatanKelas { id: string; tgl: string; momen: string; rombel: string; hadir: number; menulis: number; bicara: number; menit: number; tema: string[]; catatan: string }
export interface BukuGuru { v: 1; sekolah: string; nama: string; siswa: SiswaBerbagi[]; kelas: CatatanKelas[] }
const LS_GURU = "sulu_buku_guru_v1";
export const BUKU_KOSONG: BukuGuru = { v: 1, sekolah: "", nama: "", siswa: [], kelas: [] };
export const bacaBuku = (): BukuGuru => ({ ...BUKU_KOSONG, ...bacaLs<Partial<BukuGuru>>(LS_GURU, {}) });
export const tulisBuku = (b: BukuGuru): boolean => { try { localStorage.setItem(LS_GURU, JSON.stringify(b)); return true; } catch { return false; } };
export const gabungBuku = (a: BukuGuru, b: Partial<BukuGuru>): BukuGuru => ({
  v: 1, sekolah: a.sekolah || b.sekolah || "", nama: a.nama || b.nama || "",
  siswa: [...new Map([...(b.siswa ?? []), ...a.siswa].filter((s) => s?.k?.id).map((s) => [s.k.id, s])).values()],
  kelas: [...new Map([...(b.kelas ?? []), ...a.kelas].filter((s) => s?.id).map((s) => [s.id, s])).values()],
});
/** Kabar ditanyakan sepekan dan sebulan sesudah guru menjawab (kembali lewat Guru BK, disetujui 27 Jul 2026). */
export const JEDA_KABAR = [7, 30];
export function kabarBerikut(s: SiswaBerbagi, tambah: (d: string, n: number) => string): string | null {
  if (!s.jawab || s.selesai || s.kabar.length >= JEDA_KABAR.length) return null;
  return tambah(s.jawab.d, JEDA_KABAR[s.kabar.length]);
}

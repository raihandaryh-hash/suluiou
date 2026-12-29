// Kisahku: menyusun bab dari semua yang sudah dikerjakan siswa di Sulu, dan menentukan langkah berikutnya. Tanpa AI.
import { daftarAkun } from "@/lib/daftarAkun";
import { T_, bukaApa, kemasApa, type Jawaban } from "@/lib/lingkar";
import { baris, selesai, type Kebaikan } from "@/lib/obor";
import { idePeduli, pendek, type Peduli } from "@/lib/seratus";
import { SUKA, WAJAH } from "@/data/seratusContent";
import { CARA, HADANG, LALU, TEKS_KISAH as T, type IdCara, type IdHadang, type IdLalu } from "@/data/kisahContent";

export interface Panggilan { v: 1; j: "panggil"; id: string; s: string; n: string; l: string; c: string; t: string; r: IdHadang;
  /** Pemanggil ikut menemani pertama kalinya. */
  m?: 1;
  /** Penutup dengan kalimat pemanggil sendiri. */
  y?: string }
export type HasilHadang = "tembus" | "sebagian" | "belum" | "besar";
export type Lalu = { id: string; d: string; j: "lalu"; r: IdLalu; c: IdCara[];
  /** Kalimatnya sendiri; kosong berarti memakai susunan Sulu. */
  t?: string };
export type Untuk = { id: "untuk"; d: string; j: "untuk"; t: string };
export type Hadang = { id: string; d: string; j: "hadang"; r: IdHadang; g: number; t: string; hasil?: HasilHadang; cerita?: string; selesai?: string; dari?: Panggilan };
export type Catatan = Lalu | Untuk | Hadang | Peduli;

export const KUNCI_KISAH = "kisah";
const sah = (x: Catatan) => (x.j === "lalu" ? x.r in LALU && Array.isArray(x.c) : x.j === "untuk" ? Boolean(x.t) : x.j === "peduli" ? (x.w === "lain" ? Boolean(x.o) : x.w in WAJAH) && x.s in SUKA : x.j === "hadang" && x.r in HADANG && Boolean(x.t));
const daftar = daftarAkun<Catatan>("sulu_kisah_v1", KUNCI_KISAH, (a) => a.filter(sah).sort((x, y) => (x.d < y.d ? -1 : x.d > y.d ? 1 : 0)).slice(-200));
export const bacaKisah = daftar.baca, simpanKisah = daftar.simpan, hapusKisah = daftar.hapus, selaraskanKisah = daftar.selaraskan;

export const lalu = (K: Catatan[]) => K.filter((x): x is Lalu => x.j === "lalu");
export const hadang = (K: Catatan[]) => K.filter((x): x is Hadang => x.j === "hadang");
export const peduli = (K: Catatan[]) => K.filter((x): x is Peduli => x.j === "peduli");
const huruf = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
export const aktif = (K: Catatan[]) => hadang(K).filter((x) => !x.hasil).at(-1);
export const untuk = (K: Catatan[]) => K.find((x): x is Untuk => x.j === "untuk")?.t ?? "";

/** Tingkat berikutnya untuk satu halangan: naik bila tembus, tetap bila sebagian atau butuh bantuan, turun bila belum. -1 = langkah terberat sudah dilewati. */
export function tingkat(K: Catatan[], r: IdHadang): number {
  const x = hadang(K).filter((h) => h.r === r && h.hasil).at(-1);
  if (!x) return 0;
  if (x.hasil === "tembus") return x.g >= 3 ? -1 : x.g + 1;
  return x.hasil === "belum" ? Math.max(0, x.g - 1) : x.g;
}
export const kekuatan = (K: Catatan[]) => [...new Set(lalu(K).flatMap((x) => x.c).filter((c) => c in CARA).map((c) => CARA[c].kuat))];
/** Bekal untuk Jalan Bakti. Kesulitannya sendiri tidak ikut, hanya kekuatan yang terbentuk darinya. */
export const bekalKisah = (K: Catatan[]) => kekuatan(K).slice(0, 3).map((k) => `${k[0].toUpperCase()}${k.slice(1)}, terbentuk dari yang pernah aku lewati`);

type Mentah = { j: Record<string, unknown>; r: Record<string, unknown> };
export type IdBab = keyof typeof T.bab;
export interface Bab { id: IdBab; baris: string[] }
export const TUJUAN: Partial<Record<IdBab, string>> = { obor: "/obor", kata: "/kenali-dirimu#cermin", jalan: "/jalan-bakti", usik: "/seratus" };
const t_ = (v: unknown) => (typeof v === "string" ? v.trim() : "");
/** Bab-bab dari yang sungguh terjadi, menurut urutan cerita. Bab yang belum berisi tidak disebut. */
export function susunBab(m: Mentah, K: Catatan[]): Bab[] {
  const a = (m.j.alur ?? {}) as Record<string, unknown>, J = (m.r.proposal_jawaban ?? []) as Jawaban[], O = (m.r.obor ?? []) as Kebaikan[];
  const inti = (a.jalan as { inti?: { judul?: string } } | null)?.inti?.judul, coba = (Array.isArray(a.riwayat) ? a.riwayat : []) as Array<{ langkah?: string; cerita?: string }>;
  // Sebelum tanda baris baru: kalimat Sulu. Sesudahnya: kata siswa sendiri.
  const B: Record<IdBab, string[]> = {
    lalu: lalu(K).map((x) => t_(x.t) || T.bekal(LALU[x.r].saat, x.c.filter((c) => c in CARA).map((c) => CARA[c].laku))),
    untuk: [untuk(K)],
    usik: peduli(K).map((x) => `${huruf(pendek(x))}${x.t ? ` di ${x.t}` : ""}.\n${x.k || idePeduli(x.w, x.s)[0]}`),
    hadang: hadang(K).filter((x) => x.hasil).map((x) => `${x.t}.\n${T.hasil[x.hasil!]}.${x.cerita ? ` ${x.cerita}` : ""}`),
    obor: selesai(O).map(baris),
    kata: [...hadang(K).filter((x) => x.dari).map((x) => `${x.dari!.n}: ${[x.dari!.l, x.dari!.c].filter(Boolean).join(". ")}`), ...J.filter((x) => t_(x.k) || x.a?.length).map((x) => `${x.n || "Orang terdekat"}: ${[(x.a ?? []).join(", "), t_(x.k)].filter(Boolean).join(". ")}`)],
    jalan: [t_(a.rumusan) || t_(inti), ...coba.map((x) => [t_(x.langkah), t_(x.cerita)].filter(Boolean).join(". "))],
  };
  return (Object.keys(T.bab) as IdBab[]).map((id) => ({ id, baris: [...new Set(B[id].map((x) => x.replace(/\.\.+/g, ".")).filter(Boolean))].slice(-8) })).filter((x) => x.baris.length);
}
/** Yang belum ada babnya, menurut urutan cerita. Sesudah semuanya terisi, selalu ada yang berikutnya untuk dihadapi. */
export function berikut(B: Bab[], K: Catatan[]): IdBab[] {
  const ada = new Set(B.map((x) => x.id)), kurang = (["lalu", "untuk", "usik", "hadang", "obor", "kata", "jalan"] as IdBab[]).filter((x) => !ada.has(x));
  return [...kurang, ...(["hadang", "obor", "usik", "jalan", "kata", "lalu", "untuk"] as IdBab[]).filter((x) => ada.has(x))];
}
/** Banyaknya hal yang sungguh dikerjakan: halangan yang dihadapi, orang yang dibantu, dan langkah Jalan Bakti yang dicoba. */
export function hitungKerja(m: Mentah, K: Catatan[]): number {
  const r = (m.j.alur as { riwayat?: unknown[] } | undefined)?.riwayat;
  return hadang(K).filter((x) => x.hasil).length + selesai((m.r.obor ?? []) as Kebaikan[]).length + (Array.isArray(r) ? r.length : 0);
}
export const kemasPanggilan = (p: Panggilan) => kemasApa(p);
export async function bukaPanggilan(s: string): Promise<Panggilan | null> {
  const x = await bukaApa(s);
  if (x?.v !== 1 || x.j !== "panggil") return null;
  const p: Panggilan = { v: 1, j: "panggil", id: T_(x.id, 24), s: T_(x.s, 40), n: T_(x.n, 40), l: T_(x.l, 160), c: T_(x.c, 300), t: T_(x.t, 200), r: typeof x.r === "string" && x.r in HADANG ? (x.r as IdHadang) : "arah", ...(x.m === 1 ? { m: 1 as const } : {}), ...(T_(x.y, 300) ? { y: T_(x.y, 300) } : {}) };
  return p.id && p.n && p.t ? p : null;
}

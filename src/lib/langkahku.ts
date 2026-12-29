// Membaca keadaan siswa dari semua catatannya, lalu memilih SATU langkah. Deterministik: urutan daftar adalah urutan kepentingannya.
// Janji kepada orang lain didahulukan, lalu yang sedang berjalan, lalu yang belum dimulai. Yang belum punya jejak apa pun mendapat null dan melihat beranda biasa.
import { PERTEMUAN } from "@/data/kakakContent";
import { LANGKAHKU, TEKS_LANGKAHKU as T, type IdLangkah } from "@/data/langkahkuContent";
import type { Hal } from "@/lib/hal";
import type { BukuKakak } from "@/lib/kakak";
import { janji } from "@/lib/kampungku";
import { aktif, peduli, type Catatan } from "@/lib/kisah";
import { KUNCI_JAWABAN, kabarBerikut, type BukuGuru, type Jawaban } from "@/lib/lingkar";
import type { Kebaikan } from "@/lib/obor";
import { hariTandai, keadaan30, tambahHari, type Isian } from "@/lib/rencana30";
import { susunTangga } from "@/lib/tangga";
type Rekam = Record<string, unknown>;
export interface Langkahku { id: IdLangkah; sapa: string; apa: string; kenapa: string; ke: string; tombol: string }
export interface Bacaan { utama: Langkahku; lain: Langkahku[]; lama: boolean; anda: boolean; cerita: boolean }
export interface Bahan { m: { a: Rekam; b: Rekam; j: Rekam; r: Rekam }; kini: string; hal?: Hal | null; desa?: boolean; guru?: BukuGuru | null; kakak?: BukuKakak | null }
const teks = (x: unknown) => (typeof x === "string" ? x.trim() : ""), besar = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const buat = (id: IdLangkah, apa = ""): Langkahku => ({ id, apa, ...LANGKAHKU[id] });
export function bacaLangkah({ m, kini, hal, desa, guru, kakak }: Bahan): Bacaan | null {
  const f = m.r as Isian, K = (m.r.kisah ?? []) as Catatan[], O = (m.r.obor ?? []) as Kebaikan[], J = (m.r[KUNCI_JAWABAN] ?? []) as Jawaban[], alur = (m.j.alur ?? {}) as Rekam, o: Langkahku[] = [];
  const h = aktif(K), b = O.find((x) => !x.hasil), p = janji(K, O), t = susunTangga(f, kini), k = keadaan30(f, kini), apa30 = besar(teks(f.r30_apa));
  const ragu = J.filter((x) => !x.m && x.s !== "dukung" && x.d >= tambahHari(kini, -14)).at(-1);
  // Tantangan dan balasan orang tua tidak dikutip di beranda: HP-nya bisa dipakai bersama.
  if (h) o.push(buat("hadang"));
  if (b) o.push(buat("obor", b.siapa ? `${b.siapa}: ${b.aksi}` : b.aksi));
  if (p) o.push(buat("janji", p.k));
  if (ragu) o.push(buat("balasan"));
  if (k && !k.tamat && k.kini?.keadaan === "kini") o.push(k.lewat >= 3 ? buat("jatuh", apa30) : { ...buat("hari", apa30), ...(k.jumlah ? { kenapa: `${T.sudahKali(k.jumlah)} ${LANGKAHKU.hari.kenapa}` } : {}) });
  if (k && !k.tamat && k.jumlah >= 15 && t?.kini && !t.kini.bukti) o.unshift(buat("bukti", t.kini.bangun));
  if (k?.tamat) o.push(buat("tamat", t?.kini?.bangun ?? apa30));
  if (hal) o.push(buat("hal", hal.h));
  if (t?.kini && !k) o.push(buat("mulai30", t.kini.bangun));
  const pilih = Array.isArray(m.b.selected) && m.b.selected.length > 0, kenal = Object.values(m.a).filter((x) => teks(x).length > 2).length >= 2 || Object.keys((m.b.pengalaman ?? {}) as Rekam).length > 3, usik = peduli(K).length > 0 || teks(alur.lihat).length > 2;
  if (!t && kenal && usik) o.push(buat("tangga"));
  if (pilih && !k) o.push(buat("bekal", teks(m.b.step).split("\n")[0]));
  if (kenal && !usik) o.push(buat("bantu"));
  if (usik && !kenal) o.push(buat("diri"));
  if (desa && !usik) o.push(buat("kampung"));
  const anda: Langkahku[] = [];
  const tunggu = (guru?.siswa ?? []).filter((s) => { const d = kabarBerikut(s, tambahHari); return d !== null && d <= kini; });
  if (tunggu.length) anda.push(buat("murid", T.muridHal(tunggu.length, tunggu[0].k.n || "Seorang murid")));
  const temu = kakak ? PERTEMUAN.findIndex((x) => !kakak.catat[x.id]) : -1;
  if (temu >= 0) anda.push(buat("kelas", T.kelasHal(temu + 1, PERTEMUAN[temu].judul)));
  const semua = [...anda, ...o]; if (!semua.length) return null;
  const [utama, ...sisa] = semua, lain = sisa.filter((x, i, a) => x.ke.split("#")[0] !== utama.ke.split("#")[0] && a.findIndex((y) => y.ke === x.ke) === i).slice(0, 2);
  const akhir = [...K.map((x) => ("selesai" in x && x.selesai) || x.d), ...O.map((x) => x.selesai ?? x.d), ...hariTandai(f), hal?.t ?? "", ...Object.values(kakak?.catat ?? {}).map((x) => x.d)].filter((d) => /^\d{4}-\d{2}-\d{2}/.test(d)).sort().at(-1);
  return { utama, lain, lama: Boolean(akhir && akhir.slice(0, 10) < tambahHari(kini, -21)), anda: anda.length > 0, cerita: Boolean(t) };
}
/** Pukul 23 sampai 3 pagi. */
export const larut = (jam: number) => jam >= 23 || jam < 4;
/** Apakah perangkat ini pernah dipakai mengisi sesuatu; menentukan apakah beranda menunggu bacaan atau langsung menyambut orang baru. */
const JEJAK = ["sulu_phase2a", "sulu_phase2b", "jalan_bakti_v1", "sulu_phase5_action_plan", "sulu_obor_v1", "sulu_kisah_v1", "sulu_hal", "sulu_seratus", "sulu_kakak_v1", "sulu_buku_guru_v1"];
export const pernahDiSini = () => { try { return JEJAK.some((k) => localStorage.getItem(k)); } catch { return false; } };

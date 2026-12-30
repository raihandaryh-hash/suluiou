// Bab mana yang sudah dijalani dibaca dari perbuatan yang memang tercatat di bagian lain Sulu. Tidak ada catatan nilai tersendiri.
import { URUTAN_BAB, type Aku, type IdBab } from "@/data/menaraContent";
import { bacaKakak } from "@/lib/kakak";
import { hariTandai, type Isian } from "@/lib/rencana30";
const LS_AKU = "sulu_aku", LS_JEJAK = "sulu_jejak_menara";
const baca = <X>(k: string, b: X): X => { try { return (JSON.parse(localStorage.getItem(k) ?? "null") as X | null) ?? b; } catch { return b; } };
export const bacaAku = (): Aku | null => { const x = baca<string | null>(LS_AKU, null); return x && x in URUTAN_BAB ? (x as Aku) : null; };
export const simpanAku = (a: Aku) => { try { localStorage.setItem(LS_AKU, JSON.stringify(a)); } catch { /* berlaku selama halaman terbuka */ } };
interface Jejak { dengar: string[]; tanda: IdBab[] }
export const bacaJejak = (): Jejak => { const x = baca<Partial<Jejak>>(LS_JEJAK, {}); return { dengar: Array.isArray(x.dengar) ? x.dengar : [], tanda: Array.isArray(x.tanda) ? x.tanda : [] }; };
const tulis = (j: Jejak) => { try { localStorage.setItem(LS_JEJAK, JSON.stringify(j)); } catch { /* abaikan */ } return j; };
export const catatDengar = (w: string) => { const j = bacaJejak(); return j.dengar.includes(w) ? j : tulis({ ...j, dengar: [...j.dengar, w] }); };
export const catatTanda = (b: IdBab) => { const j = bacaJejak(); return j.tanda.includes(b) ? j : tulis({ ...j, tanda: [...j.tanda, b] }); };
const adaIsi = (x: unknown): number => (typeof x === "string" ? (x.trim().length > 2 ? 1 : 0) : x && typeof x === "object" ? Object.values(x).reduce((a: number, y) => a + adaIsi(y), 0) : 0);
export interface Keadaan { janji: number; kerja: number; kelasGerak: number }
export function babSelesai(k: Keadaan, j: Jejak = bacaJejak()): Set<IdBab> {
  const s = new Set<IdBab>(j.tanda), K = bacaKakak(), tambah = (b: IdBab, ya: boolean) => { if (ya) s.add(b); };
  s.add("datang"); tambah("dengar", j.dengar.length >= 3); tambah("kenali", adaIsi(baca<unknown>("sulu_phase2a", null)) >= 2); tambah("janji", k.janji > 0); tambah("kerja", k.kerja > 0); tambah("lagi", k.kerja > 1);
  tambah("kelas", Boolean(K)); tambah("temu", Boolean(K && Object.keys(K.catat).length)); tambah("gerak", k.kelasGerak > 0); tambah("rancang", adaIsi(baca<unknown>("sulu_phase5_action_plan", null)) > 0);
  tambah("jaga", hariTandai(baca<Isian>("sulu_phase5_action_plan", {})).length >= 7);
  return s;
}
/** Bab yang sedang berjalan: yang pertama belum selesai. Kosong bila semuanya sudah. */
export const babKini = (a: Aku, s: Set<IdBab>): IdBab | null => URUTAN_BAB[a].find((b) => !s.has(b)) ?? null;
/** Nyala suar dari 0 sampai 1. Datang saja belum menyalakan apa pun. */
export const nyalaSuar = (a: Aku, s: Set<IdBab>) => { const u = URUTAN_BAB[a].filter((b) => b !== "datang"); return u.filter((b) => s.has(b)).length / u.length; };

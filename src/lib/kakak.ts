// Catatan pendamping kelas. Semuanya tinggal di perangkatnya; server hanya mengenal kode kelas dan jumlah perbuatan.
import { PERTEMUAN } from "@/data/kakakContent";
import { WAJAH } from "@/data/seratusContent";
import type { Bangunan } from "@/lib/kampungBersama";
import { tgl } from "@/lib/bahanBK";

export interface CatatPertemuan { d: string; jam: number; hadir: number; c: string }
export interface BukuKakak { kode: string; nama: string; tempat: string; jumlah: number; catat: Record<string, CatatPertemuan> }
const LS = "sulu_kakak_v1";
export const bacaKakak = (): BukuKakak | null => { try { const x = JSON.parse(localStorage.getItem(LS) ?? "null") as BukuKakak | null; return x?.kode && x.catat ? x : null; } catch { return null; } };
export const tulisKakak = (x: BukuKakak | null): boolean => { try { if (x) localStorage.setItem(LS, JSON.stringify(x)); else localStorage.removeItem(LS); return true; } catch { return false; } };
export const jamTotal = (b: BukuKakak) => Math.round(Object.values(b.catat).reduce((a, x) => a + (Number(x.jam) || 0), 0) * 100) / 100;
/** Hanya memuat yang sungguh dicatat: jamnya tidak pernah ditaksir. */
export function laporanKakak(b: BukuKakak, B: Bangunan[] | null): string {
  const isi = PERTEMUAN.filter((p) => b.catat[p.id]).map((p) => ({ p, c: b.catat[p.id] })).sort((x, y) => x.c.d.localeCompare(y.c.d)); if (!isi.length) return "";
  const n = (B ?? []).reduce((a, x) => a + x.n, 0);
  return [`Laporan pendampingan kelas ${b.nama}${b.tempat ? `, ${b.tempat}` : ""}`, `${b.jumlah} anak, ${isi.length} dari ${PERTEMUAN.length} pertemuan, ${String(jamTotal(b)).replace(".", ",")} jam tatap muka`, "",
    ...isi.map(({ p, c }) => `${tgl(c.d, true)}: ${p.judul}. ${String(c.jam).replace(".", ",")} jam, ${c.hadir} anak hadir.${c.c.trim() ? ` ${c.c.trim()}` : ""}`),
    ...(n ? ["", `Yang dikerjakan anak-anak untuk orang di sekitarnya, menurut catatan mereka sendiri: ${n} kali.`, ...(B ?? []).map((x) => `- ${WAJAH[x.w].label}: ${x.n} kali`)] : [])].join("\n");
}

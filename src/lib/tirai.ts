// Hitungan di balik dua jebakan uang. Hasilnya tetap untuk pilihan yang sama, jadi bisa dibahas bersama di kelas.
import type { IdAlat, IdTrik } from "@/data/tiraiContent";
const LS = "sulu_trik";
export const bacaTrik = (): IdTrik[] => { try { const x = JSON.parse(localStorage.getItem(LS) ?? "[]") as unknown; return Array.isArray(x) ? (x as IdTrik[]) : []; } catch { return []; } };
/** Yang disimpan hanya nama triknya, di perangkat ini. Topik yang dibuka siswa tidak dicatat. */
export const catatTrik = (t: IdTrik): IdTrik[] => { const x = bacaTrik(); if (x.includes(t)) return x; const y = [...x, t]; try { localStorage.setItem(LS, JSON.stringify(y)); } catch { /* berlaku selama halaman terbuka */ } return y; };
export const MODAL = 100, PASANG = 5, KEMBALI = 0.95, PELUANG = 0.1, MALAM = [0, 1, 3, 7, 14, 30];
const acak = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Saldo 100 orang (ribu rupiah) pada malam-malam di MALAM. Baris ke-0 = sebelum mulai. */
export function mainkan(alat: ReadonlySet<IdAlat>): number[][] {
  const r = acak(2026), S = Array<number>(100).fill(MODAL), H = [[...S]], dasar = 20 + (alat.has("hampir") ? 10 : 0) + (alat.has("rayakan") ? 8 : 0);
  for (let m = 1; m <= MALAM[MALAM.length - 1]; m++) { const awal = alat.has("awal"), p = awal && m === 1 ? PELUANG * 1.12 : PELUANG, putar = dasar + (awal && m > 1 ? 8 : 0); for (let i = 0; i < 100; i++) for (let k = 0; k < putar && S[i] >= PASANG; k++) { S[i] -= PASANG; if (r() < p) S[i] += (PASANG * KEMBALI) / PELUANG; } if (MALAM.includes(m)) H.push([...S]); }
  return H;
}
export const ringkas = (S: number[]) => ({ kas: S.reduce((a, b) => a + MODAL - b, 0), untung: S.filter((x) => x > MODAL).length, habis: S.filter((x) => x < PASANG).length, puncak: Math.max(...S) });
export const POTONG = 0.3, BUTUH = 700;
export type Langkah = "panjang" | "tutup";
/** Utang, yang dibayar dari dompet, dan untung para pemilik aplikasi (ribu rupiah). Tiap perpanjangan atau pelunasan memberi mereka 30 persen dari utangnya. Pokok aplikasi berikutnya cukup besar supaya sesudah dipotong menutup yang lama. */
export function pinjam(L: Langkah[]) { let utang = BUTUH / (1 - POTONG), bayar = 0, untung = 0; for (const l of L) { untung += utang * POTONG; if (l === "panjang") bayar += utang * POTONG; else utang /= 1 - POTONG; } return { utang: Math.round(utang), bayar: Math.round(bayar), untung: Math.round(untung) }; }
/** Ribuan rupiah menjadi tulisan yang enak dibaca. */
export const rupiah = (n: number) => { const r = Math.round(n); return r >= 1000 ? `Rp${(Math.round(r / 10) / 100).toLocaleString("id-ID")} juta` : `Rp${r.toLocaleString("id-ID")} ribu`; };

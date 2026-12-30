// Aturan dunia kampung. Murni dan deterministik: keadaan yang sama ditambah kejadian yang sama selalu menghasilkan dunia yang sama di semua HP.
// Bahan sengaja tidak cukup untuk semua orang sekaligus. Siapa yang didahulukan menentukan apa yang terbuka berikutnya, jadi tiap kelas punya kampungnya sendiri.
import type { Rupa } from "@/kampung/rupa";
import type { IdWajah } from "@/data/seratusContent";
import { JEMBATAN, ORANG, type T2 } from "./letak";
export type Bahan = "kayu" | "batu" | "buku" | "sayur" | "sampah" | "bibit" | "tiang";
export type IdTugas = "jembatan" | "sumur" | "baca" | "dapur" | "sungai" | "lampu" | "teduh";
export interface Barang { id: string; j: Bahan; x: number; z: number; oleh?: string }
export interface Bangun { id: string; r: Rupa; x: number; z: number }
export interface Dunia { hari: number; barang: Barang[]; isi: Record<IdTugas, number>; urut: IdTugas[]; bangun: Bangun[] }
const di = (w: IdWajah, x: number, z: number): T2 => [ORANG[w][0] + x, ORANG[w][1] + z];
/** `buka`: bahan yang muncul sesudah selesai, karena yang ditolong ikut bergerak. */
export const TUGAS: Record<IdTugas, { w: IdWajah; butuh: [Bahan, number]; di: T2; jadi: string; jadiDi?: T2; buka: Array<[Bahan, number, T2]> }> = {
  jembatan: { w: "korban", butuh: ["kayu", 4], di: [JEMBATAN[0], JEMBATAN[1] - 2.5], jadi: "", buka: [["batu", 3, [JEMBATAN[0] - 4.6, JEMBATAN[1] + 4.6]]] },
  sumur: { w: "air", butuh: ["batu", 4], di: di("air", 1.7, 0.7), jadi: "rupa_sumur", buka: [["buku", 2, di("air", 3.4, -0.6)]] },
  baca: { w: "lansia", butuh: ["buku", 4], di: di("lansia", 2.3, -0.4), jadi: "rupa_bacaan", buka: [["kayu", 2, di("lansia", 1, 1.4)]] },
  dapur: { w: "gizi", butuh: ["sayur", 3], di: di("gizi", -2.2, 0.3), jadi: "rupa_dapur", buka: [["bibit", 3, di("gizi", 1, 2.2)]] },
  sungai: { w: "jalanan", butuh: ["sampah", 5], di: [-8.4, 6.85], jadi: "rupa_pohon", jadiDi: [-6.5, 6.5], buka: [["sayur", 2, [-5.2, 7.2]]] },
  lampu: { w: "berhenti", butuh: ["tiang", 1], di: di("berhenti", -2.1, 0.5), jadi: "lampu", buka: [["kayu", 2, di("berhenti", -1, 2)]] },
  teduh: { w: "bencana", butuh: ["bibit", 3], di: di("bencana", -2.3, 0.9), jadi: "hasil_bencana1", buka: [["kayu", 3, di("bencana", 1.6, 1.4)]] },
};
export const URUTAN_TUGAS = Object.keys(TUGAS) as IdTugas[];
const AWAL: Array<[Bahan, number, T2]> = [["kayu", 2, [-14, -1.5]], ["kayu", 2, [2.6, -8.6]], ["kayu", 2, [11.6, 13.4]], ["batu", 2, [18.4, 0.9]], ["batu", 1, [8, -15.4]], ["buku", 2, [2, 7.6]], ["sayur", 2, [9.6, -5.6]], ["sayur", 1, [-9.4, -6.2]], ["sampah", 3, [-13.4, 8.1]], ["sampah", 2, [2.4, 11]], ["bibit", 2, [17.4, 8.6]], ["tiang", 1, [6.4, -16.4]]];
/** Yang tumbuh atau datang lagi tiap pagi. */
const PAGI: Array<[Bahan, number, T2]> = [["kayu", 2, [-14, -1.5]], ["kayu", 1, [2.6, -8.6]], ["batu", 1, [18.4, 0.9]], ["buku", 1, [2, 7.6]], ["sayur", 1, [9.6, -5.6]], ["sampah", 1, [-13.4, 8.1]], ["bibit", 1, [17.4, 8.6]]];
export const HARGA = 3, BATAS_BANGUN = 24;
const tebar = (L: Array<[Bahan, number, T2]>, awalan: string): Barang[] => L.flatMap(([j, n, [x, z]], a) => Array.from({ length: n }, (_, i) => ({ id: `${awalan}${a}${i}`, j, x: x + Math.cos(i * 2.2 + a) * 0.62 * Math.min(1, n - 1), z: z + Math.sin(i * 2.2 + a) * 0.62 * Math.min(1, n - 1) })));
export const duniaBaru = (): Dunia => ({ hari: 1, barang: tebar(AWAL, "a"), isi: Object.fromEntries(URUTAN_TUGAS.map((t) => [t, 0])) as Record<IdTugas, number>, urut: [], bangun: [] });
export type Kejadian = { k: "ambil"; id: string; p: string } | { k: "taruh"; id: string; p: string; x: number; z: number } | { k: "setor"; id: string; p: string; t: IdTugas } | { k: "bangun"; id: string; p: string; r: Rupa; x: number; z: number; pakai: string[] } | { k: "pagi"; h: number } | { k: "pergi"; p: string };
export const bawaan = (D: Dunia, p: string) => D.barang.find((b) => b.oleh === p) ?? null;
export const selesai = (D: Dunia, t: IdTugas) => D.isi[t] >= TUGAS[t].butuh[1];
const angkaSah = (x: number, z: number) => Number.isFinite(x) && Number.isFinite(z) && Math.hypot(x, z) < 23;
/** Kejadian yang tidak mungkin dibiarkan lewat tanpa mengubah apa pun, karena kirimannya datang dari HP orang lain. */
export function terap(D: Dunia, e: Kejadian): Dunia {
  const b = "id" in e ? D.barang.find((x) => x.id === e.id) : undefined, ganti = (f: Partial<Barang>) => ({ ...D, barang: D.barang.map((x) => (x === b ? { ...x, ...f } : x)) });
  switch (e.k) {
    case "ambil": return !b || (b.oleh && b.oleh <= e.p) || (bawaan(D, e.p) && b.oleh !== e.p) ? D : ganti({ oleh: e.p });
    case "taruh": return !b || b.oleh !== e.p || !angkaSah(e.x, e.z) ? D : ganti({ oleh: undefined, x: e.x, z: e.z });
    case "pergi": return { ...D, barang: D.barang.map((x) => (x.oleh === e.p ? { ...x, oleh: undefined } : x)) };
    case "setor": { const T = TUGAS[e.t]; if (!T || !b || b.oleh !== e.p || b.j !== T.butuh[0] || selesai(D, e.t)) return D; const isi = { ...D.isi, [e.t]: D.isi[e.t] + 1 }, tamat = isi[e.t] >= T.butuh[1]; return { ...D, isi, urut: tamat ? [...D.urut, e.t] : D.urut, barang: [...D.barang.filter((x) => x !== b), ...(tamat ? tebar(T.buka, `${e.t}-`) : [])] }; }
    case "bangun": { const P = new Set(e.pakai), kayu = D.barang.filter((x) => P.has(x.id) && x.j === "kayu"); return kayu.length !== HARGA || P.size !== HARGA || !angkaSah(e.x, e.z) || D.bangun.length >= BATAS_BANGUN || D.bangun.some((x) => x.id === e.id || Math.hypot(x.x - e.x, x.z - e.z) < 2) ? D : { ...D, barang: D.barang.filter((x) => !P.has(x.id)), bangun: [...D.bangun, { id: e.id, r: e.r, x: e.x, z: e.z }] }; }
    case "pagi": return e.h !== D.hari + 1 || D.hari > 60 ? D : { ...D, hari: e.h, barang: [...D.barang, ...tebar(PAGI, `h${e.h}-`).filter((x) => D.barang.filter((y) => y.j === x.j).length < 8)] };
  }
}
/** Kayu yang sudah dikumpulkan di satu tempat, termasuk yang sedang dibawa: cukup untuk membangun sesuatu. */
export function kayuDekat(D: Dunia, p: string, x: number, z: number): string[] { return D.barang.filter((b) => b.j === "kayu" && (b.oleh === p || (!b.oleh && Math.hypot(b.x - x, b.z - z) < 2.6))).sort((a, b) => Number(b.oleh === p) - Number(a.oleh === p) || a.id.localeCompare(b.id)).slice(0, HARGA).map((b) => b.id); }
export function rapikanDunia(x: unknown): Dunia | null { const D = x as Dunia; try { return D && Array.isArray(D.barang) && D.barang.length < 200 && Array.isArray(D.urut) && Array.isArray(D.bangun) && URUTAN_TUGAS.every((t) => Number.isInteger(D.isi[t])) && D.barang.every((b) => typeof b.id === "string" && angkaSah(b.x, b.z)) && D.bangun.every((b) => angkaSah(b.x, b.z)) ? D : null; } catch { return null; } }

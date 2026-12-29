// Arah juga tidak disimpan, karena halaman tujuannya bisa membocorkan keadaannya di HP yang dipakai bersama.
// Yang tersimpan hanya hasil pilihan terakhir, di perangkat ini saja. Keadaan yang ditunjuk siswa tidak pernah masuk ke sini.
import { KEADAAN, type IdKeadaan, type IdOrang } from "@/data/teduhContent";
export interface Bekal { p: string[]; o: IdOrang | ""; h: string; t: string; s?: 1 }
const LS = "sulu_teduh";
export const urutkan = (k: IdKeadaan[]): IdKeadaan[] => (Object.keys(KEADAAN) as IdKeadaan[]).filter((x) => k.includes(x));
/** Satu arah per keadaan, yang paling mendesak di depan, tanpa tujuan kembar. */
export const arahDari = (k: IdKeadaan[]): Array<[string, string]> => urutkan(k).map((x) => KEADAAN[x].arah).filter((a, i, s) => s.findIndex((b) => b[1] === a[1]) === i);
export const simpanBekal = (b: Bekal) => { try { localStorage.setItem(LS, JSON.stringify({ p: b.p, o: b.o, h: b.h, t: b.t, ...(b.s ? { s: 1 } : {}) })); return true; } catch { return false; } };
export const hapusBekal = () => { try { localStorage.removeItem(LS); } catch { /* abaikan */ } };
export function bacaBekal(): Bekal | null {
  try { const x = JSON.parse(localStorage.getItem(LS) ?? "null") as Bekal | null; return x && Array.isArray(x.p) && typeof x.h === "string" && x.h ? x : null; } catch { return null; }
}

import { HAL, type IdHal, type JawabHal } from "@/data/terlewatContent";
export type Temuan = Partial<Record<IdHal, JawabHal | "">>;
const KUNCI = "sulu_terlewat";
/** Yang sudah ditemukan siswa di perangkat ini. Kosong berarti sudah dibuka, belum dijawab. Tulisannya tidak disimpan di sini. */
export function bacaTemuan(): Temuan { try { const x = JSON.parse(localStorage.getItem(KUNCI) ?? "{}") as Record<string, unknown>; return Object.fromEntries(Object.entries(x).filter(([k, v]) => k in HAL && ["", "ada", "cek", "tidak"].includes(v as string))) as Temuan; } catch { return {}; } }
export function catatTemuan(id: IdHal, j: JawabHal | "" = ""): Temuan { const x = bacaTemuan(), y = { ...x, [id]: j || x[id] || "" }; try { localStorage.setItem(KUNCI, JSON.stringify(y)); } catch { /* tetap jalan tanpa simpanan */ } return y; }
export const jumlahTemuan = (x: Temuan) => Object.keys(x).length;
/** Kalimat orangnya untuk alur "orang yang kamu lihat". */
export const orangHal = (id: IdHal, t: string) => { const s = t.trim().replace(/\s+/g, " ").slice(0, 160); return s ? `${HAL[id].orang}. ${s}` : HAL[id].orang; };

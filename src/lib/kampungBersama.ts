// Kampung bersama: bangunan dari semua orang sedesa. Yang terkirim hanya daerah, orang yang ditolong (dari daftar), dan bendanya. Tanpa nama dan cerita.
import { supabase } from "@/integrations/supabase/client";
import { sidikHarian } from "@/lib/cahaya";
import { RUPA, type Rupa } from "@/kampung/rupa";
import { WAJAH, type IdWajah } from "@/data/seratusContent";
import { muatDesa, type Tempat } from "@/lib/seratus";

export interface Bangunan { w: IdWajah; rupa: Rupa; n: number }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const rpc = async (nama: string, isi: Record<string, unknown>) => { try { const r = await (supabase as any).rpc(nama, isi); return r?.error ? null : r?.data ?? null; } catch { return null; } };
/** Nomor urut desa di berkas datanya, mulai dari 1; 0 = satu kabupaten. */
export async function nomorDesa(t: Tempat): Promise<number> { if (!t.desa) return 0; const L = await muatDesa(t.kode); return L.findIndex((x) => x[0] === t.desa![0] && x[1] === t.desa![1]) + 1; }
export const rapikanBangunan = (r: unknown): Bangunan[] => (Array.isArray(r) ? r : []).map((x) => ({ w: x?.orang, rupa: x?.rupa, n: Number(x?.n) })).filter((x): x is Bangunan => x.w in WAJAH && (RUPA as readonly string[]).includes(x.rupa) && x.n > 0);
/** Per orang: benda yang paling banyak dibangun dan jumlah seluruh perbuatannya. */
export function ringkasBangunan(B: Bangunan[]): Bangunan[] { const m = new Map<IdWajah, Bangunan & { m: number }>(); for (const b of B) { const a = m.get(b.w); if (!a) m.set(b.w, { ...b, m: b.n }); else { a.n += b.n; if (b.n > a.m) { a.m = b.n; a.rupa = b.rupa; } } } return [...m.values()].map(({ w, rupa, n }) => ({ w, rupa, n })); }
/** null = belum bisa dibaca (server belum memasangnya atau sinyal putus). */
export async function lihatBersama(t: Tempat): Promise<Bangunan[] | null> { try { const r = await rpc("sulu_lihat_kampung", { p_kab: t.kode, p_desa: await nomorDesa(t) }); return Array.isArray(r) ? ringkasBangunan(rapikanBangunan(r)) : null; } catch { return null; } }
export async function bangunBersama(t: Tempat, w: IdWajah, rupa: Rupa): Promise<boolean> { try { return (await rpc("sulu_bangun", { p_kab: t.kode, p_desa: await nomorDesa(t), p_orang: w, p_rupa: rupa, p_sidik: sidikHarian() })) === true; } catch { return false; } }

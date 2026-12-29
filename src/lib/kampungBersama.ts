// Kampung bersama: bangunan dari semua orang sedesa. Yang terkirim hanya daerah, orang yang ditolong (dari daftar), dan bendanya. Tanpa nama dan cerita.
import { supabase } from "@/integrations/supabase/client";
import { sidikHarian } from "@/lib/cahaya";
import { RUPA, type Rupa } from "@/kampung/rupa";
import { WAJAH, type IdWajah } from "@/data/seratusContent";
import { muatDesa, type Tempat } from "@/lib/seratus";

export interface Bangunan { w: IdWajah; rupa: Rupa; n: number }
/** Kode kelas enam huruf dan angka, tanpa yang mirip (I, O, 0, 1). Dibuat di perangkat pendamping. */
const HURUF = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", LS_KELAS = "sulu_kelas_kampung";
export const kodeBaru = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => HURUF[x % 32]).join("");
export const kodeSah = (x: string | null | undefined): string => { const k = (x ?? "").trim().toUpperCase(); return /^[A-HJ-NP-Z2-9]{6}$/.test(k) ? k : ""; };
export const bacaKelas = () => { try { return kodeSah(localStorage.getItem(LS_KELAS)); } catch { return ""; } };
export const simpanKelas = (k: string) => { try { if (k) localStorage.setItem(LS_KELAS, k); else localStorage.removeItem(LS_KELAS); } catch { /* berlaku selama halaman terbuka */ } };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const rpc = async (nama: string, isi: Record<string, unknown>) => { try { const r = await (supabase as any).rpc(nama, isi); return r?.error ? null : r?.data ?? null; } catch { return null; } };
/** Nomor urut desa di berkas datanya, mulai dari 1; 0 = satu kabupaten. */
export async function nomorDesa(t: Tempat): Promise<number> { if (!t.desa) return 0; const L = await muatDesa(t.kode); return L.findIndex((x) => x[0] === t.desa![0] && x[1] === t.desa![1]) + 1; }
export const rapikanBangunan = (r: unknown): Bangunan[] => (Array.isArray(r) ? r : []).map((x) => ({ w: x?.orang, rupa: x?.rupa, n: Number(x?.n) })).filter((x): x is Bangunan => x.w in WAJAH && (RUPA as readonly string[]).includes(x.rupa) && x.n > 0);
/** Per orang: benda yang paling banyak dibangun dan jumlah seluruh perbuatannya. */
export function ringkasBangunan(B: Bangunan[]): Bangunan[] { const m = new Map<IdWajah, Bangunan & { m: number }>(); for (const b of B) { const a = m.get(b.w); if (!a) m.set(b.w, { ...b, m: b.n }); else { a.n += b.n; if (b.n > a.m) { a.m = b.n; a.rupa = b.rupa; } } } return [...m.values()].map(({ w, rupa, n }) => ({ w, rupa, n })); }
/** null = belum bisa dibaca (server belum memasangnya atau sinyal putus). */
export async function lihatBersama(t: Tempat): Promise<Bangunan[] | null> { try { const r = await rpc("sulu_lihat_kampung", { p_kab: t.kode, p_desa: await nomorDesa(t) }); return Array.isArray(r) ? ringkasBangunan(rapikanBangunan(r)) : null; } catch { return null; } }
export async function lihatKelas(kelas: string): Promise<{ isi: Bangunan[]; terakhir: string } | null> { const r = await rpc("sulu_lihat_kelas", { p_kelas: kelas }); return Array.isArray(r) ? { isi: ringkasBangunan(rapikanBangunan(r)), terakhir: r.map((x) => String(x?.terakhir ?? "")).sort().at(-1) ?? "" } : null; }
export async function bangunBersama(t: Tempat, w: IdWajah, rupa: Rupa, kelas = ""): Promise<boolean> { try { return (await rpc("sulu_bangun", { p_kab: t.kode, p_desa: await nomorDesa(t), p_orang: w, p_rupa: rupa, p_sidik: sidikHarian(), p_kelas: kelas || null })) === true; } catch { return false; } }

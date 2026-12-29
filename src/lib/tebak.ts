import { TEBAK } from "@/data/tebakContent";
const LS = "sulu_tebak";
export type Tebakan = Record<string, number>;
export const bacaTebak = (): Tebakan => { try { const x = JSON.parse(localStorage.getItem(LS) ?? "{}") as Tebakan; return Object.fromEntries(TEBAK.filter((t) => Number.isFinite(x?.[t.id])).map((t) => [t.id, Math.max(0, Math.min(100, Math.round(x[t.id])))])); } catch { return {}; } };
export const tulisTebak = (x: Tebakan) => { try { localStorage.setItem(LS, JSON.stringify(x)); } catch { /* berlaku selama halaman terbuka */ } };
/** Rata-rata selisih dari yang sudah ditebak, dibulatkan. */
export const rataMeleset = (x: Tebakan): number => { const a = TEBAK.filter((t) => t.id in x).map((t) => Math.abs(x[t.id] - t.n)); return a.length ? Math.round(a.reduce((p, q) => p + q, 0) / a.length) : 0; };

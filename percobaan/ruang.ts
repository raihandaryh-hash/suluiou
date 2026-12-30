// Saluran main bareng untuk halaman percobaan: ruang milik artifact bila ada, selain itu antartab di peramban yang sama.
import type { Kiriman, Ruang } from "@/dunia/ruang";
type Kamar = { emit: (t: string, d?: unknown) => Promise<void>; on: (t: string, f: (m: { data?: unknown; sameTab: boolean }) => void) => () => void; leave: () => Promise<void> };
type Claude = { use: (n: string) => Promise<{ join: (n: string) => Promise<Kamar> } | null> };
const POTONG = 2600;
window.sulu_ruang = async (kode, terima) => {
  const c = (window as unknown as { claude?: Claude }).claude, tunggu = <X,>(p: Promise<X>) => Promise.race([p, new Promise<null>((r) => setTimeout(() => r(null), 9000))]).catch(() => null), lobi = c?.use ? await tunggu(c.use("room")) : null, k = lobi ? await tunggu(lobi.join(`dunia-${kode.toLowerCase()}`)) : null;
  if (k) { // Satu kiriman paling banyak 4 KB, jadi keadaan dunia dikirim berpotong-potong.
    const P = new Map<string, string[]>(), lepas = k.on("dunia", (m) => { if (m.sameTab) return; const d = m.data as { i: string; n: number; dari: number; t: string }; if (!d || typeof d.t !== "string" || !(d.dari > 0 && d.dari < 12)) return; const a = P.get(d.i) ?? []; a[d.n] = d.t; P.set(d.i, a); if (a.filter((x) => x !== undefined).length === d.dari) { P.delete(d.i); try { terima(JSON.parse(a.join("")) as Kiriman); } catch { /* kiriman rusak dilewati */ } } });
    const r: Ruang = { kirim: (x) => { const s = JSON.stringify(x), n = Math.ceil(s.length / POTONG), i = Math.random().toString(36).slice(2); for (let j = 0; j < n; j++) void k.emit("dunia", { i, n: j, dari: n, t: s.slice(j * POTONG, (j + 1) * POTONG) }).catch(() => {}); }, tutup: () => { lepas(); void k.leave().catch(() => {}); } }; return r;
  }
  if (typeof BroadcastChannel === "undefined") return null; const b = new BroadcastChannel(`dunia-${kode}`); b.onmessage = (e) => terima(e.data as Kiriman); return { kirim: (x) => b.postMessage(x), tutup: () => b.close() };
};

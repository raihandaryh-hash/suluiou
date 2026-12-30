// Main bareng: siapa saja yang membuka kampung dengan kode yang sama berjalan di dunia yang sama.
// Yang dikirim hanya letak, warna baju, julukan dari daftar, dan pilihan dari daftar. Tidak ada tulisan bebas, tidak ada nama asli, tidak ada yang disimpan di server.
import { supabase } from "@/integrations/supabase/client";
import type { Dunia, Kejadian } from "./aturan";
export interface Pemain { id: string; x: number; z: number; a: number; b: number; h: number; j: number; v: number; w: number; u?: number }
export type Kiriman = { s: "di"; p: Pemain } | { s: "aksi"; e: Kejadian } | { s: "minta"; dari: string } | { s: "isi"; ke: string; D: Dunia } | { s: "pergi"; id: string };
export interface Ruang { kirim: (k: Kiriman) => void; tutup: () => void }
type Jembatan = (kode: string, terima: (k: Kiriman) => void) => Promise<Ruang | null>;
/** Halaman percobaan memasang salurannya sendiri di sini. */
declare global { interface Window { sulu_ruang?: Jembatan } }
export async function masukRuang(kode: string, terima: (k: Kiriman) => void): Promise<Ruang | null> {
  if (window.sulu_ruang) return window.sulu_ruang(kode, terima);
  try {
    const c = supabase.channel(`dunia:${kode}`, { config: { broadcast: { self: false } } }); c.on("broadcast", { event: "k" }, ({ payload }) => terima(payload as Kiriman));
    const ya = await new Promise<boolean>((r) => { const j = window.setTimeout(() => r(false), 9000); c.subscribe((s) => { if (s === "SUBSCRIBED") { window.clearTimeout(j); r(true); } else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") { window.clearTimeout(j); r(false); } }); }); if (!ya) { void supabase.removeChannel(c); return null; }
    return { kirim: (k) => { void c.send({ type: "broadcast", event: "k", payload: k }); }, tutup: () => { void supabase.removeChannel(c); } };
  } catch { return null; }
}

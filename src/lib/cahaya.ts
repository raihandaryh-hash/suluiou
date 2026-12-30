// Peta cahaya: perbuatan yang sudah dikerjakan, dari semua orang, tanpa nama dan tanpa tulisan bebas.
// Bila server belum memasangnya, cahaya sendiri tetap tersimpan dan tampil di perangkat ini.
import { supabase } from "@/integrations/supabase/client";
import { BERAT } from "@/data/oborContent";
import { HADANG } from "@/data/kisahContent";

export type Jenis = "obor" | "tantangan";
export interface Cahaya { kab: string; jenis: Jenis; apa: string; n: number; akhir: string; aku?: boolean }
const LS = "sulu_cahaya_v1", LS_SIDIK = "sulu_cahaya_sidik";
export const dikenal = (j: string, a: string): j is Jenis => (j === "obor" && a in BERAT) || (j === "tantangan" && a in HADANG);
export const kalimat = (c: Pick<Cahaya, "jenis" | "apa">) => (c.jenis === "obor" ? `membantu orang yang ${BERAT[c.apa as keyof typeof BERAT].masalah}` : `menghadapi hal yang berat: ${HADANG[c.apa as keyof typeof HADANG].label.toLowerCase()}`);

const hari = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
export function sidikHarian(): string {
  try {
    const a = JSON.parse(localStorage.getItem(LS_SIDIK) ?? "null") as { h: string; s: string } | null;
    if (a?.h === hari()) return a.s;
    const s = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(LS_SIDIK, JSON.stringify({ h: hari(), s }));
    return s;
  } catch { return "tanpa-sidik"; }
}
export const milikku = (): Cahaya[] => { try { return (JSON.parse(localStorage.getItem(LS) ?? "[]") as Cahaya[]).filter((x) => dikenal(x.jenis, x.apa)); } catch { return []; } };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const rpc = async (nama: string, isi?: Record<string, unknown>) => { try { const r = await (supabase as any).rpc(nama, isi); return r?.error ? null : r?.data ?? null; } catch { return null; } };
export async function nyalakan(kab: string, jenis: Jenis, apa: string): Promise<boolean> {
  if (!dikenal(jenis, apa) || !/^[1-9]\d{3}$/.test(kab)) return false;
  const K = milikku(); if (!K.some((x) => x.kab === kab && x.jenis === jenis && x.apa === apa && x.akhir === hari())) { try { localStorage.setItem(LS, JSON.stringify([...K, { kab, jenis, apa, n: 1, akhir: hari() }].slice(-200))); } catch { /* tetap dikirim */ } }
  return (await rpc("sulu_nyalakan", { p_kab: kab, p_jenis: jenis, p_apa: apa, p_sidik: sidikHarian() })) === true;
}
/** `bersama` false bila peta bersama belum bisa dibaca, sehingga yang tampil hanya milik sendiri. */
export async function lihat(): Promise<{ C: Cahaya[]; bersama: boolean }> {
  const r = await rpc("sulu_lihat_cahaya"), M = milikku();
  if (!Array.isArray(r)) return { C: M.map((x) => ({ ...x, aku: true })), bersama: false };
  return { C: (r as Cahaya[]).filter((x) => dikenal(x.jenis, x.apa)).map((x) => ({ ...x, n: Number(x.n), aku: M.some((m) => m.kab === x.kab && m.jenis === x.jenis && m.apa === x.apa) })), bersama: true };
}

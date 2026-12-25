// Bantuan untuk penulis yang sedang berat atau dalam bahaya. Yang menilai adalah server, dari maksud tulisannya
// (supabase/functions/_shared/distressKlasifikasi.ts). Daftar kata di perangkat hanya cadangan saat server tidak terjangkau.
import { periksaDistressNilai, type TingkatDistress } from '@/lib/distress';

const tingkatDari = (x: unknown): TingkatDistress => (x === 'bahaya_langsung' ? 'bahaya_langsung' : 'tanda_berat');

/** Jawaban server yang hanya berisi pertolongan, tanpa hasil lain. */
export function hanyaPertolongan(data: unknown): TingkatDistress | null {
  const d = data as { distress?: unknown; tingkat?: unknown } | null | undefined;
  return d?.distress ? tingkatDari(d.tingkat) : null;
}

/** Tanda dari server bahwa pertolongan perlu tampil di samping jawaban. */
export function pertolonganDari(data: unknown): TingkatDistress | null {
  const p = (data as { pertolongan?: unknown } | null | undefined)?.pertolongan;
  return p === 'bahaya_langsung' || p === 'tanda_berat' ? p : null;
}

/** Server tidak terjangkau: daftar kata di perangkat dipakai supaya orang yang butuh bantuan tetap melihatnya. */
export const pertolonganCadangan = (...tulisan: unknown[]): TingkatDistress | null => periksaDistressNilai(...tulisan).tingkat;

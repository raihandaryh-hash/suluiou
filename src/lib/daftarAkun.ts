// Daftar kecil yang tersimpan di perangkat dulu, lalu ikut ke akun bila ada (di baris Rencana Aksi, tanpa tabel baru).
// Dipakai jawaban orang terdekat (lingkar.ts) dan kebaikan yang sudah dikerjakan (obor.ts).
import { bacaDraf, bacaFase, simpanFase } from "@/lib/perangkat";

export const bacaLs = <T,>(k: string, kosong: T): T => { try { return (JSON.parse(localStorage.getItem(k) ?? "null") as T) ?? kosong; } catch { return kosong; } };
export const tulisLs = (k: string, v: unknown): boolean => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

export function daftarAkun<T extends { id: string }>(ls: string, kunci: string, rapikan: (a: T[]) => T[]) {
  // Yang di perangkat ditulis terakhir, jadi menang atas salinan akun.
  const satukan = (akun: T[], lokal: T[]) => rapikan([...new Map([...akun, ...lokal].filter((x) => x?.id).map((x) => [x.id, x])).values()]);
  const dariAkun = (r: Record<string, unknown>): T[] => (Array.isArray(r[kunci]) ? (r[kunci] as T[]) : []);
  async function baca(userId: string | null): Promise<T[]> {
    const lokal = bacaLs<T[]>(ls, []);
    if (!userId) return satukan([], lokal);
    const r = await bacaFase("phase_5_action_plan", userId);
    return satukan(dariAkun((r.data?.data ?? {}) as Record<string, unknown>), lokal);
  }
  /** Yang di perangkat dipindahkan ke akun. Isian lain tidak disentuh; bila akun gagal dibaca, tidak menulis. */
  async function selaraskan(userId: string): Promise<boolean> {
    const lokal = bacaLs<T[]>(ls, []);
    if (!lokal.length) return true;
    const r = await bacaFase("phase_5_action_plan", userId);
    if (r.error) return false;
    const kini = (bacaDraf("phase_5_action_plan", userId) ?? r.data?.data ?? {}) as Record<string, unknown>;
    const lama = dariAkun(kini), gabung = satukan(lama, lokal);
    if (JSON.stringify(rapikan(lama)) !== JSON.stringify(gabung)) {
      const { error } = await simpanFase("phase_5_action_plan", userId, { ...kini, [kunci]: gabung });
      if (error) return false;
    }
    // Sudah pindah ke akun: dihapus dari perangkat, supaya tidak ikut ke akun orang berikutnya di HP atau komputer bersama.
    try { localStorage.removeItem(ls); } catch { /* dibersihkan pada kunjungan berikutnya */ }
    return true;
  }
  async function simpan(x: T, userId: string | null): Promise<boolean> {
    const ok = tulisLs(ls, satukan(bacaLs<T[]>(ls, []), [x]));
    return userId ? selaraskan(userId) : ok;
  }
  /** Menghapus di perangkat dan di akun. Isian yang ditulis pemiliknya selalu boleh ia buang. */
  async function hapus(id: string, userId: string | null): Promise<boolean> {
    const sisa = (a: T[]) => a.filter((x) => x.id !== id);
    const ok = tulisLs(ls, sisa(bacaLs<T[]>(ls, [])));
    if (!userId) return ok;
    const r = await bacaFase("phase_5_action_plan", userId);
    if (r.error) return false;
    const kini = (bacaDraf("phase_5_action_plan", userId) ?? r.data?.data ?? {}) as Record<string, unknown>;
    const { error } = await simpanFase("phase_5_action_plan", userId, { ...kini, [kunci]: sisa(dariAkun(kini)) });
    return !error;
  }
  return { baca, selaraskan, simpan, hapus };
}

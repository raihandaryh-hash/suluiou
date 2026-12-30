// Tempat pilihan siswa dan letak semua desa. Terpisah dari seratus.ts supaya beranda tidak ikut mengunduh isi kampung.
export type Desa = [nama: string, kec: string, jiwa: number, balita: number, lansia: number, remaja: number, kuliah: number, medan?: number];
export interface Tempat { kode: string; desa?: Desa }

const DASAR = `${import.meta.env.BASE_URL}data/seratus/`;
const simpanan = new Map<string, Promise<unknown>>();
export function ambil<X>(nama: string): Promise<X> {
  const ada = simpanan.get(nama) as Promise<X> | undefined;
  if (ada) return ada;
  const p = fetch(DASAR + nama).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<X>; });
  p.catch(() => simpanan.delete(nama));
  simpanan.set(nama, p);
  return p;
}
/** Letak 82 ribu desa, urutannya sama dengan berkas desa_*.json. */
export interface Titik { n: number; x: Uint16Array; y: Uint16Array; p: Uint8Array; mulai: Record<string, [number, number]> }
let titik: Promise<Titik> | null = null;
export function muatTitik(): Promise<Titik> {
  titik ??= (async () => {
    const [U, r] = await Promise.all([ambil<Array<[string, number]>>("titik.json"), fetch(`${DASAR}titik.bin`)]);
    if (!r.ok) throw new Error(String(r.status));
    const b = await r.arrayBuffer(), n = b.byteLength / 5, mulai: Titik["mulai"] = {};
    let i = 0; for (const [k, m] of U) { mulai[k] = [i, i + m]; i += m; }
    return { n, x: new Uint16Array(b, 0, n), y: new Uint16Array(b, n * 2, n), p: new Uint8Array(b, n * 4, n), mulai };
  })();
  titik.catch(() => { titik = null; });
  return titik;
}
export const LS_TEMPAT = "sulu_seratus";
export const bacaTempat = (): Tempat | null => { try { return JSON.parse(localStorage.getItem(LS_TEMPAT) ?? "null") as Tempat | null; } catch { return null; } };
export const simpanTempat = (t: Tempat | null) => { try { localStorage.setItem(LS_TEMPAT, JSON.stringify(t)); } catch { /* tetap jalan */ } };


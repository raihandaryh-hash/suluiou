// Alur kisah Ma Eroh: adegan, langkah, dan syarat pindahnya. Murni, tanpa gambar, supaya bisa diuji sampai tamat.
export type Adegan = "kampung" | "rumah" | "hutan" | "tebing" | "gelang" | "rt" | "bersama" | "air" | "kini" | "akhir";
export interface Alur { a: Adegan; hari: number; lihat: string[]; jamur: number; gelang: boolean; tunjuk: number; kali: number; bukit: number }
export const HARI = 45, HARI_GELANG = 16, KALI = 8, BUKIT = 8, TUNJUK = 3, JAMUR = 3;
export const alurBaru = (): Alur => ({ a: "kampung", hari: 0, lihat: [], jamur: 0, gelang: false, tunjuk: 0, kali: 0, bukit: 0 });
export type Laku = "sawah" | "tetangga" | "rumah" | "suami" | "anak" | "keluar" | "hutan" | "jamur" | "curug" | "ketuk" | "gelang" | "berangkat" | "tunjuk" | "bareng" | "rumahAir" | "cangkul";
const tambah = (S: Alur, x: string): Alur => (S.lihat.includes(x) ? S : { ...S, lihat: [...S.lihat, x] });
/** Hutan baru terbuka sesudah sawah, tetangga, dan rumahnya dilihat: tanpa itu orang tidak tahu kenapa ia memahat. */
export const bolehHutan = (S: Alur) => ["sawah", "tetangga", "suami"].every((x) => S.lihat.includes(x));
export function laku(S: Alur, l: Laku): Alur {
  if (S.a === "kampung") return l === "sawah" || l === "tetangga" ? tambah(S, l) : l === "rumah" ? { ...S, a: "rumah" } : l === "hutan" && bolehHutan(S) ? { ...S, a: "hutan" } : S;
  if (S.a === "rumah") return l === "suami" || l === "anak" ? tambah(S, l) : l === "keluar" && S.lihat.includes("suami") ? { ...S, a: "kampung" } : S;
  if (S.a === "hutan") return l === "jamur" && S.jamur < JAMUR ? { ...S, jamur: S.jamur + 1 } : l === "curug" && S.jamur >= JAMUR ? { ...S, a: "tebing" } : S;
  if (S.a === "tebing") { if (l !== "ketuk") return S; const hari = Math.min(HARI, S.hari + 1); return hari === HARI ? { ...S, hari, a: "rt" } : hari === HARI_GELANG && !S.gelang ? { ...S, hari, a: "gelang" } : { ...S, hari }; }
  if (S.a === "gelang") return l === "gelang" ? { ...S, gelang: true } : l === "berangkat" && S.gelang ? { ...S, a: "tebing" } : S;
  if (S.a === "rt") return l === "tunjuk" ? (S.tunjuk + 1 >= TUNJUK ? { ...S, tunjuk: TUNJUK, a: "bersama" } : { ...S, tunjuk: S.tunjuk + 1 }) : S;
  if (S.a === "bersama") return l !== "bareng" ? S : S.kali < KALI ? { ...S, kali: S.kali + 1 } : S.bukit + 1 >= BUKIT ? { ...S, bukit: BUKIT, a: "air" } : { ...S, bukit: S.bukit + 1 };
  if (S.a === "air") return l === "rumahAir" ? { ...S, a: "kini" } : S;
  if (S.a === "kini") return l === "cangkul" ? { ...S, a: "akhir" } : S;
  return S;
}
const ADEGAN: Adegan[] = ["kampung", "rumah", "hutan", "tebing", "gelang", "rt", "bersama", "air", "kini", "akhir"];
/** Simpanan dari kunjungan lalu, atau null bila rusak. */
export function rapikanAlur(x: unknown): Alur | null {
  const o = x as Alur | null; if (!o || typeof o !== "object" || !ADEGAN.includes(o.a) || !Array.isArray(o.lihat)) return null;
  const n = (v: unknown, m: number) => Math.max(0, Math.min(m, Math.floor(Number(v)) || 0));
  return { a: o.a, hari: n(o.hari, HARI), lihat: o.lihat.filter((y) => typeof y === "string").slice(0, 9), jamur: n(o.jamur, JAMUR), gelang: Boolean(o.gelang), tunjuk: n(o.tunjuk, TUNJUK), kali: n(o.kali, KALI), bukit: n(o.bukit, BUKIT) };
}

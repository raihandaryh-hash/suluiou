// Kalimat mana yang muncul kapan. Dipisah dari layar supaya bisa diuji.
import { ANGIN as N, EROH as T, RIMBA as R, type Baris } from "@/data/jendelaContent";
import type { Alur, Laku } from "./alur";
import type { AlurA, LakuA } from "./angin";
import type { AlurR, LakuR } from "./rimba";
const KOSONG: Baris = { t: "" };
export function barisEroh(S: Alur, l: Laku | null): Baris | null {
  if (!l) return S.a === "kampung" ? (S.lihat.includes("suami") ? KOSONG : T.kampung.mula) : S.a === "rumah" ? T.rumah.mula : S.a === "hutan" ? T.kampung.pergi : S.a === "tebing" ? (S.hari ? KOSONG : T.tebing[0]) : S.a === "gelang" ? T.rumah.utang : S.a === "rt" ? T.rt.mula : S.a === "bersama" ? T.rt.ikut : S.a === "air" ? T.air.mula : S.a === "kini" ? T.kini.mula : KOSONG;
  if (l === "sawah" || l === "tetangga") return T.kampung[l]; if (l === "suami" || l === "anak") return T.rumah[l]; if (l === "gelang") return T.rumah.gelang;
  if (l === "jamur") return S.jamur >= 3 ? T.hutan.dengar : KOSONG; if (l === "ketuk") return T.tebing[S.hari] ?? null; if (l === "tunjuk") return S.tunjuk === 1 ? T.rt.lihat : null;
  if (l === "bareng") return S.bukit >= 8 ? T.bersama.tahun : S.bukit > 0 ? { t: T.bersama.bukit(S.bukit) } : S.kali >= 8 ? T.bersama.berhenti : S.kali === 1 ? T.bersama.mula : null;
  return null;
}
export function barisAngin(S: AlurA, l: LakuA | null): Baris | null {
  if (!l) return S.a === "rumah" && S.lihat.length ? KOSONG : N.mula[S.a] ?? KOSONG;
  if (l.startsWith("coba_")) return S.salah ? { t: N.salah[S.salah] } : N.jadi[S.dapat - 1] ?? null; if (l === "pasang") return N.pasang[S.tinggi] ?? KOSONG;
  return (N as unknown as Record<string, Baris>)[l]?.t ? (N as unknown as Record<string, Baris>)[l] : null;
}
export const barisRimba = (S: AlurR, l: LakuR | null): Baris | null => (!l ? (S.a === "hutan" && S.lihat.length ? KOSONG : R.mula[S.a] ?? KOSONG) : l === "timbang" ? R.timbang : l === "tulis" ? R.huruf[S.huruf] ?? KOSONG : l === "patok" ? R.patok[S.patok] ?? null : null);

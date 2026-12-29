// Tujuh bab satu hidup: tiga dari yang sudah terjadi (Kisahku), empat dari yang sedang dan akan dikerjakan (Tangga). Tanpa AI.
import { SETENGAH, SUNTIK, TEKS_CERITA as T, type IdSuntik, type Ukuran } from "@/data/ceritaContent";
import { BIDANG } from "@/data/tanggaContent";
import { SULIT } from "@/data/teduhContent";
import { kekuatan, lalu, susunBab, untuk, type Catatan } from "@/lib/kisah";
import type { Isian } from "@/lib/rencana30";
import { sulitDari, susunTangga } from "@/lib/tangga";
type Mentah = { j: Record<string, unknown>; r: Record<string, unknown> };
export type IdBabCerita = keyof typeof T.bab;
export interface BabCerita { id: IdBabCerita; isi: string[]; kosong?: { ajak: string; ke?: string } }
const kecil = (s: string) => (s ? s[0].toLowerCase() + s.slice(1) : s), titik = (s: string) => s.replace(/\.*$/, ".");
/** Anak tangga menyapa siswa; di ceritanya sendiri ia yang bicara. */
const aku = (s: string) => s.replace(/\bkamu\b/g, "aku").replace(/\bKamu\b/g, "Aku").replace(/\b(?!(?:ber|ke)?temu\b|ilmu\b|tamu\b)([A-Za-z]{2,})mu\b/gi, "$1ku");
const gabung = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} dan ${a.at(-1)}` : a[0] ?? "");
export const ukuranDari = (f: Isian): Ukuran => (f.t_ukuran === "setengah" || f.t_ukuran === "selangkah" ? f.t_ukuran : "penuh");
export const suntikDari = (f: Isian): IdSuntik | null => (f.t_suntik && f.t_suntik in SUNTIK ? (f.t_suntik as IdSuntik) : null);
export function susunCerita(f: Isian, m: Mentah, kini: string): BabCerita[] {
  const t = susunTangga(f, kini); if (!t) return [];
  const K = (m.r.kisah ?? []) as Catatan[], kuat = kekuatan(K).slice(0, 3), s = suntikDari(f), sulit = sulitDari(f), U = ukuranDari(f), siapa = untuk(K), teman = (f.t_teman ?? "").trim(), sudah = t.pijak.filter((x) => x.keadaan === "sudah");
  const tuju = U === "penuh" ? t.puncak : U === "setengah" ? (t.id && !(f.t_lain ?? "").trim() ? SETENGAH[t.id] : `Setengah jalan menuju ${kecil(t.puncak)}`) : aku(t.kini?.bangun ?? t.puncak);
  return [
    { id: "aku", isi: [T.suka(kecil(BIDANG[t.bidang].label)), ...(kuat.length ? [T.kuat(gabung(kuat))] : [])] },
    { id: "lalu", isi: lalu(K).length ? susunBab(m, K).find((x) => x.id === "lalu")?.baris.slice(0, 2) ?? [] : [], kosong: { ajak: T.ajakLalu, ke: "/kisah" } },
    ...(s ? [{ id: "dengar" as const, isi: [T.dengar(SUNTIK[s].kata), SUNTIK[s].ganti] }] : []),
    { id: "cari", isi: [titik(tuju)] },
    { id: "teman", isi: teman ? [titik(teman)] : [], kosong: { ajak: T.ajakTeman } },
    { id: "kini", isi: [...sudah.map((x) => `Sudah: ${aku(kecil(x.bangun))}${x.bukti ? ` ${titik(x.bukti)}` : ""}`), ...(t.kini ? [aku(t.kini.bangun)] : []), ...(sulit.length ? [T.halang(gabung(sulit.map((x) => kecil(SULIT[x].label))))] : [])] },
    { id: "wariskan", isi: [aku(t.pijak[4].bangun), ...(siapa ? [T.buat(/^(Ayah|Ibu|Mama|Bapak)/.test(siapa) ? siapa : kecil(siapa))] : [])], kosong: siapa ? undefined : { ajak: T.ajakUntuk, ke: "/kisah" } },
  ];
}

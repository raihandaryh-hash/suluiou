import { BEKAL, BEKAL_BIDANG, TEKS_BEKAL as T, type IdBekal } from "@/data/bekalContent";
import type { Pengalaman } from "@/data/kenaliSkillContent";
import { susunTangga, sulitDari } from "@/lib/tangga";
import type { Isian } from "@/lib/rencana30";
export const ID_BEKAL = Object.keys(BEKAL) as IdBekal[];
type Jawab = Partial<Record<string, Pengalaman>>;
/** Paling banyak dua: yang dipakai anak tangga sekarang, lalu yang paling jarang dilakukan. Yang sudah sering tidak diusulkan. */
export function usulBekal(p: Jawab, f: Isian, kini: string): Array<{ id: IdBekal; kenapa: string }> {
  const t = susunTangga(f, kini), o: Array<{ id: IdBekal; kenapa: string }> = [], ada = (id: IdBekal) => o.some((x) => x.id === id);
  if (t?.kini) for (const id of BEKAL_BIDANG[t.bidang]) if (p[id] !== "sering") o.push({ id, kenapa: T.karenaBidang(t.kini.bangun) });
  for (const v of ["belum_pernah", "sesekali"] as const) for (const id of ID_BEKAL) if (o.length < 2 && p[id] === v && !ada(id)) o.push({ id, kenapa: T.karenaJarang });
  return o.slice(0, 2);
}
export const sempit = (f: Isian) => sulitDari(f).includes("waktu");
export const langkahBekal = (id: IdBekal, f: Isian) => (sempit(f) ? BEKAL[id].ringan : BEKAL[id].langkah);

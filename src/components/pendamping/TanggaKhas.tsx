import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import RujukanDistress from "@/components/RujukanDistress";
import { alurBakti } from "@/data/alurBaktiContent";
import { BIDANG, TEKS_TANGGA } from "@/data/tanggaContent";
import { SUKA } from "@/data/seratusContent";
import { SULIT } from "@/data/teduhContent";
import { mintaTangga } from "@/lib/alurBakti";
import type { TingkatDistress } from "@/lib/distress";
import { peduli, type Catatan } from "@/lib/kisah";
import { pendek } from "@/lib/seratus";
import { hariIni } from "@/lib/penanggalan";
import type { MentahPerjalanan } from "@/lib/proposalDiri";
import { bekalKenali } from "@/lib/proposalDiri";
import type { Isian } from "@/lib/rencana30";
import { anakku, puncakUntukAI, simpanAnakku, sulitDari, type Tangga } from "@/lib/tangga";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";
import { kecil, tegas, tinta, utama } from "./gayaKampung";

/** Tangga umum selalu ada lebih dulu. Kalau siswa mau, kelima anak tangganya ditulis ulang dari ceritanya sendiri, dan bisa dikembalikan. */
export function TanggaKhas({ f, m, t, atur }: { f: Isian; m: MentahPerjalanan; t: Tangga; atur: (x: Isian) => void }) {
  const T = TEKS_TANGGA.khas, alur = (m.j.alur ?? {}) as { lihat?: string; desa?: string; kabkota?: { nama?: string } | null; punya?: string[]; keadaan?: string[] };
  const orang = peduli((m.r.kisah ?? []) as Catatan[]).at(-1), awal = orang ? `Aku mau membantu ${pendek(orang)}.${orang.a ? ` ${orang.a}` : ""}` : "";
  const [isi, setIsi] = useState(f.t_lihat || alur.lihat || awal), [s, setS] = useState<{ sibuk?: boolean; galat?: string; tolong?: TingkatDistress | null }>({}), ada = anakku(f) !== null;
  const minta = async () => {
    setS({ sibuk: true }); atur({ t_lihat: isi.trim() });
    const r = await mintaTangga({ puncak: puncakUntukAI({ ...f, t_ai: "" }, hariIni()), tangga: BIDANG[t.bidang].anak.map(([a, b, c]) => `${a} Belajar: ${b.join(", ")}. Latihan: ${c}.`), lihat: isi.trim(),
      punya: [...new Set([...(orang ? [`Suka ${SUKA[orang.s].label}`] : []), ...(alur.punya ?? []), ...bekalKenali(m).slice(0, 6)])].join("; "), keadaan: [...(alur.keadaan ?? []), ...sulitDari(f).map((k) => SULIT[k].label)].join("; "), tempat: [alur.desa, alur.kabkota?.nama].filter(Boolean).join(", ") });
    setS({ galat: "galat" in r ? r.galat : "", tolong: "distress" in r ? r.distress : r.pertolongan ?? null });
    if ("hasil" in r) { atur({ t_ai: simpanAnakku(f, r.hasil.anak) }); track("tangga_khas"); document.getElementById("kini")?.scrollIntoView({ behavior: "smooth", block: "center" }); }
  };
  const G = alurBakti.galat as Record<string, string>;
  return <section className={cn(tinta, "rounded-[28px] bg-white p-5 md:p-8")}><h2 className={cn(tegas, "text-3xl leading-none md:text-4xl")}>{ada ? T.sudah : T.judul}</h2><p className="mt-3 text-lg leading-snug">{ada ? T.sudahIsi : T.isi}</p>
    {s.tolong && <div className="mt-4"><RujukanDistress tingkat={s.tolong} onTutup={() => setS((x) => ({ ...x, tolong: null }))} /></div>}
    <label className="mt-4 block text-lg font-semibold">{T.tanya}<textarea rows={3} maxLength={600} value={isi} placeholder={T.contoh} onChange={(e) => setIsi(e.target.value)} onBlur={() => atur({ t_lihat: isi.trim() })} className={cn(tinta, "mt-2 w-full rounded-2xl border-2 bg-white px-4 py-3 text-lg font-normal placeholder:text-[#22304a]/55")} /></label>
    <div className="mt-4 flex flex-wrap items-center gap-3"><button type="button" disabled={s.sibuk || isi.trim().length < 8} onClick={() => void minta()} className={cn(utama, "inline-flex items-center gap-2 disabled:opacity-45")}>{s.sibuk && <Loader2 aria-hidden className="h-5 w-5 animate-spin" />}{s.sibuk ? T.tunggu : ada ? T.ulang : T.tombol}</button>{ada && <button type="button" className={cn(kecil, "min-h-12")} onClick={() => atur({ t_ai: "" })}>{T.umum}</button>}</div>
    <p role="status" className="mt-3 text-base leading-snug">{s.galat === "masuk" ? <>{T.masuk} <Link to="/login" className="font-semibold underline underline-offset-4">{T.masukTombol}</Link></> : s.galat ? G[s.galat] ?? G.gagal : T.catatan}</p></section>;
}

import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Nusantara } from "@/components/pendamping/Nusantara";
import { TEKS_BERANDA } from "@/data/cahayaContent";
import { TEKS_SERATUS as T } from "@/data/seratusContent";
import { cari, muatDesa, ribu, type Data, type Desa, type Tempat } from "@/lib/seratus";
import { cn } from "@/lib/utils";

export const tombolCahaya = "flex h-auto min-h-[56px] w-full items-center justify-between whitespace-normal rounded-[3px] bg-[hsl(var(--torch-gold))] px-6 text-left text-lg font-semibold text-[hsl(var(--ink-deep))] hover:bg-[#f3c65e]";
export const isian = "h-14 rounded-[3px] border-white/30 bg-white/5 text-lg text-white placeholder:text-white/55 focus-visible:ring-[hsl(var(--torch-gold))]";
const garis = "border-white/20", tautan = "min-h-11 text-left text-base text-white/85 underline underline-offset-4 hover:text-white";
const besar = "font-tegas text-[2.2rem] font-extrabold leading-[1.04] tracking-[-0.01em] [font-stretch:82%] [text-wrap:balance] md:text-5xl";

/** Mengetik kabupaten lalu desa. Dengan `peta`, kamera ikut turun ke daerah yang dipilih. */
export function PilihTempat({ D, judul, isi, peta, hanyaKab, onPilih }: { D: Data; judul: string; isi?: string; peta?: boolean; hanyaKab?: boolean; onPilih: (t: Tempat | null) => void }) {
  const [q, setQ] = useState(""), [kab, setKab] = useState(""), [desa, setDesa] = useState<Desa[] | null>(null), [gagal, setGagal] = useState(false);
  useEffect(() => { if (!kab) return; let hidup = true; setDesa(null); setGagal(false); muatDesa(kab).then((x) => { if (hidup) setDesa(x); }, () => { if (hidup) setGagal(true); }); return () => { hidup = false; }; }, [kab]);
  const K = useMemo(() => Object.entries(D.kab), [D]);
  const hasil = kab ? cari(desa ?? [], (x) => x[0], q).map((x) => ({ k: x.slice(0, 3).join(), a: x[0], b: `Kec. ${x[1]} · ${ribu(x[2])} orang`, pilih: () => onPilih({ kode: kab, desa: x }) })) : cari(K, (x) => x[1][0], q).map(([c, v]) => ({ k: c, a: v[0], b: D.prov[c.slice(0, 2)]?.[0] ?? "", pilih: () => { if (hanyaKab) { onPilih({ kode: c }); return; } setKab(c); setQ(""); } }));
  const label = kab ? T.desa : T.kab;
  return <section className="space-y-6 pt-1">{peta && <Nusantara layang sorot={kab ? { kab } : undefined} label={TEKS_BERANDA.labelPeta} className={cn("relative -mx-6 transition-[height] duration-500", q ? "h-[18svh]" : "h-[36svh]")} />}<div className="space-y-3"><h1 className={besar}>{kab ? D.kab[kab][0] : judul}</h1>{isi && <p className="text-lg text-white/85">{isi}</p>}</div>
    <div className="space-y-2"><label htmlFor="sr-cari" className="block text-base font-medium">{label}</label><Input key={kab} id="sr-cari" autoFocus={Boolean(kab)} autoComplete="off" placeholder={kab ? T.desaContoh : T.kabContoh} className={isian} value={q} onChange={(e) => setQ(e.target.value)} /></div>
    {gagal && <p role="alert">{T.gagal}</p>}
    {q && <ul className={cn("border-t", garis)}>{hasil.map((x) => <li key={x.k}><button type="button" onClick={x.pilih} className={cn("w-full border-b py-3 text-left hover:bg-white/5", garis)}><span className="block text-lg font-semibold">{x.a}</span><span className="text-base text-white/70">{x.b}</span></button></li>)}{!hasil.length && (!kab || desa) && <li className="py-3 text-white/80">{T.takAda}</li>}</ul>}
    {!hanyaKab && <button type="button" className={tautan} onClick={() => onPilih(kab ? { kode: kab } : null)}>{kab ? T.desaLewat : T.kabLewat}</button>}</section>;
}

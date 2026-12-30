// Panel suar di bukit: siapa yang datang, bab yang sedang berjalan, dan kakek penjaganya yang bercerita.
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { AKU, BAB, MENARA as M, URUTAN_BAB, type Aku, type IdBab } from "@/data/menaraContent";
import { TEKS_WARGA as TW } from "@/data/wargaContent";
import { tgl } from "@/lib/bahanBK";
import { cn } from "@/lib/utils";
import { tegas, tinta, utama } from "./gayaKampung";

const TANDAI: IdBab[] = ["rancang", "nyalakan", "momen", "panggil", "jawab"], garis = "inline-flex min-h-11 items-center text-base underline underline-offset-4";
export function PilihAku({ kini, onPilih }: { kini: Aku | null; onPilih: (a: Aku) => void }) {
  return <div><p className={cn(tegas, "text-[1.9rem] leading-[1.02]")}>{M.tanya}</p><p className="mt-2 text-base leading-snug">{M.tanyaIsi}</p><div className="mt-4 grid gap-2">{(Object.keys(AKU) as Aku[]).map((a) => <button key={a} type="button" aria-pressed={kini === a} onClick={() => onPilih(a)} className={cn(tinta, "min-h-14 rounded-2xl border-2 bg-white px-4 py-2 text-left hover:bg-[#fff3cf]", kini === a && "bg-[#ffc22e]")}><span className="block text-lg font-bold leading-tight">{AKU[a].label}</span><span className="block text-base leading-snug">{AKU[a].isi}</span></button>)}</div></div>;
}
export function Menara({ aku, S, kini, dengar, kayu, onAksi, onGanti, onTanda }: { kayu: Array<{ id: string; d: string; aksi: string }>; aku: Aku; S: Set<IdBab>; kini: IdBab | null; dengar: number; onAksi: (b: IdBab) => void; onGanti: () => void; onTanda: (b: IdBab) => void }) {
  const U = URUTAN_BAB[aku], b = kini ? BAB[kini] : null;
  return <div><p className="text-base font-semibold">{kini ? `${M.bab(U.indexOf(kini) + 1, U.length)}: ${b!.judul}` : M.selesai}</p>
    <blockquote className="mt-1.5"><p className="font-tulis text-[1.5rem] font-bold leading-[1.22]">{b ? b.kakek : M.selesaiIsi}</p>{b && <footer className="mt-1.5 text-base">{M.siapa}</footer>}</blockquote>
    {kini && b && <div className="mt-4"><p className="mb-3 text-lg leading-snug">{b.ajak}{kini === "dengar" && dengar > 0 && ` ${M.dengar(dengar)}.`}</p><Tombol b={kini} onAksi={onAksi} className={cn(utama, "flex w-full items-center justify-center text-center")} />{TANDAI.includes(kini) && <button type="button" className={cn(garis, "mt-1")} onClick={() => onTanda(kini)}>{M.tandai}</button>}</div>}
    {kayu.length > 0 && <div className="mt-5 rounded-2xl border-2 border-[#22304a] bg-[#fff3cf] p-3.5"><p className="text-base font-semibold">{TW.kayu}</p><ul className="mt-1.5 space-y-1">{kayu.slice(-5).reverse().map((k) => <li key={k.id} className="text-base leading-snug"><span className="font-semibold">{tgl(k.d)}</span> {k.aksi}</li>)}</ul></div>}
    <ol className="mt-5 border-t-2 border-[#22304a]/15 pt-2">{U.map((x, i) => <li key={x}><Tombol b={x} onAksi={onAksi} isi={<><span aria-hidden className={cn(tinta, tegas, "grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-base", S.has(x) ? "bg-[#ffc22e]" : "bg-white")}>{S.has(x) ? <Check className="h-4 w-4" /> : i + 1}</span><span className={cn("text-lg leading-tight", x === kini ? "font-bold" : "font-medium")}>{BAB[x].judul}{S.has(x) && <span className="sr-only"> (sudah)</span>}</span></>} className="flex min-h-12 w-full items-center gap-3 py-1 text-left hover:bg-[#fff3cf]" /></li>)}</ol>
    <p className="mt-2 text-base leading-snug">{M.bebas}</p><button type="button" className={garis} onClick={onGanti}>{M.ganti}: {AKU[aku].label}</button></div>;
}
export function Tombol({ b, onAksi, isi, className }: { b: IdBab; onAksi: (b: IdBab) => void; isi?: React.ReactNode; className: string }) {
  const x = BAB[b]; return x.ke ? <Link to={x.ke} className={className}>{isi ?? x.tombol}</Link> : <button type="button" className={className} onClick={() => onAksi(b)}>{isi ?? x.tombol}</button>;
}

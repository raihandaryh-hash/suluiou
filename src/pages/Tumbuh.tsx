// Jalan SD dan SMP: satu karya tiap tahun, dengan lingkaran orang terbantu yang makin lebar. Pilihan kelasnya sekaligus gambar tumbuhnya.
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Printer } from "lucide-react";
import { kecil, tegas, tinta, utama } from "@/components/pendamping/gayaKampung";
import { DASAR_TUMBUH, TEKS_TUMBUH as T, TUMBUH, type KelasTumbuh } from "@/data/tumbuhContent";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const KELAS = [4, 5, 6, 7, 8, 9] as const, LEBAR = ["w-[46%]", "w-[54%]", "w-[63%]", "w-[73%]", "w-[85%]", "w-full"], HURUF = ["text-lg", "text-xl", "text-[1.4rem]", "text-2xl", "text-[1.75rem]", "text-[2.1rem]"];
export default function Tumbuh() {
  const [k, setK] = useState<KelasTumbuh>(4), x = TUMBUH[k], h2 = cn(tegas, "text-3xl leading-none md:text-4xl"), kepala = "text-base font-semibold";
  return <main className="min-h-screen bg-[#e4f5ec] pb-20 text-[#22304a] print:bg-white print:pb-0">
    <div className="mx-auto max-w-3xl space-y-12 px-4 pt-4 print:hidden">
      <div><Link to="/guru-bk" aria-label={T.kembali} className={cn(kecil, "inline-grid w-11 place-items-center px-0")}><ArrowLeft aria-hidden className="h-5 w-5" /></Link>
        <h1 className={cn(tegas, "mt-6 text-[2.7rem] leading-[0.96] md:text-7xl")}>{T.judul}</h1><p className="mt-4 max-w-xl text-lg leading-snug md:text-xl">{T.isi}</p></div>
      <section><ul className="space-y-1.5">{KELAS.map((v, i) => <li key={v} className={LEBAR[i]}><button type="button" aria-pressed={k === v} onClick={() => { setK(v); track("tumbuh_kelas", { value: String(v) }); }} className={cn(tinta, "flex min-h-12 w-full flex-wrap items-baseline justify-between gap-x-3 rounded-[18px] px-4 py-2 text-left", k === v ? "bg-[#ffc22e]" : "bg-white hover:bg-[#fff3cf]")}><span className={cn(tegas, HURUF[i], "leading-tight")}>{TUMBUH[v].lingkar}</span><span className="text-base">{T.kelas(v)}</span></button></li>)}</ul>
        <article aria-live="polite" key={k} className={cn(tinta, "mt-5 rounded-[28px] bg-white p-5 duration-300 animate-in fade-in motion-reduce:animate-none md:p-8")}><p className={kepala}>{T.karya}</p><h2 className={cn(tegas, "mt-1 text-[1.9rem] leading-[1.05] md:text-4xl")}>{x.karya}</h2>
          <h3 className={cn(kepala, "mt-6")}>{T.langkah}</h3><ol className="mt-2 list-decimal space-y-2 pl-5 text-lg leading-snug">{x.langkah.map((y) => <li key={y}>{y}</li>)}</ol>
          <p className={cn(kepala, "mt-6")}>{T.tanya}</p><p className="mt-1 font-tulis text-2xl font-bold leading-snug">{x.tanya}</p><p className={cn(kepala, "mt-6")}>{T.simpan}</p><p className="mt-1 text-lg leading-snug">{x.simpan}</p></article></section>
      <section className={cn(tinta, "rounded-[28px] bg-[#fff3cf] p-5 md:p-8")}><h2 className={h2}>{T.map}</h2><p className="mt-3 text-lg leading-snug">{T.mapIsi}</p><button type="button" onClick={() => { track("tumbuh_cetak"); window.print(); }} className={cn(utama, "mt-5 inline-flex items-center gap-2")}><Printer aria-hidden className="h-5 w-5" />{T.cetak}</button></section>
      <section><h2 className={h2}>{T.jaga}</h2><ul className="mt-4 list-disc space-y-2.5 pl-5 text-lg leading-snug">{T.jagaIsi.map((y) => <li key={y}>{y}</li>)}</ul></section>
      <section className="rounded-[28px] bg-[#16233f] p-5 text-white md:p-8"><h2 className={h2}>{T.sambung}</h2><p className="mt-3 text-lg leading-snug">{T.sambungIsi}</p><Link to="/tangga" className={cn(utama, "mt-5 inline-flex items-center")}>{T.tangga}</Link></section>
      <section><h2 className={h2}>{T.dasar}</h2><ul className="mt-4 divide-y-2 divide-[#22304a]/15 border-y-2 border-[#22304a]/15">{DASAR_TUMBUH.map((y) => <li key={y.t} className="py-4"><p className="text-lg leading-snug">{y.t}</p><a href={y.u} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-base underline underline-offset-4">{y.s}</a></li>)}</ul></section>
    </div>
    <div className="hidden print:block">{KELAS.map((v) => <article key={v} className="mb-4 break-inside-avoid rounded-xl border-2 border-[#22304a] p-4"><p className="text-sm">{T.kelas(v)}, {TUMBUH[v].lingkar.toLowerCase()}</p><h2 className={cn(tegas, "text-xl")}>{TUMBUH[v].karya}</h2><p className="mt-1 text-sm">{TUMBUH[v].tanya}</p>{[T.mapNama, T.mapUntuk, T.mapKata].map((y) => <p key={y} className="mt-3 border-b border-[#22304a]/50 pb-1 text-sm">{y}:</p>)}</article>)}</div>
  </main>;
}

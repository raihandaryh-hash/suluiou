// Enam kalimat orang tua yang sering menghentikan obrolan, dicoba dulu di sini.
import { useState } from "react";
import { Link } from "react-router-dom";
import { OBROLAN, TEKS_OBROLAN as T } from "@/data/latihanBicaraContent";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";
import { kecil, tegas, tinta, utama } from "./gayaKampung";

export default function LatihanBicara() {
  const [i, setI] = useState(0), [p, setP] = useState<Record<string, 0 | 1>>({}), x = OBROLAN[i], j = p[x.id], bawa = OBROLAN.filter((o) => p[o.id] === 1);
  return <section id="latihan" className="scroll-mt-24 text-[#22304a] print:hidden">
    <h2 className={cn(tegas, "text-3xl leading-none md:text-4xl")}>{T.judul}</h2><p className="mt-3 max-w-[56ch] text-lg leading-snug">{T.isi}</p>
    <ol className="mt-5 flex gap-2">{OBROLAN.map((o, n) => <li key={o.id} className="flex-1"><button type="button" aria-current={n === i} aria-label={`Kalimat ${n + 1}: ${o.kata}`} onClick={() => setI(n)} className="flex min-h-11 w-full items-center"><span className={cn("h-3 w-full rounded-full border-2 border-[#22304a]", n === i ? "bg-[#22304a]" : o.id in p ? "bg-[#ffc22e]" : "bg-white")} /></button></li>)}</ol>
    <article key={x.id} className={cn(tinta, "mt-1 rounded-[28px] bg-white p-5 duration-300 animate-in fade-in motion-reduce:animate-none md:p-8")}>
      <p className="text-lg font-semibold">{x.siapa}</p><div className="relative mt-2 inline-block rounded-[22px] rounded-tl-md border-2 border-[#22304a] bg-[#dff3ea] px-5 py-4"><p className="font-tulis text-[1.7rem] font-bold leading-[1.15] md:text-4xl">{x.kata}</p></div>
      {j === undefined ? <><p className="mt-6 text-lg font-semibold">{T.jawab}</p><div className="mt-2.5 grid gap-2.5">{x.pilih.map(([k], n) => <button key={k} type="button" onClick={() => { setP({ ...p, [x.id]: n as 0 | 1 }); track("latihan_bicara", { value: `${x.id}-${n}` }); }} className={cn(tinta, "ml-auto min-h-14 w-[92%] rounded-[20px] rounded-tr-md border-2 bg-[#f3f8f7] px-4 py-3 text-left text-lg font-semibold leading-snug hover:bg-[#fff3cf] md:w-[80%]")}>{k}</button>)}</div></>
        : <div aria-live="polite" className="mt-5 duration-500 animate-in fade-in motion-reduce:animate-none"><p className={cn(tinta, "ml-auto w-fit max-w-[92%] rounded-[20px] rounded-tr-md border-2 bg-[#ffc22e] px-4 py-3 text-lg font-semibold leading-snug")}>{x.pilih[j][0]}</p><p className="mt-5 max-w-[58ch] text-xl leading-snug">{x.pilih[j][1]}</p>{j === 1 && <p className="mt-3 max-w-[58ch] text-lg font-semibold leading-snug">{x.pegang}</p>}
          <div className="mt-5 flex flex-wrap gap-3">{j === 0 ? <button type="button" className={utama} onClick={() => setP({ ...p, [x.id]: 1 })}>{T.lain}</button> : i < OBROLAN.length - 1 ? <button type="button" className={utama} onClick={() => setI(i + 1)}>{T.lanjut}</button> : null}{x.id === "tidak" && j === 1 && <Link to="/rencana-aksi" className={cn(kecil, "inline-flex items-center")}>{T.rencana}</Link>}</div></div>}
    </article>
    {bawa.length > 1 && <div className="mt-5 rounded-[22px] border-2 border-[#22304a] bg-[#fff3cf] p-5"><p className="text-lg font-semibold">{T.pegangan}</p><ul className="mt-2 space-y-1.5 text-lg leading-snug">{bawa.map((o) => <li key={o.id}>{o.pilih[1][0]}</li>)}</ul></div>}
    <p className="mt-5 max-w-[62ch] text-base leading-snug">{T.aman} <Link to="/bila-tidak-baik-baik-saja" className="font-semibold underline underline-offset-4">{T.tolong}</Link></p></section>;
}

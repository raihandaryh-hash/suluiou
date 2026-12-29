// Jalan setahun Guru BK: delapan musim dari kalender sekolah, tiap musim satu kejadian dan satu hal yang bisa dikerjakan.
import { useState } from "react";
import { Link } from "react-router-dom";
import { MUSIM, TAHUN as T, URUTAN_MUSIM, type IdMusim } from "@/data/tahunGuruContent";
import { momenKini, rentang, tgl, type Momen } from "@/lib/bahanBK";
import { catatTanda } from "@/lib/menara";
import { KAL } from "@/lib/penanggalan";
import { cn } from "@/lib/utils";
import { kecil, tegas, tinta, utama } from "./gayaKampung";

const LS = "sulu_tahun_guru"; type Pilihan = Partial<Record<IdMusim, 0 | 1>>;
const baca = (T0: number): Pilihan => { try { const x = JSON.parse(localStorage.getItem(LS) ?? "null") as { T: number; p: Pilihan } | null; return x?.T === T0 ? x.p : {}; } catch { return {}; } };
export default function TahunGuru({ d }: { d: string }) {
  const m0 = momenKini("bk", d), M = KAL.semuaM("bk", m0.T) as Momen[], kini = m0.id.replace("bk", "") as IdMusim;
  const [i, setI] = useState<IdMusim>(kini), [p, setP] = useState<Pilihan>(() => baca(m0.T)), x = MUSIM[i], m = M.find((y) => y.id === `bk${i}`), jawab = p[i], lanjut = URUTAN_MUSIM[URUTAN_MUSIM.indexOf(i) + 1], penuh = URUTAN_MUSIM.every((k) => p[k] !== undefined);
  const pilih = (n: 0 | 1) => { const q = { ...p, [i]: n }; setP(q); catatTanda("tahun"); try { localStorage.setItem(LS, JSON.stringify({ T: m0.T, p: q })); } catch { /* berlaku selama halaman terbuka */ } };
  return <section id="tahun" className="scroll-mt-4 text-[#22304a]">
    <h2 className={cn(tegas, "text-[2rem] leading-none md:text-5xl")}>{T.judul}</h2><p className="mt-3 max-w-[60ch] text-lg leading-snug">{T.isi}</p>
    <ol className="-mx-5 mt-6 flex overflow-x-auto px-5 pb-3 pt-2 [scrollbar-width:none]">{URUTAN_MUSIM.map((k, n) => { const y = M.find((z) => z.id === `bk${k}`), sudah = p[k] !== undefined; return <li key={k} className="relative min-w-[5.6rem] flex-1">{n > 0 && <span aria-hidden className={cn("absolute right-1/2 top-[1.1rem] h-1.5 w-full", p[URUTAN_MUSIM[n - 1]] !== undefined ? "bg-[#ffc22e]" : "bg-[#22304a]/20")} />}
      <button type="button" ref={k === kini ? (e) => e?.parentElement?.parentElement?.scrollTo({ left: e.parentElement!.offsetLeft - 120 }) : undefined} aria-current={k === i} aria-label={`${MUSIM[k].judul}${k === kini ? `. ${T.kini}` : ""}`} onClick={() => setI(k)} className="relative z-10 flex w-full flex-col items-center gap-1.5 text-center">
        <span className={cn(tinta, tegas, "grid h-10 w-10 place-items-center rounded-full text-lg", k === i ? "scale-110 bg-[#22304a] text-white" : sudah ? "bg-[#ffc22e]" : "bg-white")}>{n + 1}</span><span className="text-base leading-tight">{y ? tgl(y.mulai).split(" ")[1].slice(0, 3) : ""}</span>{k === kini && <span className="rounded-full border-2 border-[#22304a] bg-[#dff3ea] px-2 text-base font-semibold leading-snug">{T.kini}</span>}</button></li>; })}</ol>
    <article key={i} className={cn(tinta, "mt-3 rounded-[28px] bg-white p-5 duration-300 animate-in fade-in motion-reduce:animate-none md:p-8")}>
      {m && <p className="text-base">{m.n}, {rentang(m.mulai, m.akhir)}</p>}<h3 className={cn(tegas, "mt-1 text-[1.75rem] leading-tight md:text-4xl")}>{x.judul}</h3>
      <div className="mt-4 space-y-2.5 font-tulis text-[1.45rem] font-bold leading-[1.24] md:text-[1.7rem]">{x.adegan.map((k) => <p key={k}>{k}</p>)}</div>
      {jawab === undefined ? <><p className="mt-6 text-lg font-semibold">{T.pilih}</p><div className="mt-2.5 grid gap-2.5 md:grid-cols-2">{x.pilih.map(([k], n) => <button key={k} type="button" onClick={() => pilih(n as 0 | 1)} className={cn(tinta, "min-h-16 rounded-[20px] border-2 bg-[#f3f8f7] px-4 py-3 text-left text-lg font-semibold leading-snug hover:bg-[#fff3cf]")}>{k}</button>)}</div></>
        : <div aria-live="polite" className="mt-6 duration-500 animate-in fade-in motion-reduce:animate-none"><p className="text-base font-semibold">{x.pilih[jawab][0]}</p><p className="mt-2 max-w-[60ch] text-xl leading-snug">{x.pilih[jawab][1]}</p><button type="button" className="mt-1 min-h-11 text-base underline underline-offset-4" onClick={() => pilih(jawab ? 0 : 1)}>{T.ganti}</button>
          <div className="mt-4 rounded-[20px] border-2 border-[#22304a] bg-[#ffc22e] p-5"><p className="text-base font-semibold">{T.pekan}</p><p className="mt-1 text-lg leading-snug">{x.kerja}</p>{x.tombol[1].startsWith("#") ? <a href={x.tombol[1]} className={cn(utama, "mt-4 inline-flex items-center bg-white hover:bg-[#fff3cf]")}>{x.tombol[0]}</a> : <Link to={x.tombol[1]} className={cn(utama, "mt-4 inline-flex items-center bg-white hover:bg-[#fff3cf]")}>{x.tombol[0]}</Link>}</div>
          {x.bukti && <p className="mt-4 text-base leading-relaxed"><b>{T.dasar}.</b> {x.bukti.t} <a href={x.bukti.u} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{x.bukti.s}</a></p>}
          {lanjut && <button type="button" className={cn(kecil, "mt-5")} onClick={() => setI(lanjut)}>{T.berikut}</button>}</div>}
    </article>
    {penuh && <div className={cn(tinta, "mt-4 rounded-[28px] bg-[#dff3ea] p-5 md:p-8")}><h3 className={cn(tegas, "text-2xl leading-none")}>{T.akhir}</h3><p className="mt-3 max-w-[62ch] text-lg leading-relaxed">{T.akhirIsi(URUTAN_MUSIM.filter((k) => p[k] === 1).length)}</p></div>}
    <p className="mt-4 max-w-[70ch] text-base leading-snug">{T.jujur}</p></section>;
}

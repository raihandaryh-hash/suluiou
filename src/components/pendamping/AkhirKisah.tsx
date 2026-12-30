// Penutup kisah, sama untuk semuanya: dalil, satu pertanyaan, lalu baranya masuk ke mesin di Bengkel.
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { DALIL, type Dalil as D } from "@/data/dalilContent";
import { ANGIN, EROH, RIMBA, SUMBER_ANGIN, SUMBER_EROH, SUMBER_RIMBA } from "@/data/jendelaContent";
import { cn } from "@/lib/utils";
import { waBagi } from "./bagian";
import Dalil from "./Dalil";
import { kecil, tegas } from "./gayaKampung";
import MasukBengkel from "./MasukBengkel";
const cari = (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q)}`, tombol = cn(kecil, "inline-flex min-h-12 items-center");
function Bingkai({ asal, judul, isi, tanya, contoh, dalil, nyata, sumber, onUlang, children }: { asal: string; judul: string; isi: string; tanya: string; contoh: string; dalil: D; nyata: string[]; sumber: Array<[string, string]>; onUlang: () => void; children?: ReactNode }) {
  return <main className="latar-kain min-h-screen px-5 pb-24 pt-12 text-[#22304a]"><div className="mx-auto max-w-xl"><h1 className={cn(tegas, "text-[2.6rem] leading-[1.02] md:text-6xl")}>{judul}</h1><p className="mt-5 text-xl leading-snug">{isi}</p>
    <Dalil d={dalil} className="mt-10 border-y-2 border-[#22304a]/20 py-7" />
    <MasukBengkel asal={asal} tanya={tanya} contoh={contoh} className="mt-10" />{children}
    <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2"><Link to="/jendela" className={tombol}>Jendela lain</Link><Link to="/seratus" className={tombol}>{EROH.akhir.kampung}</Link><button type="button" className="min-h-11 text-lg underline underline-offset-4" onClick={onUlang}>{EROH.ulang}</button></div>
    <details className="mt-12 text-lg"><summary className="min-h-11 cursor-pointer py-2 font-semibold underline underline-offset-4">{EROH.nyata.judul}</summary>{nyata.map((k) => <p key={k} className="mt-2 leading-snug">{k}</p>)}<ul className="mt-4 space-y-2">{sumber.map(([n, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer" className="underline underline-offset-4">{n}</a></li>)}</ul></details></div></main>;
}
type P = { onUlang: () => void };
export function AkhirEroh({ onUlang }: P) { const A = EROH.akhir; return <Bingkai asal="eroh" judul={A.judul} isi={A.isi} tanya={A.tanya} contoh={A.contoh} dalil={DALIL.eroh} nyata={EROH.nyata.isi} sumber={SUMBER_EROH} onUlang={onUlang}><p className="mt-12 text-xl leading-snug">{A.rumah}</p><a href={waBagi(A.wa)} target="_blank" rel="noreferrer" className={cn(tombol, "mt-4")}>{A.kirim}</a></Bingkai>; }
export function AkhirAngin({ onUlang }: P) { const A = ANGIN.akhir; return <Bingkai asal="angin" judul={A.judul} isi={A.isi} tanya={A.tanya} contoh={A.contoh} dalil={DALIL.angin} nyata={ANGIN.nyata} sumber={SUMBER_ANGIN} onUlang={onUlang} />; }
export function AkhirRimba({ onUlang }: P) {
  const A = RIMBA.akhir; return <Bingkai asal="rimba" judul={A.judul} isi={A.isi} tanya={A.tanya} contoh={A.contoh} dalil={DALIL.rimba} nyata={RIMBA.nyata} sumber={SUMBER_RIMBA} onUlang={onUlang}>
    <section className="mt-14"><h2 className={cn(tegas, "text-2xl leading-tight md:text-3xl")}>{A.sekolah}</h2>{A.sekolahIsi.map((x) => <p key={x} className="mt-3 text-lg leading-snug">{x}</p>)}<div className="mt-5 flex flex-wrap gap-2.5">{A.pilih.map(([n, q]) => <a key={n} href={cari(q)} target="_blank" rel="noreferrer" className={tombol}>{n}</a>)}</div><a href={waBagi(A.waIsi)} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center text-lg font-semibold underline underline-offset-4">{A.wa}</a></section></Bingkai>;
}

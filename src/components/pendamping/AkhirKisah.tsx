// Penutup kisah: dari hidup orang lain ke satu langkah di dekat siswa sendiri.
import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import RujukanDistress from "@/components/RujukanDistress";
import { ANGIN, EROH, LS_BIKIN, SUMBER_ANGIN, SUMBER_EROH } from "@/data/jendelaContent";
import { periksaDistress } from "@/lib/distress";
import { LS_AWAL_OBOR } from "@/lib/seratus";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";
import { waBagi } from "./bagian";
import { kecil, tegas, tinta, utama } from "./gayaKampung";
const kotak = cn(tinta, "mt-4 block w-full rounded-2xl bg-white p-4 font-body text-lg font-normal placeholder:text-[#22304a]/60");
function Bingkai({ judul, isi, nyata, sumber, onUlang, children }: { judul: string; isi: string; nyata: string[]; sumber: Array<[string, string]>; onUlang: () => void; children: ReactNode }) {
  return <main className="latar-kain min-h-screen px-5 pb-24 pt-12 text-[#22304a]"><div className="mx-auto max-w-xl"><h1 className={cn(tegas, "text-[2.6rem] leading-[1.02] md:text-6xl")}>{judul}</h1><p className="mt-5 text-xl leading-snug">{isi}</p>{children}
    <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2"><Link to="/jendela" className={cn(kecil, "inline-flex min-h-12 items-center")}>Jendela lain</Link><Link to="/seratus" className={cn(kecil, "inline-flex min-h-12 items-center")}>{EROH.akhir.kampung}</Link><button type="button" className="min-h-11 text-lg underline underline-offset-4" onClick={onUlang}>{EROH.ulang}</button></div>
    <details className="mt-12 text-lg"><summary className="min-h-11 cursor-pointer py-2 font-semibold underline underline-offset-4">{EROH.nyata.judul}</summary>{nyata.map((k) => <p key={k} className="mt-2 leading-snug">{k}</p>)}<ul className="mt-4 space-y-2">{sumber.map(([n, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer" className="underline underline-offset-4">{n}</a></li>)}</ul></details></div></main>;
}
export function AkhirEroh({ onUlang }: { onUlang: () => void }) {
  const A = EROH.akhir, [x, setX] = useState(""), nav = useNavigate(), D = periksaDistress(x), isi = x.trim();
  const mulai = () => { try { localStorage.setItem(LS_AWAL_OBOR, JSON.stringify({ berat: "tanya", aksi: A.aksi(isi) })); } catch { /* tetap dibuka tanpa titipan */ } track("jendela_mulai_sendiri", { value: "eroh" }); nav("/obor"); };
  return <Bingkai judul={A.judul} isi={A.isi} nyata={EROH.nyata.isi} sumber={SUMBER_EROH} onUlang={onUlang}>
    <form className="mt-10" onSubmit={(e) => { e.preventDefault(); if (isi && !D.cocok) mulai(); }}><label className={cn(tegas, "block text-2xl leading-tight md:text-3xl")}>{A.tanya}<textarea value={x} maxLength={160} rows={2} placeholder={A.contoh} onChange={(e) => setX(e.target.value)} className={kotak} /></label>{D.cocok ? <div className="mt-4"><RujukanDistress tingkat={D.tingkat ?? "tanda_berat"} onTutup={() => setX("")} /></div> : <><button type="submit" disabled={!isi} className={cn(utama, "mt-4 disabled:opacity-50")}>{A.simpan}</button><p className="mt-2 text-base">{A.simpanIsi}</p></>}</form>
    <p className="mt-12 text-xl leading-snug">{A.rumah}</p><a href={waBagi(A.wa)} target="_blank" rel="noreferrer" className={cn(kecil, "mt-4 inline-flex min-h-12 items-center")}>{A.kirim}</a>
  </Bingkai>;
}
const cari = (q: string, video: boolean) => (video ? "https://www.youtube.com/results?search_query=" : "https://www.google.com/search?q=") + encodeURIComponent(q);
/** Bukan daftar acak: lihat yang sudah ada, lihat bahan di sekitar, lalu jalan yang berurutan. */
export function AkhirAngin({ onUlang }: { onUlang: () => void }) {
  const A = ANGIN.akhir, [x, setX] = useState(""), [jadi, setJadi] = useState(""), nav = useNavigate(), D = periksaDistress(x), isi = x.trim();
  const susun = () => { try { sessionStorage.setItem(LS_BIKIN, jadi); } catch { /* tetap dibuka tanpa titipan */ } track("jendela_mulai_sendiri", { value: "angin" }); nav("/tangga"); }, h = cn(tegas, "text-2xl leading-tight"), tombol = cn(kecil, "inline-flex min-h-12 items-center");
  return <Bingkai judul={A.judul} isi={A.isi} nyata={ANGIN.nyata} sumber={SUMBER_ANGIN} onUlang={onUlang}>
    <form className="mt-10" onSubmit={(e) => { e.preventDefault(); if (isi && !D.cocok) setJadi(isi); }}><label className={cn(tegas, "block text-2xl leading-tight md:text-3xl")}>{A.tanya}<textarea value={x} maxLength={110} rows={2} placeholder={A.contoh} onChange={(e) => { setX(e.target.value); setJadi(""); }} className={kotak} /></label>{D.cocok ? <div className="mt-4"><RujukanDistress tingkat={D.tingkat ?? "tanda_berat"} onTutup={() => setX("")} /></div> : !jadi && <button type="submit" disabled={!isi} className={cn(utama, "mt-4 disabled:opacity-50")}>{A.susun}</button>}</form>
    {jadi && <ol aria-live="polite" className="mt-8 space-y-9 duration-500 animate-in fade-in motion-reduce:animate-none">
      <li><h2 className={h}>{A.satu}</h2><p className="mt-1.5 text-lg leading-snug">{A.satuIsi}</p><div className="mt-3 flex flex-wrap gap-2.5"><a href={cari(`cara membuat ${jadi} sederhana`, true)} target="_blank" rel="noreferrer" className={tombol}>{A.video}</a><a href={cari(`DIY low cost ${jadi} in English`, false)} target="_blank" rel="noreferrer" className={tombol}>{A.inggris}</a></div></li>
      <li><h2 className={h}>{A.dua}</h2><p className="mt-1.5 text-lg leading-snug">{A.duaIsi}</p><p className="mt-2 text-lg font-semibold leading-snug">{A.aman}</p></li>
      <li><h2 className={h}>{A.tiga}</h2><p className="mt-1.5 text-lg leading-snug">{A.tigaIsi}</p><button type="button" className={cn(utama, "mt-3")} onClick={susun}>{A.tombol}</button></li></ol>}
  </Bingkai>;
}

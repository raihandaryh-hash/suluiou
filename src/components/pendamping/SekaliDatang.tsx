// Satu kali datang, 45 menit: pembagian kelompok, urutan menit, dan kartu orang yang bisa dicetak.
import { useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { BABAK, bagiRegu, SEKALI as T, type CaraHP } from "@/data/sekaliDatangContent";
import { BISA } from "@/data/terlewatContent";
import { WAJAH } from "@/data/seratusContent";
import { WARGA } from "@/data/wargaContent";
import Sosok from "@/dunia/Gambar";
import { simpanKelas } from "@/lib/kampungBersama";
import { cn } from "@/lib/utils";
import { kecil, tegas, tinta, utama } from "./gayaKampung";

export default function SekaliDatang({ kode, awal }: { kode: string; awal: number }) {
  const [isi, setIsi] = useState(String(awal)), [hp, setHp] = useState<CaraHP>("satu"), R = bagiRegu(Number(isi)); let mulai = 0;
  return <section className={cn(tinta, "overflow-hidden rounded-[28px] bg-[#f6e9cd]")}>
    <div className="p-5 md:p-7"><h2 className={cn(tegas, "text-[1.9rem] leading-none md:text-4xl")}>{T.judul}</h2><p className="mt-3 max-w-xl text-lg leading-snug">{T.isi}</p>
      <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-4"><label className="text-base font-semibold">{T.jumlah}<input type="number" inputMode="numeric" min={1} max={60} value={isi} onChange={(e) => setIsi(e.target.value)} className={cn(tinta, "mt-1.5 block h-12 w-24 rounded-2xl border-2 bg-white px-3.5 text-lg")} /></label>
        <fieldset><legend className="text-base font-semibold">{T.hp}</legend><div className={cn(tinta, "mt-1.5 flex overflow-hidden rounded-full border-2 bg-white")}>{(["satu", "tanpa"] as CaraHP[]).map((x, i) => <button key={x} type="button" aria-pressed={hp === x} onClick={() => setHp(x)} className={cn("min-h-11 px-4 text-base font-bold", i && "border-l-2 border-[#22304a]", hp === x && "bg-[#ffc22e]")}>{T[x]}</button>)}</div></fieldset></div>
      <p aria-live="polite" className={cn(tegas, "mt-6 text-2xl")}>{T.regu(R.length)}</p>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">{R.map((r) => <li key={r.w} className="flex items-end gap-2.5"><Sosok g={`orang_${r.w}`} k={1.5} /><span className="text-base leading-tight"><b className="block">{WARGA[r.w].nama}</b>{T.anak(r.n)}</span></li>)}</ul></div>
    <ol className="border-t-[2.5px] border-[#22304a] bg-white">{BABAK.map((b) => { const m = mulai; mulai += b.menit; return <li key={b.judul} className="grid grid-cols-[4.2rem_1fr] gap-x-4 border-b-2 border-[#22304a]/15 px-5 py-4 last:border-0 md:px-7"><span className={cn(tegas, "text-xl leading-tight tabular-nums")}>{m}–{mulai}</span><div><h3 className={cn(tegas, "text-xl leading-tight")}>{b.judul}</h3><p className="mt-1 text-lg leading-snug">{b.isi[hp]}</p><p className="mt-1 text-base">HP: {b.hp[hp].toLowerCase()}</p></div></li>; })}</ol>
    <div className="border-t-[2.5px] border-[#22304a] p-5 md:p-7"><div className="flex flex-wrap gap-2.5"><button type="button" className={utama} onClick={() => window.print()}>{T.cetak}</button><Link to={kode ? `/seratus?kelas=${kode}` : "/seratus"} onClick={() => kode && simpanKelas(kode)} className={cn(kecil, "inline-flex min-h-12 items-center")}>{T.layar}</Link></div>
      <p className="mt-5 text-lg leading-snug"><b>{T.sesudah}.</b> {T.sesudahIsi}</p><p className="mt-3 text-base leading-snug">{T.berat}</p></div>
    {createPortal(<div className="kartu-cetak hidden text-black print:grid">{R.map((r) => <article key={r.w}><div className="flex items-end gap-4"><Sosok g={`orang_${r.w}`} k={2} /><p className="text-[13pt] leading-tight"><b className="block text-[20pt]">{WARGA[r.w].nama}</b>{WARGA[r.w].siapa}</p></div><div className="mt-3 space-y-1.5 text-[14pt] font-semibold leading-snug">{WAJAH[r.w].rasa.map((k) => <p key={k}>{k}</p>)}</div><p className="mt-3 text-[11.5pt] leading-snug"><b>{T.kartuBisa}:</b> {BISA[r.w].isi}</p><p className="garis-tulis mt-3 text-[11.5pt]">{T.kartuTulis}</p><p className="garis-tulis mt-3 text-[11.5pt]">{T.kartuJanji}</p></article>)}</div>, document.body)}
  </section>;
}

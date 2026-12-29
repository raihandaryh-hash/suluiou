// Di balik tirai: hal yang dilihat siswa tiap hari dan jarang dijelaskan. Satu halaman daftar, satu halaman untuk tiap tirai.
import { Ujung } from "@/components/pendamping/Ujung";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, Phone, Scissors } from "lucide-react";
import { AplikasiPinjol, BacaPesan, KursiBandar, LewatiMain } from "@/components/pendamping/Jebakan";
import { kecil, tegas, tinta, utama } from "@/components/pendamping/gayaKampung";
import { HADIS_TIRAI as H, LINGKAR, TEKS_TIRAI as T, TIRAI, TRIK, URUTAN_TIRAI, type IdTirai, type IdTrik } from "@/data/tiraiContent";
import { alamatSitus } from "@/lib/alamat";
import { catatTanda } from "@/lib/menara";
import { bacaTrik, catatTrik } from "@/lib/tirai";
import { cn } from "@/lib/utils";

const h2 = cn(tegas, "text-[1.95rem] leading-none md:text-4xl"), garis = "font-medium underline underline-offset-4";
export default function Tirai() {
  const { id } = useParams(); if (!id) return <Daftar />;
  return id in TIRAI ? <Satu key={id} id={id as IdTirai} /> : <Navigate to="/tirai" replace />;
}
function Kain({ sisi, buka }: { sisi: "kiri" | "kanan"; buka: boolean }) {
  return <div aria-hidden className={cn("kain absolute inset-y-0 w-[51%] transition-transform duration-[1400ms] ease-[cubic-bezier(.7,0,.2,1)] motion-reduce:transition-none", sisi === "kiri" ? "left-0 origin-left border-r-[3px]" : "right-0 origin-right border-l-[3px]", buka && (sisi === "kiri" ? "-translate-x-[94%]" : "translate-x-[94%]"))} />;
}
function Satu({ id }: { id: IdTirai }) {
  const x = TIRAI[id], [buka, setBuka] = useState(false), [tahu, setTahu] = useState(false), [trik, setTrik] = useState(bacaTrik), [kabar, setKabar] = useState(""), isi = useRef<HTMLHeadingElement>(null), lanjut = URUTAN_TIRAI[(URUTAN_TIRAI.indexOf(id) + 1) % URUTAN_TIRAI.length];
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const kenal = (t: IdTrik) => setTrik(catatTrik(t)), selesai = () => { setTahu(true); catatTanda("tirai"); }, main = { onTrik: kenal, onSelesai: selesai };
  const [kutip, saran] = x.ortu.split(/” ?/);
  const kelas = [x.nama, "", T.kelasAturan, "", ...x.adegan, "", ...x.kelas.map((k, n) => `${n + 1}. ${k}`), "", alamatSitus(`/tirai/${id}`)].join("\n");
  const salin = async () => { try { await navigator.clipboard.writeText(kelas); setKabar(T.tersalin); } catch { setKabar(kelas); } };
  return <main className="min-h-screen overflow-x-clip bg-[#f3f8f7] pb-24 text-[#22304a]">
    <header className={cn("relative overflow-hidden bg-[#16213c] text-white transition-[min-height] duration-[1400ms] motion-reduce:transition-none", buka ? "min-h-0" : "min-h-[100svh]")}>
      <div className={cn("mx-auto max-w-3xl px-8 pb-10 pt-20 transition-opacity delay-300 duration-1000 md:px-5", buka ? "opacity-100" : "opacity-0")} aria-hidden={!buka}><h1 ref={isi} tabIndex={-1} className={cn(tegas, "text-[2.7rem] leading-[0.98] [text-wrap:balance] focus:outline-none md:text-7xl")}>{x.nama}</h1>
        <p className="mt-6 text-base">{T.sekolah}</p><p className="font-tulis text-[1.7rem] font-bold leading-tight md:text-3xl">“{x.sekolah}”</p><p className="mt-5 text-base">{T.kosong}</p><p className="max-w-[56ch] text-xl leading-snug md:text-2xl">{x.kosong}</p></div>
      <Kain sisi="kiri" buka={buka} /><Kain sisi="kanan" buka={buka} />
      {!buka && <div className="absolute inset-0 flex flex-col justify-center px-6"><div className="mx-auto w-full max-w-2xl">{x.adegan.map((k, i) => <p key={k} className="mb-4 font-tulis text-[1.8rem] font-bold leading-[1.18] fill-mode-both duration-700 [text-shadow:0_2px_0_#5e1410] animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none md:text-[2.7rem]" style={{ animationDelay: `${300 + i * 1300}ms` }}>{k}</p>)}<button type="button" className={cn(utama, "mt-5 min-h-14 px-8 text-xl")} onClick={() => { setBuka(true); window.setTimeout(() => isi.current?.focus({ preventScroll: true }), 50); }}>{T.tarik}</button></div></div>}
      <Link to="/tirai" className={cn(kecil, "absolute left-4 top-4 inline-flex items-center gap-2")}><ArrowLeft aria-hidden className="h-5 w-5" />{T.semua}</Link>
    </header>
    {buka && <div className="mx-auto max-w-3xl space-y-14 px-5 pt-10">
      <section><h2 className={h2}>{x.mainJudul}</h2><p className="mb-5 mt-3 max-w-[60ch] text-lg leading-snug">{x.mainIsi}</p>{x.main === "bandar" ? <KursiBandar {...main} /> : x.main === "pinjol" ? <AplikasiPinjol {...main} /> : <BacaPesan isi={x.pesan!} {...main} />}{!tahu && <LewatiMain onLewati={selesai} />}</section>
      {tahu && <>
        <section className="relative left-1/2 w-screen -translate-x-1/2 bg-[#16213c] py-14 text-white duration-1000 animate-in fade-in motion-reduce:animate-none"><div className="mx-auto max-w-3xl px-5"><h2 className="text-lg font-semibold">{T.tampar}</h2><div className="mt-4 space-y-5">{x.tampar.map((k) => <p key={k} className={cn(tegas, "text-[2.1rem] leading-[1.06] [text-wrap:balance] md:text-6xl")}>{k}</p>)}</div>
          <dl className="mt-10 space-y-6 border-t-2 border-white/25 pt-6">{x.angka.map((a) => <div key={a.n}><dt className={cn(tegas, "text-4xl leading-none text-[#ffc22e]")}>{a.n}</dt><dd className="mt-1.5 max-w-[60ch] text-lg leading-snug">{a.isi} <a href={a.u} target="_blank" rel="noopener noreferrer" className={cn("text-base", garis)}>{a.s}</a></dd></div>)}</dl></div></section>
        <section><h2 className={h2}>{T.tawar}</h2><ul className="mt-4 space-y-3">{x.tawar.map((k) => <li key={k} className="font-tulis text-[1.5rem] font-bold leading-[1.22] md:text-[1.75rem]">{k}</li>)}</ul></section>
        <section><h2 className={h2}>{x.rumah.judul}</h2><ol className="mt-4 divide-y-2 divide-[#22304a]/15">{x.rumah.isi.map((k) => <li key={k} className="max-w-[64ch] py-3.5 text-lg leading-relaxed">{k}</li>)}</ol>
          <h3 className="mt-6 font-body text-xl font-bold">{T.bantu}</h3><ul className="mt-3 grid gap-3">{x.bantu.map((b) => <li key={b.nama} className={cn(tinta, "rounded-[20px] border-2 bg-white p-4")}><p className="text-lg font-bold leading-tight">{b.nama}</p><p className="mt-1 text-base leading-snug">{b.isi}</p>{(b.telp || b.u) && <div className="mt-2 flex flex-wrap gap-x-5">{b.telp && <a href={`tel:${b.telp.replace(" ekstensi ", ",")}`} className={cn("inline-flex min-h-11 items-center gap-2 text-lg", garis)}><Phone aria-hidden className="h-5 w-5" />{T.telepon} {b.telp}</a>}{b.u && <a href={b.u} target="_blank" rel="noopener noreferrer" className={cn("inline-flex min-h-11 items-center text-base", garis)}>{new URL(b.u).hostname.replace("www.", "")}</a>}</div>}</li>)}</ul></section>
        <section className={cn(tinta, "rounded-[28px] bg-[#ffc22e] p-6 md:p-8")}><h2 className={h2}>{T.suar}</h2><p className="mt-3 text-lg">{T.suarIsi}</p><Link to={`/seratus?w=${x.w}`} className={cn(utama, "mt-5 inline-flex items-center bg-white hover:bg-[#fff3cf]")}>{T.suarTombol}</Link><p className="mt-3"><Link to={`/baca/${x.w}`} className={cn("inline-flex min-h-11 items-center text-base", garis)}>{T.dalam}</Link></p></section>
        <BukuTrik trik={trik} />
        <section><h2 className={h2}>{T.dewasa}</h2><p className="mt-2 text-lg">{T.dewasaIsi}</p><h3 className="mt-6 font-body text-xl font-bold">{T.ortu}</h3><p className="mt-2 font-tulis text-[1.5rem] font-bold leading-[1.22]">{kutip}”</p>{saran && <p className="mt-2 text-lg leading-snug">{saran}</p>}<h3 className="mt-7 font-body text-xl font-bold">{T.kelas}</h3><p className="mt-1 text-base">{T.kelasAturan}</p><ol className="mt-3 list-decimal space-y-2 pl-5 text-lg leading-snug">{x.kelas.map((k) => <li key={k}>{k}</li>)}</ol><button type="button" className={cn(kecil, "mt-4")} onClick={() => void salin()}>{T.salin}</button><p role="status" className="mt-2 whitespace-pre-wrap break-words text-base">{kabar}</p></section></>}
      <Ujung di="tirai" />
      <Link to={`/tirai/${lanjut}`} className={cn(tinta, "kain-baris block rounded-[24px] p-6 text-white")}><span className="text-base">{T.lain}</span><span className={cn(tegas, "mt-1 block text-3xl leading-tight md:text-4xl")}>{TIRAI[lanjut].nama}</span></Link>
    </div>}</main>;
}
function BukuTrik({ trik }: { trik: IdTrik[] }) {
  const n = trik.filter((t) => t in TRIK).length;
  return <section id="trik" className="scroll-mt-4"><h2 className={h2}>{T.trik}</h2><p className="mt-2 max-w-[60ch] text-lg leading-snug">{T.trikIsi(n)}</p><ul className="mt-5 grid gap-x-8 md:grid-cols-2">{(Object.keys(TRIK) as IdTrik[]).map((t) => { const ada = trik.includes(t); return <li key={t} className="border-t-2 border-[#22304a]/20"><details><summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 py-2.5 hover:bg-[#fff3cf] [&::-webkit-details-marker]:hidden"><span aria-hidden className={cn("h-5 w-5 shrink-0 rounded-full border-2 border-[#22304a]", ada ? "bg-[#ffc22e]" : "bg-white")} /><span className="text-xl font-bold leading-tight">{TRIK[t].nama}{!ada && <span className="sr-only"> ({T.belum})</span>}</span></summary><div className="pb-4 pl-8 text-lg leading-snug"><p>{TRIK[t].isi}</p><p className="mt-2">{TRIK[t].juga}</p></div></details></li>; })}</ul></section>;
}
function Daftar() {
  const [trik] = useState(bacaTrik);
  return <main className="min-h-screen bg-[#f3f8f7] pb-24 text-[#22304a]">
    <header className="kain-kepala relative border-b-[3px] border-[#22304a] text-white"><div className="mx-auto max-w-5xl px-5 pb-12 pt-4"><Link to="/seratus" aria-label="Ke kampung" className={cn(kecil, "inline-grid w-11 place-items-center px-0")}><ArrowLeft aria-hidden className="h-5 w-5" /></Link><h1 className={cn(tegas, "mt-8 text-[3.4rem] leading-[0.92] md:text-8xl")}>{T.judul}</h1><p className="mt-5 max-w-[30ch] font-tulis text-[1.7rem] font-bold leading-[1.18] md:text-[2.2rem]">{T.buka}</p></div></header>
    <div className="mx-auto max-w-5xl space-y-16 px-5 pt-9">
      <figure className="max-w-3xl"><p dir="rtl" lang="ar" className="text-right text-[1.75rem] leading-[2.1] [font-family:Amiri,serif] md:text-[2.2rem]">{H.arab}</p><blockquote className="mt-4 text-xl leading-snug md:text-2xl">“{H.arti}”</blockquote><figcaption className="mt-2 text-base">{H.siapa}. <a href={H.u} target="_blank" rel="noopener noreferrer" className={garis}>{H.rujuk}</a>. <a href={H.ut} target="_blank" rel="noopener noreferrer" className={garis}>{H.terjemah}</a></figcaption></figure>
      <section><p className="max-w-[60ch] text-lg leading-relaxed md:text-xl">{T.isi}</p><p className="mt-3 text-base">{T.aman}</p>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">{URUTAN_TIRAI.map((k, i) => <li key={k} className={cn(!i && "md:col-span-2")}><Link to={`/tirai/${k}`} className={cn(tinta, "kain-baris flex h-full min-h-44 flex-col justify-between gap-5 rounded-[26px] p-5 text-white transition-transform hover:-translate-y-0.5 motion-reduce:transition-none md:p-7")}><span className="max-w-[34ch] font-tulis text-[1.45rem] font-bold leading-[1.2] md:text-[1.7rem]">{TIRAI[k].adegan[0]}</span><span className={cn(tegas, "text-[1.9rem] leading-none md:text-4xl")}>{TIRAI[k].nama}</span></Link></li>)}</ul></section>
      <Lingkaran /><BukuTrik trik={trik} />
      <section><h2 className={h2}>{T.kenapa}</h2><div className="mt-5 grid gap-8 md:grid-cols-3">{T.bukti.map((b) => <article key={b.b}><h3 className="font-body text-xl font-bold leading-tight">{b.b}</h3><p className="mt-2 text-lg leading-snug">{b.i}</p><a href={b.u} target="_blank" rel="noopener noreferrer" className={cn("mt-1 inline-block py-2 text-base", garis)}>{b.s}</a></article>)}</div></section>
    </div></main>;
}
/** Lingkaran masalah yang bisa diputus di titik mana pun. Sesudah diputus, yang di bawahnya ikut memudar. */
function Lingkaran() {
  const [p, setP] = useState<number | null>(null);
  return <section><h2 className={h2}>{T.lingkar}</h2><p className="mt-2 max-w-[60ch] text-lg leading-snug">{T.lingkarIsi}</p>
    <ol className="relative mt-6 max-w-2xl">{LINGKAR.map((l, i) => { const ini = p === i, lewat = p !== null && i > p; return <li key={l.k} className="relative pb-3 pl-10"><span aria-hidden className={cn("absolute bottom-0 left-[13px] top-0 w-[6px] transition-colors duration-500", ini || lewat ? "bg-[#66b48a]/40" : "bg-[#e8513a]", !i && "top-6 rounded-t-full")} /><span aria-hidden className={cn("absolute left-1 top-4 grid h-6 w-6 place-items-center rounded-full border-2 border-[#22304a]", ini ? "bg-[#66b48a]" : lewat ? "bg-white" : "bg-[#e8513a]")}>{ini && <Scissors className="h-3.5 w-3.5" />}</span>
      <button type="button" aria-expanded={ini} onClick={() => setP(ini ? null : i)} className={cn("min-h-14 w-full py-2.5 text-left text-xl font-bold leading-tight transition-opacity duration-500 hover:underline md:text-2xl", lewat && "opacity-35")}>{l.k}</button>
      {ini && <div className={cn(tinta, "mb-2 rounded-[20px] border-2 bg-[#dff3ea] p-4 duration-300 animate-in fade-in motion-reduce:animate-none")}><p className="text-base font-semibold">{T.putus}</p><p className="mt-1 text-lg leading-snug">{l.potong}</p>{l.ke && <Link to={l.ke} className={cn(kecil, "mt-3 inline-flex items-center")}>{T.kerjakan}</Link>}</div>}
      {l.angka && <p className={cn("text-base leading-snug transition-opacity", lewat && "opacity-35")}>{l.angka.isi} <a href={l.angka.u} target="_blank" rel="noopener noreferrer" className={garis}>{l.angka.s}</a></p>}</li>; })}</ol>
    <p aria-live="polite" className="mt-1 max-w-2xl pl-10 font-tulis text-[1.5rem] font-bold leading-tight">{p === null ? T.ulang : T.ulangPutus}</p></section>;
}

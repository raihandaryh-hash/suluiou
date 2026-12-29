// Rumah baca: pintu ke semua angka, penelitian, istilah, dan skill di Sulu.
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Download, Search } from "lucide-react";
import { kecil, tegas, tinta } from "@/components/pendamping/gayaKampung";
import { BACA as B, BERKAS } from "@/data/berkasContent";
import { URUTAN, WAJAH } from "@/data/seratusContent";
import { catatTanda } from "@/lib/menara";
import { ANGKA, barisKab, cariRak, csvDaerah, TEMA_ANGKA, UKURAN } from "@/lib/rakBaca";
import { bacaTempat, cari, muatData, type Data } from "@/lib/seratus";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const h2 = cn(tegas, "text-[2rem] leading-none md:text-5xl"), isian = cn(tinta, "min-h-14 w-full rounded-full border-[2.5px] bg-white px-5 text-lg placeholder:text-[#22304a]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22304a]"), pil = (ya: boolean) => cn(tinta, "min-h-11 shrink-0 rounded-full border-2 px-4 text-base font-semibold", ya ? "bg-[#ffc22e]" : "bg-white hover:bg-[#fff3cf]");
const koma = (n: number) => (Math.round(n * 10) / 10).toLocaleString("id-ID", { minimumFractionDigits: 1 });
export default function Baca() {
  const { hash } = useLocation(), [q, setQ] = useState(""), H = useMemo(() => cariRak(q), [q]), [tema, setTema] = useState(""), [D, setD] = useState<Data | null>(null);
  useEffect(() => { void muatData().then(setD).catch(() => setD(null)); track("rumah_baca", {}); }, []);
  // Tautan dari pencarian membuka angka yang dituju.
  useEffect(() => { if (!hash) return; const id = decodeURIComponent(hash.slice(1)); setQ(""); setTema(""); const j = window.setTimeout(() => { const e = document.getElementById(id); if (e instanceof HTMLDetailsElement) e.open = true; e?.scrollIntoView({ block: "start" }); }, 80); return () => window.clearTimeout(j); }, [hash, D]);
  return <main className="min-h-screen bg-[#f3f8f7] pb-24 text-[#22304a]">
    <header className="border-b-[2.5px] border-[#22304a] bg-[#74cfc4]"><div className="mx-auto max-w-5xl px-5 pb-9 pt-4"><Link to="/seratus" className={cn(kecil, "inline-grid w-11 place-items-center px-0")} aria-label="Ke kampung"><ArrowLeft aria-hidden className="h-5 w-5" /></Link>
      <h1 className={cn(tegas, "mt-6 text-[3.2rem] leading-[0.95] md:text-8xl")}>{B.judul}</h1><p className="mt-3 max-w-[56ch] text-lg leading-snug md:text-xl">{B.isi}</p>
      <label className="relative mt-6 block max-w-2xl"><span className="sr-only">{B.cari}</span><Search aria-hidden className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={B.cariContoh} className={cn(isian, "pl-12")} /></label></div></header>
    <div className="mx-auto max-w-5xl space-y-16 px-5 pt-9">
      {q.trim().length > 1 && <section aria-live="polite"><p className="text-lg font-semibold">{H.length ? B.hasil(H.length) : B.kosong}</p><ul className="mt-2 divide-y-2 divide-[#22304a]/15">{H.map((x) => <li key={`${x.jenis}${x.judul}${x.ke}`}><Link to={x.ke} className="block py-3 hover:bg-[#fff3cf]"><span className="text-base">{x.jenis}</span><span className="block text-lg font-bold leading-snug">{x.judul}</span><span className="line-clamp-2 text-base leading-snug">{x.isi}</span></Link></li>)}</ul></section>}
      <section><h2 className={h2}>{B.berkas}</h2><p className="mt-2 text-lg">{B.berkasIsi}</p><ul className="mt-6 grid gap-x-8 md:grid-cols-2">{URUTAN.map((w) => <li key={w} className="border-t-2 border-[#22304a]/20"><Link to={`/baca/${w}`} className="block py-4 hover:bg-[#fff3cf]"><span className="block text-base">{WAJAH[w].label}</span><span className={cn(tegas, "block text-2xl leading-tight")}>{BERKAS[w].tanya}</span></Link></li>)}</ul></section>
      <section id="daerah" className="scroll-mt-4"><h2 className={h2}>{B.daerah}</h2><p className="mt-2 text-lg">{B.daerahIsi}</p>{D && <Banding D={D} />}</section>
      <section id="dunia" className="scroll-mt-4"><h2 className={h2}>{B.dunia}</h2><p className="mt-2 text-lg">{B.duniaIsi}</p><div className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">{["", ...TEMA_ANGKA].map((t) => <button key={t} type="button" aria-pressed={tema === t} onClick={() => setTema(t)} className={pil(tema === t)}>{t || B.semua}</button>)}</div>
        <div className="mt-5 grid items-start gap-x-8 md:grid-cols-2">{ANGKA.filter((a) => !tema || a.tema === tema).map((a) => <details key={a.id} id={a.id} className="group scroll-mt-4 border-t-2 border-[#22304a]/20"><summary className="grid cursor-pointer list-none grid-cols-[8.5rem_1fr] items-baseline gap-4 py-3.5 hover:bg-[#fff3cf] [&::-webkit-details-marker]:hidden"><span className={cn(tegas, "text-[1.65rem] leading-none [overflow-wrap:anywhere]")}>{a.nilai}</span><span className="text-lg leading-snug underline-offset-4 group-hover:underline">{a.label}</span></summary><div className="pb-5"><p className="max-w-[62ch] text-lg leading-relaxed">{a.isi}</p><p className="mt-2 text-base">{B.sumber}: {a.u[0] ? <a href={a.u[0]} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{a.sumber}</a> : a.sumber}</p></div></details>)}</div></section>
      <section><h2 className={h2}>{B.lain}</h2><ul className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3">{B.rak.map(([u, n, i]) => <li key={u}><Link to={u} className={cn(tinta, "block h-full rounded-[22px] bg-white p-4 hover:bg-[#fff3cf]")}><span className="block text-xl font-bold leading-tight">{n}</span><span className="mt-1 block text-base leading-snug">{i}</span></Link></li>)}</ul></section>
    </div></main>;
}
function Banding({ D }: { D: Data }) {
  const [t] = useState(bacaTempat), [id, setId] = useState<(typeof UKURAN)[number]["id"]>("uang"), [q, setQ] = useState(""), [n, setN] = useState(12), u = UKURAN.find((x) => x.id === id)!, R = useMemo(() => barisKab(D, u.i), [D, u.i]), maks = R[0].n, tengah = R[Math.floor(R.length / 2)].n, aku = t ? R.findIndex((r) => r.kode === t.kode) : -1;
  const T = q.trim() ? cari(R, (r) => r.nama, q, 40) : R.slice(0, n), pakai = () => catatTanda("daerah");
  const unduh = () => { const a = document.createElement("a"), l = URL.createObjectURL(new Blob([`\ufeff${csvDaerah(D)}`], { type: "text/csv;charset=utf-8" })); a.href = l; a.download = "sulu-514-kabupaten-kota.csv"; a.click(); window.setTimeout(() => URL.revokeObjectURL(l), 2000); pakai(); };
  const baris = (r: (typeof R)[number], i: number, tanda = false) => <li key={`${r.kode}${tanda}`} className={cn("grid grid-cols-[1fr_auto] items-center gap-x-4 border-t-2 border-[#22304a]/15 py-2.5", tanda && "rounded-xl border-0 bg-[#ffc22e] px-3")}><span className="text-lg font-semibold leading-tight">{r.nama}<span className="ml-2 whitespace-nowrap text-base font-normal">{B.urut(i + 1, R.length)}</span></span><span className={cn(tegas, "text-xl")}>{koma(r.n)}</span><span aria-hidden className="col-span-2 mt-1.5 h-2.5 rounded-full bg-[#22304a]" style={{ width: `${Math.max(1, (100 * r.n) / maks)}%` }} /></li>;
  return <div className="mt-5"><div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">{UKURAN.map((x) => <button key={x.id} type="button" aria-pressed={id === x.id} className={pil(id === x.id)} onClick={() => { setId(x.id); setN(12); pakai(); }}>{x.label}</button>)}</div>
    <input type="search" aria-label={B.daerahCari} placeholder={B.daerahCari} value={q} onChange={(e) => { setQ(e.target.value); pakai(); }} className={cn(isian, "mt-4 max-w-md")} />
    <p className="mt-4 text-lg font-semibold">{u.label}, {u.per}. {B.tengah}: {koma(tengah)}.</p><p className="text-base">{B.sumber}: {u.s}</p>
    <ol className="mt-3">{!q.trim() && aku >= 0 && baris(R[aku], aku, true)}{T.map((r) => baris(r, R.indexOf(r)))}</ol>{q.trim() && !T.length && <p className="mt-2 text-lg">{B.takAda}</p>}
    <div className="mt-4 flex flex-wrap items-center gap-3">{!q.trim() && n < R.length && <button type="button" className={kecil} onClick={() => setN(n + 40)}>{B.lagi}</button>}<button type="button" className={cn(kecil, "inline-flex items-center gap-2")} onClick={unduh}><Download aria-hidden className="h-5 w-5" />{B.unduh}</button></div></div>;
}

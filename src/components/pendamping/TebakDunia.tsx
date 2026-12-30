// Lima potret Indonesia yang ditebak dulu di atas seratus orang, baru dibuka.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { User } from "lucide-react";
import SumberTeks from "@/components/SumberTeks";
import { TEBAK, TEKS_TEBAK as T, type Tebak } from "@/data/tebakContent";
import { useAuth } from "@/hooks/useAuth";
import { bacaTebak, rataMeleset, tulisTebak, type Tebakan } from "@/lib/tebak";
import { pemilikCatatan, upsertNote } from "@/lib/notes";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";
import { kecil, tegas, tinta, utama } from "./gayaKampung";

const garis = "inline-flex min-h-11 items-center text-base font-medium underline underline-offset-4";
/** Seratus orang. Kuning = kenyataan; garis putus = tebakan yang meleset di atasnya. */
function Seratus({ x, g, buka, onPilih }: { x: Tebak; g: number; buka: boolean; onPilih: (n: number) => void }) {
  const n = Math.round(x.n);
  return <div aria-hidden className="grid grid-cols-10 gap-1 md:grid-cols-[repeat(20,minmax(0,1fr))]">{Array.from({ length: 100 }, (_, i) => { const nyata = buka && i < n, tebak = i < g; return <button key={i} type="button" tabIndex={-1} disabled={buka} onClick={() => onPilih(i + 1)} style={buka && i < n ? { transitionDelay: `${i * 14}ms` } : undefined}
    className={cn("grid aspect-square place-items-center rounded-full border-2 transition-colors duration-300 motion-reduce:transition-none", nyata ? "border-[#22304a] bg-[#ffc22e]" : tebak ? (buka ? "border-dashed border-[#22304a]/60 bg-transparent" : "border-[#22304a] bg-[#22304a] text-white") : "border-[#22304a]/25 bg-white text-[#22304a]/35")}>{x.satuan === "orang" ? <User className="h-[62%] w-[62%]" strokeWidth={2.6} /> : <span className="text-[0.7rem] font-bold leading-none">Rp</span>}</button>; })}</div>;
}
export default function TebakDunia({ siswa, bulan }: { siswa: boolean; bulan: number }) {
  const { user, loading } = useAuth(), [J, setJ] = useState<Tebakan>(bacaTebak), [i, setI] = useState(() => { const x = bacaTebak(), k = TEBAK.findIndex((t) => !(t.id in x)); return k < 0 ? TEBAK.length : k; }), [g, setG] = useState(50), [usik, setUsik] = useState(""), judul = useRef<HTMLHeadingElement>(null), pindah = useRef(false), isi = useRef<HTMLElement>(null);
  useEffect(() => { if (pindah.current) judul.current?.focus({ preventScroll: true }); }, [i]);
  const ke = (n: number) => { pindah.current = true; setI(n); setG(50); document.getElementById("tebak")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const x = TEBAK[i], buka = Boolean(x && x.id in J), t = buka ? J[x.id] : g, kartu = cn(tinta, "rounded-[28px] bg-white p-5 md:p-8");
  const simpan = (k: Tebak) => { setUsik(k.id); if (!loading) upsertNote(pemilikCatatan(user?.id), "insight", "tebak", T.catatan, `${k.pendek}. ${k.isi}`); track("tebak_usik", { value: k.id }); };
  return <section id="tebak" className="mx-auto max-w-4xl scroll-mt-28 px-5 pb-6 pt-8 text-[#22304a] md:pt-14">
    <h1 className={cn(tegas, "text-[3.2rem] leading-[0.95] md:text-7xl")}>{T.judul}</h1><p className="mt-4 max-w-xl text-lg leading-snug md:text-xl">{T.isi[siswa ? "siswa" : "dewasa"]}</p>
    <ol className="mt-6 flex gap-2" aria-label="Pertanyaan">{TEBAK.map((k, n) => <li key={k.id} className="flex-1"><button type="button" disabled={!(k.id in J) && n !== i} aria-current={n === i} aria-label={`Pertanyaan ${n + 1}`} onClick={() => ke(n)} className="flex min-h-11 w-full items-center"><span className={cn("h-3 w-full rounded-full border-2 border-[#22304a]", k.id in J ? "bg-[#ffc22e]" : n === i ? "bg-[#22304a]" : "bg-white")} /></button></li>)}</ol>
    {x ? <article key={x.id} ref={isi} className={cn(kartu, "mt-2 scroll-mt-28 duration-300 animate-in fade-in motion-reduce:animate-none")}>
      <h2 ref={judul} tabIndex={-1} className={cn(tegas, "text-[1.7rem] leading-[1.08] outline-none md:text-4xl")}>{x.tanya}</h2>
      {buka && <div aria-live="polite" className="mt-4 flex flex-wrap items-end gap-x-5 gap-y-1 duration-700 animate-in fade-in motion-reduce:animate-none"><p className={cn(tegas, "text-[4.6rem] leading-[0.85] md:text-8xl")}>{x.angka}</p><p className="pb-1 text-lg font-semibold leading-snug">{T.beda(siswa, t, x.n)}</p></div>}
      <div className="mt-5"><Seratus x={x} g={t} buka={buka} onPilih={setG} /></div>
      {!buka ? <><label className="mt-5 block text-lg font-semibold"><span aria-live="polite">{T.tebakan(siswa, g, x.satuan)}</span><input type="range" min={0} max={100} value={g} aria-label={T.geser} onChange={(e) => setG(Number(e.target.value))} className="mt-2 h-11 w-full cursor-pointer accent-[#22304a]" /></label>
        <button type="button" className={cn(utama, "mt-3 w-full md:w-auto")} onClick={() => { const y = { ...J, [x.id]: g }; setJ(y); tulisTebak(y); track("tebak", { value: x.id }); isi.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>{T.buka}</button></>
      : <div className="mt-6 duration-700 animate-in fade-in motion-reduce:animate-none">
        <p className="max-w-[62ch] text-xl leading-snug">{x.isi}</p><p className="mt-3 max-w-[62ch] text-xl font-semibold leading-snug">{x.peluang}</p>
        <p className="mt-3 text-base leading-snug">{T.sumber}: <SumberTeks teks={x.sumber} /></p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2"><button type="button" className={utama} onClick={() => ke(i + 1)}>{i === TEBAK.length - 1 ? T.hasil : T.lanjut}</button>{x.w && <Link className={garis} to={`/seratus?w=${x.w}`}>{T.orang}</Link>}{x.tolong && <Link className={garis} to="/bila-tidak-baik-baik-saja">{T.tolong}</Link>}</div></div>}
    </article>
    : <article className={cn(kartu, "mt-2 duration-300 animate-in fade-in motion-reduce:animate-none")}><h2 ref={judul} tabIndex={-1} className={cn(tegas, "text-[1.9rem] leading-none outline-none md:text-5xl")}>{T.rata(siswa, rataMeleset(J))}</h2><p className="mt-3 text-lg leading-snug">{T.rataIsi}</p>
      <p className="mt-7 text-xl font-semibold">{siswa ? T.usik : T.usikDewasa}</p><p className="mt-1 text-base leading-snug">{siswa ? T.usikIsi : T.usikIsiDewasa}</p>
      <ul className="mt-3 divide-y-2 divide-[#22304a]/15">{TEBAK.map((k) => <li key={k.id}><button type="button" aria-pressed={usik === k.id} onClick={() => simpan(k)} className={cn("grid min-h-16 w-full grid-cols-[5.6rem_1fr] items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-[#fff3cf]", usik === k.id && "bg-[#ffc22e] hover:bg-[#ffc22e]")}><span className={cn(tegas, "text-2xl leading-none")}>{k.angka}</span><span className="text-lg font-semibold leading-tight">{k.pendek}</span></button></li>)}</ul>
      <p role="status" className="mt-3 min-h-6 text-base">{usik && T.tersimpan}</p>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">{usik && <Link to="/jalan-bakti" className={cn(utama, "inline-flex items-center")}>{T.rancang}</Link>}<button type="button" className={kecil} onClick={() => { setJ({}); tulisTebak({}); setUsik(""); ke(0); }}>{T.ulang}</button></div>
      <p className="mt-6 text-lg leading-snug">{T.sisa(bulan)}</p></article>}
  </section>;
}
/** Diagram batang yang ditebak dulu: ketuk satu batang, lalu panjangnya terbuka. */
export function TebakBatang({ tanya, B, satuan, catatan }: { tanya: string; B: Array<{ nama: string; n: number }>; satuan: string; catatan: string }) {
  const [p, setP] = useState<string | null>(null), maks = Math.max(...B.map((b) => b.n)), juara = B.find((b) => b.n === maks)!;
  return <div><p className="text-xl font-semibold leading-snug">{tanya}</p><p aria-live="polite" className="mt-1 min-h-6 text-base font-semibold">{p === null ? T.batangTanya : p === juara.nama ? T.tepat : T.ternyata(juara.nama)}</p>
    <ul className="mt-3 space-y-2">{B.map((b) => <li key={b.nama}><button type="button" disabled={p !== null} onClick={() => setP(b.nama)} className="grid min-h-11 w-full grid-cols-[6.4rem_1fr] items-center gap-3 text-left"><span className={cn("text-base leading-tight", p === b.nama && "font-bold underline underline-offset-4")}>{b.nama}</span><span className={cn("relative block h-9 rounded-lg border-2 border-[#22304a]", p === null ? "border-dashed bg-white hover:bg-[#fff3cf]" : "border-transparent")}>{p !== null && <span className="flex h-full items-center gap-2 duration-700 animate-in slide-in-from-left-6 motion-reduce:animate-none"><span className={cn("block h-full rounded-lg border-2 border-[#22304a]", b.nama === juara.nama ? "bg-[#ffc22e]" : "bg-[#dff3ea]")} style={{ width: `${(b.n / maks) * 68}%` }} /><span className="whitespace-nowrap text-base font-bold">{String(b.n).replace(".", ",")}{satuan}</span></span>}</span></button></li>)}</ul>
    <p className="mt-3 text-base leading-snug">{catatan}</p></div>;
}

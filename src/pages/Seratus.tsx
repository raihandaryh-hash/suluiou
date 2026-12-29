// 100 cahaya: daerahmu, lalu satu orang, lalu kesukaanmu, lalu satu ide yang bisa dimulai minggu ini.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Cahaya } from "@/components/pendamping/Cahaya";
import RujukanDistress from "@/components/RujukanDistress";
import { useAuth } from "@/hooks/useAuth";
import { jalanBaktiContent as JB } from "@/data/jalanBaktiContent";
import { NODES } from "@/data/skillMapContent";
import { hrefPeta } from "@/data/skillMapGel2Content";
import { SUKA, TEKS_SERATUS as T, URUTAN, WAJAH, type IdSuka, type IdWajah } from "@/data/seratusContent";
import { periksaDistress } from "@/lib/distress";
import { simpanKisah } from "@/lib/kisah";
import { LS_BIBIT } from "@/lib/obor";
import { hariIni } from "@/lib/penanggalan";
import { angka, cari, idePeduli, muatData, muatDesa, namaTempat, pendek, ribu, susunLayar, titip, type Data, type Desa, type Peduli, type Tempat } from "@/lib/seratus";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const LS = "sulu_seratus";
const bacaTempat = (): Tempat | null => { try { return JSON.parse(localStorage.getItem(LS) ?? "null") as Tempat | null; } catch { return null; } };
const KATEGORI = JB.lensaKepedulian.tier2Kategori as readonly string[];
const tombol = "flex h-auto min-h-[56px] w-full items-center justify-between whitespace-normal rounded-[3px] bg-[hsl(var(--torch-gold))] px-6 text-left text-lg font-semibold text-[hsl(var(--ink-deep))] hover:bg-[#f3c65e]";
const garis = "border-white/20", tautan = "min-h-11 text-left text-base text-white/85 underline underline-offset-4 hover:text-white";
const isian = "h-14 rounded-[3px] border-white/30 bg-white/5 text-lg text-white placeholder:text-white/55 focus-visible:ring-[hsl(var(--torch-gold))]";
type Tahap = "tempat" | "hitung" | "pilih" | "rasa" | "suka" | "hasil";
const besar = "font-tegas text-[2.2rem] font-extrabold leading-[1.04] tracking-[-0.01em] [font-stretch:82%] [text-wrap:balance] md:text-5xl";

export default function Seratus() {
  const [q] = useSearchParams(), { user } = useAuth(), pindah = useNavigate();
  const dariLuar = q.get("w") as IdWajah | null, sLuar = q.get("s") as IdSuka | null;
  const [D, setD] = useState<Data | null>(null), [gagal, setGagal] = useState(false);
  const [t, setT] = useState<Tempat | null>(bacaTempat), [tahap, setTahap] = useState<Tahap>(dariLuar && dariLuar in WAJAH ? "rasa" : "tempat");
  const [i, setI] = useState(0), [w, setW] = useState<IdWajah | "lain">(dariLuar && dariLuar in WAJAH ? dariLuar : "uang"), [o, setO] = useState("");
  const [s, setS] = useState<IdSuka | "">(sLuar && sLuar in SUKA ? sLuar : ""), [catatan, setCatatan] = useState<Peduli | null>(null);
  const bahaya = periksaDistress(o);
  useEffect(() => { let hidup = true; muatData().then((x) => { if (hidup) setD(x); }, () => { if (hidup) setGagal(true); }); return () => { hidup = false; }; }, []);
  const L = useMemo(() => (D ? susunLayar(D, t) : []), [D, t]);
  const ke = (x: Tahap) => { setTahap(x); window.scrollTo(0, 0); };
  const mundur: Partial<Record<Tahap, () => void>> = { hitung: () => (i ? setI(i - 1) : ke("tempat")), pilih: () => { setI(Math.max(0, L.length - 1)); ke(L.length ? "hitung" : "tempat"); }, rasa: () => ke("pilih"), suka: () => ke(w === "lain" ? "pilih" : "rasa"), hasil: () => ke("suka") };
  const pilihTempat = (x: Tempat | null) => { setT(x); setI(0); try { localStorage.setItem(LS, JSON.stringify(x)); } catch { /* tetap jalan */ } track("seratus_tempat", { value: x?.desa ? "desa" : x ? "kab" : "nasional" }); ke("hitung"); };
  if (!D) return <Malam><p role="status" className="text-lg">{gagal ? T.gagal : "Memuat…"}</p>{gagal && <Link to="/kisah" className={tautan}>{T.kisah}</Link>}</Malam>;
  const layar = L[Math.min(i, L.length - 1)], tempat = namaTempat(D, t), n = tahap === "hitung" ? layar.n : 0;
  const ambil = () => {
    if (!s) return;
    const [k, b] = idePeduli(w, s), x: Peduli = { id: `peduli-${w}`, d: hariIni(), j: "peduli", w, s, t: tempat, k, b, ...(w === "lain" ? { o: o.trim() } : {}) };
    setCatatan(x); void simpanKisah(x, user?.id ?? null); track("seratus_ide", { value: `${w}-${s}` }); ke("hasil");
  };
  const lanjutKe = (x: Peduli, ke_: "obor" | "jalan") => {
    titip(x, ke_);
    if (ke_ === "jalan") { try { localStorage.setItem(LS_BIBIT, T.bibit(pendek(x), x.t, x.w === "lain" ? "" : `${angka(D, t, x.w)}.`, x.k, x.b ?? "")); } catch { /* tetap dibuka */ } }
    pindah(ke_ === "obor" ? "/obor" : "/jalan-bakti");
  };
  const pakaiKanvas = tahap === "tempat" || tahap === "hitung" || tahap === "hasil";
  return (
    <Malam mundur={mundur[tahap]} kanan={tahap === "hitung" ? <button type="button" className={cn(tautan, "text-right")} onClick={() => ke("pilih")}>{T.lewati}</button> : null}>
      {pakaiKanvas && <div className="relative -mx-2"><Cahaya benih={t?.desa?.[0] ?? t?.kode ?? "indonesia"} n={n} kamu={tahap === "hitung" && layar.kamu} berdua={tahap === "hasil"} label={tahap === "hitung" ? layar.besar : T.judul} className={cn("block w-full", tahap === "hitung" ? "h-[46svh] min-h-[280px]" : "h-[30svh] min-h-[190px]")} /></div>}
      {tahap === "tempat" && <PilihTempat D={D} onPilih={pilihTempat} />}
      {tahap === "hitung" && <section aria-live="polite" className="space-y-4 pt-4"><div key={i} className="min-h-[190px] space-y-4 duration-500 animate-in fade-in motion-reduce:animate-none"><h1 className={besar}>{layar.besar}</h1><p className="max-w-[52ch] text-lg leading-relaxed text-white/85">{layar.isi}</p></div>
        <Button size="lg" className={tombol} onClick={() => (i < L.length - 1 ? setI(i + 1) : ke("pilih"))}>{T.lanjut}<ArrowRight aria-hidden /></Button><Sumber /></section>}
      {tahap === "pilih" && <section className="space-y-6"><h1 className={besar}>{T.pilih}</h1><p className="text-lg text-white/85">{T.pilihIsi}</p>
        <ul className={cn("border-t", garis)}>{URUTAN.map((x) => <li key={x}><button type="button" onClick={() => { setW(x); setS(""); ke("rasa"); }} className={cn("group flex w-full items-center justify-between gap-4 border-b py-4 text-left hover:bg-white/5", garis)}><span><span className="block text-xl font-semibold leading-snug">{WAJAH[x].label}</span><span className="mt-1 block text-base text-white/75">{angka(D, t, x) || WAJAH[x].kenal}</span></span><ArrowRight aria-hidden className="shrink-0 text-[hsl(var(--torch-gold))]" /></button></li>)}</ul>
        <div className="space-y-3 pt-2"><label htmlFor="sr-lain" className="block text-xl font-semibold">{T.lain}</label><p className="text-base text-white/75">{T.lainIsi}</p><Textarea id="sr-lain" rows={2} maxLength={160} placeholder={T.lainTulis} className={cn(isian, "h-auto py-3")} value={o} onChange={(e) => setO(e.target.value)} />
          <details><summary className="min-h-11 cursor-pointer py-2 text-base text-white/85 underline underline-offset-4">{T.lebih}</summary><div className="flex flex-wrap gap-2 pt-2">{KATEGORI.map((x) => <button key={x} type="button" aria-pressed={o === x} onClick={() => setO(x)} className={cn("min-h-11 rounded-[3px] border px-3 text-left text-base", o === x ? "border-[hsl(var(--torch-gold))] bg-[hsl(var(--torch-gold))] text-[hsl(var(--ink-deep))]" : "border-white/30 hover:bg-white/10")}>{x}</button>)}</div></details>
          {o.trim() && <Button size="lg" className={tombol} onClick={() => { setW("lain"); setS(""); ke("suka"); }}>{T.lanjut}<ArrowRight aria-hidden /></Button>}
          {bahaya.cocok && <div className="rounded-[3px] bg-white p-4 text-[hsl(var(--ink-deep))]"><RujukanDistress tingkat={bahaya.tingkat ?? "tanda_berat"} /></div>}</div><Sumber /></section>}
      {tahap === "rasa" && w !== "lain" && <Rasa key={w} w={w} onLanjut={() => ke("suka")} />}
      {tahap === "suka" && <section className="space-y-7"><div className="space-y-3"><h1 className={besar}>{T.suka}</h1><p className="text-lg text-white/85">{T.sukaIsi}</p></div>
        <div role="group" aria-label={T.suka} className="flex flex-wrap gap-2">{(Object.keys(SUKA) as IdSuka[]).map((x) => <button key={x} type="button" aria-pressed={s === x} onClick={() => setS(x)} className={cn("min-h-12 rounded-[3px] border px-4 text-base font-medium", s === x ? "border-[hsl(var(--torch-gold))] bg-[hsl(var(--torch-gold))] text-[hsl(var(--ink-deep))]" : "border-white/35 hover:bg-white/10")}>{SUKA[x].label}</button>)}</div>
        {s && <div key={s} aria-live="polite" className="space-y-6 duration-500 animate-in fade-in motion-reduce:animate-none">
          <div className={cn("border-l-2 pl-5", "border-[hsl(var(--torch-gold))]")}><p className="text-base text-white/75">{T.kecil}</p><p className="mt-1 font-tegas text-2xl font-bold leading-snug [font-stretch:90%]">{idePeduli(w, s)[0]}</p></div>
          <div className="border-l-2 border-white/40 pl-5"><p className="text-base text-white/75">{T.besar}</p><p className="mt-1 text-xl leading-snug">{idePeduli(w, s)[1]}</p></div>
          <p className="text-base leading-relaxed text-white/85">{T.latih}: {SUKA[s].peta.map((id) => NODES.find((x) => x.id === id)?.name.toLowerCase()).filter(Boolean).join(", ")}. <Link to={hrefPeta(SUKA[s].peta)} className="underline underline-offset-4">{T.peta}</Link></p>
          {w !== "lain" && <p className="text-base leading-relaxed text-white/85">{T.dunia(WAJAH[w].sdg.no, WAJAH[w].sdg.nama)}</p>}
          <Button size="lg" className={tombol} onClick={ambil}>{T.ambil}<ArrowRight aria-hidden /></Button></div>}</section>}
      {tahap === "hasil" && catatan && <section className="space-y-8 pt-2"><h1 className={besar}>{T.hasil}</h1>
        <div className="rounded-[3px] bg-white px-6 py-7 text-[hsl(var(--pena))]"><p className="font-tulis text-[1.7rem] leading-[1.35]">{T.tulisan(pendek(catatan), catatan.t, SUKA[catatan.s].label)}</p><p className="mt-5 font-tulis text-xl leading-snug">{T.kecil}: {catatan.k}</p></div>
        <blockquote className="text-lg leading-relaxed text-white/90">“{JB.lensaKepedulian.hadith.teks}”<footer className="mt-2 text-base text-white/70">{JB.lensaKepedulian.hadith.rujukan}</footer></blockquote>
        <div className="space-y-4"><Button size="lg" className={tombol} onClick={() => lanjutKe(catatan, "obor")}>{T.mulai}<ArrowRight aria-hidden /></Button>
          <Button size="lg" className={cn(tombol, "border border-white/50 bg-transparent text-white hover:bg-white/10")} onClick={() => lanjutKe(catatan, "jalan")}>{T.rancang}<ArrowRight aria-hidden /></Button>
          <p className="flex flex-wrap gap-x-6"><Link to="/kisah" className={cn(tautan, "flex items-center")}>{T.kisah}</Link><button type="button" className={tautan} onClick={() => ke("pilih")}>{T.ulang}</button></p><p className="text-base text-white/70">{T.tersimpan}</p></div></section>}
    </Malam>
  );
}
function Malam({ children, mundur, kanan }: { children: ReactNode; mundur?: () => void; kanan?: ReactNode }) {
  return <main className="min-h-screen bg-[#0b1a2c] text-white"><div className="mx-auto max-w-[680px] px-6 pb-20 pt-4"><div className="flex min-h-12 items-center justify-between">{mundur ? <button type="button" aria-label={T.kembali} className="-ml-3 flex h-12 w-12 items-center justify-center" onClick={mundur}><ArrowLeft aria-hidden /></button> : <Link to="/" className="font-semibold">Sulu</Link>}{kanan}</div><div className="pt-3">{children}</div></div></main>;
}
function Rasa({ w, onLanjut }: { w: IdWajah; onLanjut: () => void }) {
  const [n, setN] = useState(1), x = WAJAH[w], habis = n > 3;
  return <section className="flex min-h-[78svh] flex-col justify-between gap-8"><div className="space-y-7"><p className="text-lg text-white/75">{T.rasa}</p>{x.rasa.slice(0, n).map((k, i) => <p key={k} className={cn(besar, "duration-700 animate-in fade-in motion-reduce:animate-none", i < n - 1 && !habis && "opacity-55")}>{k}</p>)}
    {habis && <div className="space-y-2 border-t border-white/20 pt-6 duration-700 animate-in fade-in motion-reduce:animate-none"><p className="text-xl font-semibold leading-snug text-[hsl(var(--torch-gold))]">{x.kenal}</p><p className="text-lg text-white/80">{T.kenalIsi}</p>{(w === "nikah" || w === "kerja") && <Link to="/bila-tidak-baik-baik-saja" className={cn(tautan, "inline-flex items-center")}>Kalau ini kamu, ada yang bisa membantu</Link>}</div>}</div>
    <Button size="lg" className={tombol} onClick={() => (habis ? onLanjut() : setN(n + 1))}>{habis ? T.rasaLanjut : T.lanjut}<ArrowRight aria-hidden /></Button></section>;
}
function PilihTempat({ D, onPilih }: { D: Data; onPilih: (t: Tempat | null) => void }) {
  const [q, setQ] = useState(""), [kab, setKab] = useState(""), [desa, setDesa] = useState<Desa[] | null>(null), [gagal, setGagal] = useState(false);
  useEffect(() => { if (!kab) return; let hidup = true; setDesa(null); setGagal(false); muatDesa(kab).then((x) => { if (hidup) setDesa(x); }, () => { if (hidup) setGagal(true); }); return () => { hidup = false; }; }, [kab]);
  const K = useMemo(() => Object.entries(D.kab), [D]);
  const hasil = kab ? cari(desa ?? [], (x) => x[0], q).map((x) => ({ k: x.slice(0, 3).join(), a: x[0], b: `Kec. ${x[1]} · ${ribu(x[2])} orang`, pilih: () => onPilih({ kode: kab, desa: x }) })) : cari(K, (x) => x[1][0], q).map(([c, v]) => ({ k: c, a: v[0], b: D.prov[c.slice(0, 2)]?.[0] ?? "", pilih: () => { setKab(c); setQ(""); } }));
  const label = kab ? T.desa : T.kab;
  return <section className="space-y-6 pt-3"><div className="space-y-3"><h1 className={besar}>{kab ? D.kab[kab][0] : T.tempat}</h1><p className="text-lg text-white/85">{T.tempatIsi}</p></div>
    <div className="space-y-2"><label htmlFor="sr-cari" className="block text-base font-medium">{label}</label><Input key={kab} id="sr-cari" autoFocus={Boolean(kab)} autoComplete="off" placeholder={kab ? T.desaContoh : T.kabContoh} className={isian} value={q} onChange={(e) => setQ(e.target.value)} /></div>
    {gagal && <p role="alert">{T.gagal}</p>}
    {q && <ul className={cn("border-t", garis)}>{hasil.map((x) => <li key={x.k}><button type="button" onClick={x.pilih} className={cn("w-full border-b py-3 text-left hover:bg-white/5", garis)}><span className="block text-lg font-semibold">{x.a}</span><span className="text-base text-white/70">{x.b}</span></button></li>)}{!hasil.length && (!kab || desa) && <li className="py-3 text-white/80">{T.takAda}</li>}</ul>}
    <button type="button" className={tautan} onClick={() => onPilih(kab ? { kode: kab } : null)}>{kab ? T.desaLewat : T.kabLewat}</button></section>;
}
const Sumber = () => <details className="pt-4 text-white/75"><summary className="min-h-11 cursor-pointer py-2 text-base underline underline-offset-4">{T.sumberJudul}</summary><ul className="space-y-2 pt-2 text-base leading-relaxed">{T.sumber.map((x) => <li key={x.t}><a href={x.u} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">{x.t}</a></li>)}<li>{T.catatan}</li></ul></details>;

// Pembuka Sulu: satu kalimat satu layar, angkanya dari hidup siswa sendiri. Gelap sampai pertanyaan terakhir, lalu terang.
import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Minus, Plus } from "lucide-react";
import { TEKS_BANGUN as T } from "@/data/bangunContent";
import { mukadimahBabak, type Block } from "@/data/mukadimahBabakContent";
import { hariLayar, LS_BANGUN, umurWali } from "@/lib/bangun";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const DALIL = mukadimahBabak.steps[2].blocks.find((b): b is Extract<Block, { t: "ayat" }> => b.t === "ayat" && b.ref.includes("13:17"))!;
type Id = "umur" | "layar" | "wali" | "hari" | "ingat" | "digaji" | "sedikit" | "waliNanti" | "lima" | "jemput" | "tahan" | "terang";
const besar = "font-tegas font-extrabold tracking-[-0.015em] [font-stretch:75%] [word-spacing:0.08em]";

function Angka({ nilai, ubah, min, maks, satuan, label }: { nilai: number; ubah: (n: number) => void; min: number; maks: number; satuan?: string; label: string }) {
  const tombol = "flex h-14 w-14 shrink-0 items-center justify-center border-2 border-white/60 hover:bg-white hover:text-[hsl(var(--ink-deep))] disabled:opacity-30";
  return (
    <div><div className="flex items-end gap-4"><span className={cn(besar, "text-[9rem] leading-[0.8] md:text-[13rem]")} aria-hidden>{nilai}</span>{satuan && <span className="pb-1 text-2xl">{satuan}</span>}</div>
      <div className="mt-8 flex items-center gap-4"><button type="button" className={tombol} aria-label="Kurangi" disabled={nilai <= min} onClick={() => ubah(nilai - 1)}><Minus aria-hidden /></button>
        <input type="range" aria-label={label} min={min} max={maks} value={nilai} onChange={(e) => ubah(Number(e.target.value))} className="h-11 w-full accent-white" />
        <button type="button" className={tombol} aria-label="Tambah" disabled={nilai >= maks} onClick={() => ubah(nilai + 1)}><Plus aria-hidden /></button></div></div>
  );
}
/** Setahun dalam 365 kotak; yang terisi adalah hari yang habis di layar. */
function Setahun({ n }: { n: number }) {
  const diam = useReducedMotion();
  return <div aria-hidden className="grid grid-cols-[repeat(25,1fr)] gap-[3px] md:gap-1">{Array.from({ length: 365 }, (_, i) => <motion.span key={i} className={cn("aspect-square", i < n ? "bg-white" : "bg-white/15")} initial={diam || i >= n ? false : { opacity: 0.15 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.012, duration: 0.05 }} />)}</div>;
}
function Layar({ r, b, isi, atas, kecil }: { r: Ref<HTMLHeadingElement>; b: string; isi?: ReactNode; atas?: ReactNode; kecil?: boolean }) {
  return <>{atas}<h1 ref={r} tabIndex={-1} className={cn(besar, "outline-none", kecil ? "text-[2.9rem] leading-[0.98] md:text-7xl" : "text-[4.6rem] leading-[0.88] md:text-9xl")}>{b}</h1>{isi && <p className="mt-6 max-w-[34ch] text-xl leading-relaxed text-white/90 md:text-2xl">{isi}</p>}</>;
}
export default function Bangun() {
  const navigate = useNavigate(), diam = useReducedMotion(), judul = useRef<HTMLHeadingElement>(null);
  const [umur, setUmur] = useState(17), [jam, setJam] = useState(6), [siapa, setSiapa] = useState(T.siapa[0]), [wali, setWali] = useState(45), [pakaiWali, setPakaiWali] = useState(true);
  const [i, setI] = useState(0), [jawab, setJawab] = useState<"" | "ya" | "ragu">(""), [tahan, setTahan] = useState("");
  const alur: Id[] = ["umur", "layar", "wali", ...(jam > 2 ? (["hari", "ingat", "digaji"] as Id[]) : (["sedikit"] as Id[])), ...(pakaiWali ? (["waliNanti"] as Id[]) : []), "lima", "jemput", ...(jawab === "ragu" ? (["tahan"] as Id[]) : []), "terang"];
  const id = alur[i], terang = id === "terang", lanjut = () => setI((x) => x + 1);
  useEffect(() => { window.scrollTo(0, 0); if (i) judul.current?.focus({ preventScroll: true }); }, [i]);
  const simpan = (v: string) => { try { sessionStorage.setItem(LS_BANGUN, v); } catch { /* tidak apa-apa */ } };
  const ke = (v: string) => { simpan(v); lanjut(); };

  const w = umurWali(umur, wali);
  const isi: Record<Id, ReactNode> = {
    umur: <><h1 className="mb-10 text-2xl font-medium">{T.umur}</h1><Angka label={T.umur} nilai={umur} ubah={(n) => { setUmur(n); setWali((w) => Math.max(w, n + 13)); }} min={12} maks={35} satuan={T.umurSatuan} /></>,
    layar: <><h1 ref={judul} tabIndex={-1} className="mb-10 max-w-[20ch] text-2xl font-medium leading-snug outline-none">{T.layar}</h1><Angka label={T.layar} nilai={jam} ubah={setJam} min={0} maks={16} satuan={T.layarSatuan} /><p className="mt-6 text-white/80">{T.layarBantu}</p></>,
    wali: <><h1 ref={judul} tabIndex={-1} className="mb-6 max-w-[22ch] text-2xl font-medium leading-snug outline-none">{T.wali}</h1><div role="group" aria-label={T.wali} className="mb-9 flex flex-wrap gap-x-6 gap-y-1">{T.siapa.map((x) => <button key={x} type="button" aria-pressed={x === siapa} onClick={() => { setSiapa(x); if (x !== "Kakak") setWali((w) => Math.max(w, umur + 13)); }} className={cn("min-h-11 border-b-4 text-xl", x === siapa ? "border-white font-semibold" : "border-transparent text-white/75")}>{x}</button>)}</div><Angka label={T.wali} nilai={wali} ubah={setWali} min={umur + (siapa === "Kakak" ? 1 : 13)} maks={95} satuan={T.umurSatuan} /></>,
    hari: <Layar r={judul} b={T.hari(hariLayar(jam)).besar} isi={T.hari(hariLayar(jam)).isi} atas={<div className="mb-8 max-w-[430px]"><Setahun n={hariLayar(jam)} /></div>} />,
    ingat: <Layar r={judul} kecil b={T.ingat.besar} isi={T.ingat.isi} />,
    digaji: <Layar r={judul} kecil b={T.digaji.besar} isi={T.digaji.isi} />,
    sedikit: <Layar r={judul} kecil b={T.sedikit.besar} isi={T.sedikit.isi} />,
    waliNanti: <Layar r={judul} b={T.waliNanti(siapa, w.u, w.w).besar} isi={T.waliNanti(siapa, w.u, w.w).isi} />,
    lima: <Layar r={judul} b={T.limaBesar} isi={<>{T.limaIsi}<span className="mt-6 block text-base text-white/75">{T.limaSumber}</span></>} />,
    jemput: <><Layar r={judul} kecil b={umur < 18 ? T.jemputMuda : T.jemput} /><div className="mt-10 grid gap-3 sm:grid-cols-2">{([["ya", T.ya], ["ragu", T.ragu]] as const).map(([v, t]) => <button key={v} type="button" onClick={() => { setJawab(v); track("bangun_jawab", { value: v }); if (v === "ya") simpan("ya"); lanjut(); }} className="min-h-[68px] border-2 border-white px-6 text-left text-xl font-semibold hover:bg-white hover:text-[hsl(var(--ink-deep))]">{t}</button>)}</div></>,
    tahan: <><h1 ref={judul} tabIndex={-1} className="mb-8 max-w-[22ch] text-3xl font-medium leading-snug outline-none">{T.tahan}</h1><div className="border-t border-white/30">{T.tahanPilihan.map((x) => <button key={x.v} type="button" onClick={() => { setTahan(x.isi); ke(x.v); }} className="block min-h-[64px] w-full border-b border-white/30 py-4 text-left text-xl hover:bg-white hover:px-4 hover:text-[hsl(var(--ink-deep))]">{x.label}</button>)}</div></>,
    terang: null,
  };
  if (terang) {
    // Buih dan yang bermanfaat (QS 13:17), kutipan yang sudah dipakai Raihan di Mukadimah.
    const d = DALIL;
    return (
      <motion.main className="flex min-h-[100svh] flex-col bg-white text-[hsl(var(--ink-deep))]" initial={diam ? false : { backgroundColor: "#0b1a2c" }} animate={{ backgroundColor: "#ffffff" }} transition={{ duration: 1.4 }}>
        <motion.div className="mx-auto flex w-full max-w-[760px] flex-1 flex-col justify-center px-6 py-14" initial={diam ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }}>
          <h1 ref={judul} tabIndex={-1} className={cn(besar, "text-[4.2rem] leading-[0.9] outline-none md:text-8xl")}>{T.terang}</h1>
          <p className="mt-6 max-w-[36ch] text-xl leading-relaxed">{jawab === "ragu" ? tahan : T.terangYa} {T.terangIsi}</p>
          <figure className="mt-10 border-t border-[hsl(var(--garis))] pt-7"><p dir="rtl" lang="ar" className="text-right text-2xl leading-[2.1] [font-family:Amiri,serif]">{d.ar}</p><blockquote className="mt-3 max-w-[56ch] leading-relaxed text-[hsl(var(--ink-deep))]/85">{d.tr.replace(/\*\*/g, "")}</blockquote><figcaption className="mt-1 text-sm text-[hsl(var(--ink-deep))]/70">{d.ref}</figcaption></figure>
          <button type="button" onClick={() => navigate("/seratus")} className="mt-10 flex min-h-[68px] w-full items-center justify-between bg-[hsl(var(--brand-navy))] px-7 text-xl font-semibold text-white hover:bg-[hsl(var(--ink-deep))] sm:w-auto sm:self-start sm:gap-10">{T.buka}<ArrowRight aria-hidden /></button>
        </motion.div>
      </motion.main>
    );
  }
  return (
    <main className="flex min-h-[100svh] flex-col bg-[#0b1a2c] text-white">
      <div className="mx-auto flex w-full max-w-[760px] items-center gap-4 px-6 pt-5">{i > 0 && <button type="button" aria-label={T.kembali} className="-ml-3 flex h-11 w-11 shrink-0 items-center justify-center" onClick={() => setI((x) => x - 1)}><ArrowLeft aria-hidden /></button>}<div className="flex flex-1 gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={alur.length} aria-valuenow={i + 1} aria-label="Kemajuan">{alur.map((x, k) => <span key={x} className={cn("h-[3px] flex-1", k <= i ? "bg-white" : "bg-white/25")} />)}</div>
        <Link to="/mukadimah" className="flex min-h-11 items-center text-[15px] text-white/80 underline underline-offset-4">{T.lewati}</Link></div>
      <motion.div key={id} className="mx-auto flex w-full max-w-[760px] flex-1 flex-col justify-center px-6 py-10" initial={diam ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>{isi[id]}</motion.div>
      {id !== "jemput" && id !== "tahan" && <div className="mx-auto w-full max-w-[760px] px-6 pb-8">
        {id === "wali" && <button type="button" className="mb-3 min-h-11 text-white/80 underline underline-offset-4" onClick={() => { setPakaiWali(false); lanjut(); }}>{T.waliLewat}</button>}
        <button type="button" onClick={() => { if (id === "wali") setPakaiWali(true); lanjut(); }} className="flex min-h-[64px] w-full items-center justify-between bg-white px-7 text-xl font-semibold text-[hsl(var(--ink-deep))] hover:bg-[hsl(var(--garis))]">{T.lanjut}<ArrowRight aria-hidden /></button></div>}
    </main>
  );
}

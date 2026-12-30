// Jendela: kisah nyata yang dijalani dengan tangan sendiri. Menambah kisah berarti menambah satu berkas adegan dan satu baris di sini.
import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { AkhirAngin, AkhirEroh, AkhirRimba } from "@/components/pendamping/AkhirKisah";
import { kecil, tegas, tinta, utama } from "@/components/pendamping/gayaKampung";
import LayarKisah, { type Kisah } from "@/components/pendamping/LayarKisah";
import { AJAK_JENDELA as AJ, ANGIN as N, EROH as T, RIMBA as R, SURAT_RIMBA } from "@/data/jendelaContent";
import { HARI, rapikanAlur, type Alur, type Laku } from "@/jendela/alur";
import { Angin, rapikanAngin, type AlurA, type LakuA } from "@/jendela/angin";
import { barisAngin, barisEroh, barisRimba } from "@/jendela/baris";
import { Eroh } from "@/jendela/eroh";
import { HURUF, rapikanRimba, Rimba, sepertiDilihat, type AlurR, type LakuR } from "@/jendela/rimba";
import kartuAngin from "@/jendela/kartu-angin.webp";
import kartuEroh from "@/jendela/kartu-eroh.webp";
import kartuRimba from "@/jendela/kartu-rimba.webp";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";
const kunci = (id: string) => `sulu_jendela_${id}`, baca = (id: string): unknown => { try { return JSON.parse(localStorage.getItem(kunci(id)) ?? "null"); } catch { return null; } }, tulis = (id: string) => (x: unknown) => { try { localStorage.setItem(kunci(id), JSON.stringify(x)); } catch { /* berlaku selama halaman terbuka */ } };
/** Berhenti adalah pilihan yang sah, dan bisa disambung kapan saja. */
function Berhenti() { const [buka, setBuka] = useState(false), nav = useNavigate(); return buka ? <div className={cn(tinta, "pointer-events-auto max-w-sm rounded-3xl bg-[#fdf5e2] p-5")}><p className="text-lg leading-snug">{T.berhenti.t}</p><div className="mt-4 flex flex-wrap gap-2.5"><button type="button" className={utama} onClick={() => setBuka(false)}>{T.besok}</button><button type="button" className={cn(kecil, "min-h-12")} onClick={() => nav("/jendela")}>{T.cukup}</button></div></div> : <button type="button" className="pointer-events-auto min-h-11 px-4 text-base underline underline-offset-4" onClick={() => setBuka(true)}>{T.pulang}</button>; }
const EROH: Kisah<Alur, Laku> = { kartu: kartuEroh, judul: T.judul, pembuka: T.pembuka, mulai: T.mulai, aksi: T.aksi, buat: (c, S, d) => new Eroh(c, S, d), baris: barisEroh, tempat: (t) => (t === "tiba" ? T.air.tiba : T.kini.kering), pukul: ["ketuk", "tunjuk", "bareng"], menetap: (S) => S.a === "tebing" || S.a === "gelang", simpan: tulis("eroh"), air: (x) => (x.a === "air" ? 0.7 : x.a === "hutan" ? x.jamur / 4 : x.a === "bersama" ? 0.25 : 0), catatan: (S) => (S.a === "tebing" && S.hari > 0 ? <>{T.hari(S.hari)}<span className="ml-3 font-normal">{T.sejauh(Math.max(1, Math.round((S.hari / HARI) * 50)))}</span></> : null), bawah: (S) => (S.a === "tebing" && S.hari >= 8 ? <Berhenti /> : null) };
const ANGIN: Kisah<AlurA, LakuA> = { kartu: kartuAngin, judul: N.judul, pembuka: N.pembuka, mulai: N.mulai, aksi: N.aksi, buat: (c, S, d) => new Angin(c, S, d), baris: barisAngin, tempat: (t) => N.tempat[t] ?? null, simpan: tulis("angin"), air: (x) => (x.a === "air" ? 0.35 : 0), pukul: ["pasang"], catatan: (S) => (S.a === "barang" ? N.butuh[S.dapat] : null) };
/** Suratnya seperti yang dilihat pemain: huruf yang belum ia kenal tetap berupa bentuk. */
function Surat({ S }: { S: AlurR }) { const T2 = sepertiDilihat(SURAT_RIMBA, S.huruf), tahu = T2.every((x) => x.ya); return <div className="w-full max-w-sm"><p role="img" aria-label={tahu ? SURAT_RIMBA : R.suratLabel} className={cn(tinta, "rounded-md bg-[#fff6de] px-5 py-5 text-center text-[1.6rem] font-bold leading-[1.35] tracking-wide")}>{SURAT_RIMBA.split(" ").map((_, w, A) => { const a = A.slice(0, w).reduce((n, x) => n + x.length + 1, 0); return <span key={w} className="mx-1.5 inline-block whitespace-nowrap">{T2.slice(a, a + A[w].length).map((x, i) => <span key={i} className={x.ya ? "" : "opacity-60"}>{x.c}</span>)}</span>; })}</p>{S.a === "belajar" && S.huruf > 0 && <p className="mt-3 rounded-md border-[2.5px] border-[#1e1a29] bg-[#8f633c] px-4 py-2 text-center font-tulis text-4xl font-bold tracking-[0.2em] text-[#1e1a29]" aria-label={R.papan}>{HURUF[S.huruf - 1]}</p>}</div>; }
const RIMBA: Kisah<AlurR, LakuR> = { kartu: kartuRimba, judul: R.judul, pembuka: R.pembuka, mulai: R.mulai, aksi: R.aksi, buat: (c, S, d) => new Rimba(c, S, d), baris: barisRimba, tempat: (t) => R.tempat[t] ?? null, simpan: tulis("rimba"), menetap: (S) => S.a === "surat" || S.a === "surat2", pukul: ["tulis"], tengah: (S) => (S.a === "surat" || S.a === "belajar" || S.a === "surat2" ? <Surat S={S} /> : null) };
function SatuKisah<S extends { a: string }, A extends string>({ id, K, rapikan, Akhir }: { id: string; K: Kisah<S, A>; rapikan: (x: unknown) => S | null; Akhir: (p: { onUlang: () => void }) => JSX.Element }) {
  const [simpanan, setSimpanan] = useState(() => { const x = rapikan(baca(id)); return x && x.a !== "akhir" ? x : null; }), [tamat, setTamat] = useState(false);
  if (tamat) return <Akhir onUlang={() => { try { localStorage.removeItem(kunci(id)); } catch { /* tidak apa-apa */ } setSimpanan(null); setTamat(false); window.scrollTo(0, 0); }} />;
  return <LayarKisah K={K} simpanan={simpanan} onTamat={() => { setTamat(true); track("jendela_tamat", { value: id }); }} />;
}
export default function Jendela() {
  const { id } = useParams();
  if (id === "eroh") return <SatuKisah key="eroh" id="eroh" K={EROH} rapikan={rapikanAlur} Akhir={AkhirEroh} />;
  if (id === "angin") return <SatuKisah key="angin" id="angin" K={ANGIN} rapikan={rapikanAngin} Akhir={AkhirAngin} />;
  if (id === "rimba") return <SatuKisah key="rimba" id="rimba" K={RIMBA} rapikan={rapikanRimba} Akhir={AkhirRimba} />;
  if (id) return <Navigate to="/jendela" replace />;
  return <main className="min-h-screen bg-[#14121d] px-5 pb-24 pt-4 text-white"><div className="mx-auto max-w-6xl"><Link to="/seratus" className={cn(kecil, "inline-grid w-11 place-items-center px-0")} aria-label="Ke kampung"><ArrowLeft aria-hidden className="h-5 w-5" /></Link>
    <h1 className={cn(tegas, "mt-8 text-[3.4rem] leading-[0.95] text-white md:text-8xl")}>{AJ.judul}</h1><p className="mt-4 max-w-[46ch] text-xl leading-snug text-white/90">{AJ.isi}</p>
    <ul className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6">{([["eroh", AJ.eroh, AJ.erohIsi, kartuEroh], ["angin", AJ.angin, AJ.anginIsi, kartuAngin], ["rimba", AJ.rimba, AJ.rimbaIsi, kartuRimba]] as const).map(([k, j, i, g]) => <li key={k} className="min-w-0"><Link to={`/jendela/${k}`} className="group block focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ffc22e]"><span aria-hidden className="block overflow-hidden rounded-t-[999px] border-[8px] border-[#62432f] bg-[#62432f] shadow-[inset_0_0_0_3px_#2a1c1a,0_18px_50px_rgba(0,0,0,.5)]"><img src={g} alt="" className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" style={{ imageRendering: "pixelated" }} /></span><span className={cn(tegas, "mt-5 block text-3xl leading-tight text-white group-hover:underline")}>{j}</span><span className="mt-1.5 block text-lg leading-snug text-white/85">{i}</span></Link></li>)}</ul></div></main>;
}

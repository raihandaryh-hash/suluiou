// Jendela: kisah nyata yang dijalani dengan tangan sendiri. Menambah kisah berarti menambah satu berkas adegan dan satu baris di sini.
import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { AkhirAngin, AkhirEroh } from "@/components/pendamping/AkhirKisah";
import { kecil, tegas, tinta, utama } from "@/components/pendamping/gayaKampung";
import LayarKisah, { type Kisah } from "@/components/pendamping/LayarKisah";
import { AJAK_JENDELA as AJ, ANGIN as N, EROH as T } from "@/data/jendelaContent";
import { HARI, rapikanAlur, type Alur, type Laku } from "@/jendela/alur";
import { Angin, rapikanAngin, type AlurA, type LakuA } from "@/jendela/angin";
import { barisAngin, barisEroh } from "@/jendela/baris";
import { Eroh } from "@/jendela/eroh";
import Potret from "@/jendela/Potret";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";
const kunci = (id: string) => `sulu_jendela_${id}`, baca = (id: string): unknown => { try { return JSON.parse(localStorage.getItem(kunci(id)) ?? "null"); } catch { return null; } }, tulis = (id: string) => (x: unknown) => { try { localStorage.setItem(kunci(id), JSON.stringify(x)); } catch { /* berlaku selama halaman terbuka */ } };
/** Berhenti adalah pilihan yang sah, dan bisa disambung kapan saja. */
function Berhenti() { const [buka, setBuka] = useState(false), nav = useNavigate(); return buka ? <div className={cn(tinta, "pointer-events-auto max-w-sm rounded-3xl bg-[#fdf5e2] p-5")}><p className="text-lg leading-snug">{T.berhenti.t}</p><div className="mt-4 flex flex-wrap gap-2.5"><button type="button" className={utama} onClick={() => setBuka(false)}>{T.besok}</button><button type="button" className={cn(kecil, "min-h-12")} onClick={() => nav("/jendela")}>{T.cukup}</button></div></div> : <button type="button" className="pointer-events-auto min-h-11 rounded-full bg-[#14121d]/70 px-4 text-base underline underline-offset-4" onClick={() => setBuka(true)}>{T.pulang}</button>; }
const EROH: Kisah<Alur, Laku> = { judul: T.judul, pembuka: T.pembuka, mulai: T.mulai, aksi: T.aksi, buat: (c, S, d) => new Eroh(c, S, d), baris: barisEroh, tempat: (t) => (t === "tiba" ? T.air.tiba : T.kini.kering), pukul: ["ketuk", "tunjuk", "bareng"], menetap: (S) => S.a === "tebing" || S.a === "gelang", simpan: tulis("eroh"), air: (x) => (x.a === "air" ? 0.7 : x.a === "hutan" ? x.jamur / 4 : x.a === "bersama" ? 0.25 : 0), catatan: (S) => (S.a === "tebing" && S.hari > 0 ? <>{T.hari(S.hari)}<span className="ml-3 font-normal">{T.sejauh(Math.max(1, Math.round((S.hari / HARI) * 50)))}</span></> : null), bawah: (S) => (S.a === "tebing" && S.hari >= 8 ? <Berhenti /> : null) };
const ANGIN: Kisah<AlurA, LakuA> = { judul: N.judul, pembuka: N.pembuka, mulai: N.mulai, aksi: N.aksi, buat: (c, S, d) => new Angin(c, S, d), baris: barisAngin, tempat: (t) => N.tempat[t] ?? null, simpan: tulis("angin"), air: (x) => (x.a === "air" ? 0.35 : 0), pukul: ["pasang"], catatan: (S) => (S.a === "barang" ? N.butuh[S.dapat] : null) };
function SatuKisah<S extends { a: string }, A extends string>({ id, K, rapikan, Akhir }: { id: string; K: Kisah<S, A>; rapikan: (x: unknown) => S | null; Akhir: (p: { onUlang: () => void }) => JSX.Element }) {
  const [simpanan, setSimpanan] = useState(() => { const x = rapikan(baca(id)); return x && x.a !== "akhir" ? x : null; }), [tamat, setTamat] = useState(false);
  if (tamat) return <Akhir onUlang={() => { try { localStorage.removeItem(kunci(id)); } catch { /* tidak apa-apa */ } setSimpanan(null); setTamat(false); window.scrollTo(0, 0); }} />;
  return <LayarKisah K={K} simpanan={simpanan} onTamat={() => { setTamat(true); track("jendela_tamat", { value: id }); }} />;
}
export default function Jendela() {
  const { id } = useParams();
  if (id === "eroh") return <SatuKisah key="eroh" id="eroh" K={EROH} rapikan={rapikanAlur} Akhir={AkhirEroh} />;
  if (id === "angin") return <SatuKisah key="angin" id="angin" K={ANGIN} rapikan={rapikanAngin} Akhir={AkhirAngin} />;
  if (id) return <Navigate to="/jendela" replace />;
  return <main className="min-h-screen bg-[#14121d] px-5 pb-24 pt-4 text-white"><div className="mx-auto max-w-4xl"><Link to="/seratus" className={cn(kecil, "inline-grid w-11 place-items-center px-0")} aria-label="Ke kampung"><ArrowLeft aria-hidden className="h-5 w-5" /></Link>
    <h1 className={cn(tegas, "mt-8 text-[3.4rem] leading-[0.95] text-white md:text-8xl")}>{AJ.judul}</h1><p className="mt-4 max-w-[46ch] text-xl leading-snug text-white/90">{AJ.isi}</p>
    <ul className="mt-10 grid gap-8 md:grid-cols-2">{([["eroh", AJ.eroh, AJ.erohIsi, "#cfc4ad", ["pohon2", "gubuk", "dia"]], ["angin", AJ.angin, AJ.anginIsi, "#a9dcf2", ["pustaka", "will", "b_sepeda"]]] as const).map(([k, j, i, w, G]) => <li key={k} className="min-w-0"><Link to={`/jendela/${k}`} className="group block focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#ffc22e]"><span aria-hidden className="flex h-60 items-end justify-center gap-3 overflow-hidden border-[10px] border-[#62432f] pb-0" style={{ background: `linear-gradient(${w} 78%, #8f7b5c 78%)` }}>{G.map((g) => <Potret key={g} g={g} k={g === "gubuk" || g === "pustaka" ? 1.25 : 1.4} className="mb-4" />)}</span><span className={cn(tegas, "mt-4 block text-3xl leading-tight text-white group-hover:underline")}>{j}</span><span className="mt-1 block text-lg leading-snug text-white/85">{i}</span></Link></li>)}</ul></div></main>;
}

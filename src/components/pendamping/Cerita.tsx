import { Link } from "react-router-dom";
import { DASAR_CERITA, SUNTIK, TEKS_CERITA as T, TOKOH, TOKOH_PUNCAK, UKURAN, type IdSuntik, type Ukuran } from "@/data/ceritaContent";
import type { IdPuncak } from "@/data/tanggaContent";
import { susunCerita, suntikDari, ukuranDari } from "@/lib/cerita";
import type { Isian } from "@/lib/rencana30";
import { cn } from "@/lib/utils";
import { tegas, tinta } from "./gayaKampung";

const soal = cn(tegas, "text-3xl leading-none md:text-4xl"), sumber = "text-base underline underline-offset-4";
const cip = (on: boolean) => cn(tinta, "min-h-11 rounded-full border-2 px-4 py-1.5 text-left text-base font-semibold leading-snug", on ? "bg-[#22304a] text-white" : "bg-white hover:bg-[#fff3cf]");

/** Kalimat yang sering disuntikkan ke kepala siswa, diperiksa: bagian benarnya diakui, bagian yang hilang ditunjukkan. */
export function Suntikan({ f, atur }: { f: Isian; atur: (x: Isian) => void }) {
  const k = suntikDari(f), x = k && SUNTIK[k];
  return <section><h2 className={soal}>{T.suntik}</h2><p className="mt-3 text-lg leading-snug">{T.suntikIsi}</p>
    <div className="mt-4 flex flex-wrap gap-2">{(Object.keys(SUNTIK) as IdSuntik[]).map((v) => <button key={v} type="button" aria-pressed={k === v} onClick={() => atur({ t_suntik: k === v ? "" : v })} className={cip(k === v)}>“{SUNTIK[v].kata}”</button>)}</div>
    {x && <div aria-live="polite" className={cn(tinta, "mt-4 rounded-[24px] bg-white p-5 md:p-7")}><dl className="space-y-4 text-lg leading-snug"><div><dt className="text-base font-semibold">{T.benar}</dt><dd>{x.benar}</dd></div><div><dt className="text-base font-semibold">{T.luput}</dt><dd>{x.luput}</dd></div><div className="border-t-2 border-[#22304a]/15 pt-4"><dt className="text-base font-semibold">{T.ganti}</dt><dd className="font-tulis text-2xl font-bold">{x.ganti}</dd></div></dl></div>}
  </section>;
}

export function CeritaKu({ f, m, kini, atur }: { f: Isian; m: { j: Record<string, unknown>; r: Record<string, unknown> }; kini: string; atur: (x: Isian) => void }) {
  const B = susunCerita(f, m, kini), U = ukuranDari(f);
  return <section id="cerita" className="scroll-mt-24"><h2 className={cn(tegas, "text-4xl leading-none md:text-5xl")}>{T.judul}</h2>
    <p className="mt-4 text-lg font-semibold">{T.ukuran}</p><div className="mt-2 flex flex-wrap gap-2">{(Object.keys(UKURAN) as Ukuran[]).map((k) => <button key={k} type="button" aria-pressed={U === k} onClick={() => atur({ t_ukuran: k })} className={cip(U === k)}>{UKURAN[k]}</button>)}</div><p className="mt-2 text-base leading-snug">{T.ukuranIsi}</p>
    <ol className={cn(tinta, "mt-5 divide-y-2 divide-[#22304a]/12 rounded-[28px] bg-white px-5 md:px-8")}>{B.map((b) => <li key={b.id} className="py-5"><h3 className="text-base font-semibold">{T.bab[b.id]}</h3>
      {b.isi.map((x) => <p key={x} className="mt-1 font-tulis text-[1.45rem] font-bold leading-snug">{x}</p>)}
      {b.id === "teman" ? <input aria-label={T.ajakTeman} maxLength={80} placeholder={T.temanContoh} value={f.t_teman ?? ""} onChange={(e) => atur({ t_teman: e.target.value })} className={cn(tinta, "mt-2 w-full rounded-2xl border-2 bg-white px-4 py-2.5 text-lg placeholder:text-[#22304a]/55")} />
        : !b.isi.length || (b.id === "wariskan" && b.kosong) ? b.kosong && <Link to={b.kosong.ke!} className="mt-1 inline-flex min-h-11 items-center text-base font-semibold underline underline-offset-4">{b.kosong.ajak}</Link> : null}</li>)}</ol>
    <p className="mt-3 text-base leading-snug"><b className="font-semibold">{T.berat}</b> {T.rahasia}</p></section>;
}

export const Tokoh = ({ id }: { id: IdPuncak | null }) => <section><h2 className={soal}>{T.tokoh}</h2><p className="mt-3 text-lg leading-snug">{T.tokohIsi}</p><ul className="mt-5 space-y-4">{(id ? TOKOH_PUNCAK[id] : (["edysul", "nurrohman"] as const)).map((k) => { const x = TOKOH[k]; return <li key={k} className={cn(tinta, "rounded-[24px] bg-white p-5 md:p-7")}><h3 className={cn(tegas, "text-2xl leading-tight")}>{x.nama}</h3>
  <dl className="mt-3 space-y-2.5 text-lg leading-snug">{([[T.mulai, x.mulai], [T.putar, x.putar], [T.kini, x.kini]] as const).map(([a, b]) => <div key={a} className="md:grid md:grid-cols-[8rem_1fr]"><dt className="text-base font-semibold">{a}</dt><dd>{b}</dd></div>)}</dl><p className="mt-4 font-tulis text-xl font-bold leading-snug">{x.ambil}</p><a href={x.u} target="_blank" rel="noopener noreferrer" className={cn(sumber, "mt-2 inline-block")}>{x.s}</a></li>; })}</ul></section>;

export const DasarCerita = () => <section><h2 className={soal}>{T.dasar}</h2><ul className="mt-4 divide-y-2 divide-[#22304a]/15 border-y-2 border-[#22304a]/15">{DASAR_CERITA.map((x) => <li key={x.u} className="py-4"><p className="text-lg leading-snug">{x.t}</p><a href={x.u} target="_blank" rel="noopener noreferrer" className={cn(sumber, "mt-1 inline-block")}>{x.s}</a></li>)}</ul></section>;

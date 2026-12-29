// Satu berkas: satu orang di kampung, dibaca sampai dalam.
import { Ujung } from "@/components/pendamping/Ujung";
import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { kecil, tegas, tinta, utama } from "@/components/pendamping/gayaKampung";
import { Sebaran } from "@/components/pendamping/Sebaran";
import { BACA as B, BERKAS, KUAT, type Kuat } from "@/data/berkasContent";
import { SUKA, TEKS_SERATUS, URUTAN, WAJAH, type IdSuka, type IdWajah } from "@/data/seratusContent";
import { benangDari, TEKS_WARGA as TW, WARGA } from "@/data/wargaContent";
import { TEKS_TIRAI as TT, TIRAI, tiraiDari } from "@/data/tiraiContent";
import { catatTanda } from "@/lib/menara";
import { istilah, sebaran } from "@/lib/rakBaca";
import { angka, bacaTempat, muatData, type Data } from "@/lib/seratus";
import { alamatSitus } from "@/lib/alamat";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const h2 = cn(tegas, "text-[1.9rem] leading-none md:text-4xl"), garis = "font-medium underline underline-offset-4", WARNA: Record<Kuat, string> = { kuat: "bg-[#bfe3b4]", cukup: "bg-[#ffe08a]", lemah: "bg-white" };
export default function Berkas() {
  const { w: q } = useParams(), w = q as IdWajah, ada = URUTAN.includes(w), [D, setD] = useState<Data | null>(null), [t] = useState(bacaTempat), [kabar, setKabar] = useState("");
  useEffect(() => { void muatData().then(setD).catch(() => setD(null)); }, []);
  useEffect(() => { if (ada) { window.scrollTo(0, 0); catatTanda("berkas"); track("berkas_dibaca", { value: w }); } }, [w, ada]);
  if (!ada) return <Navigate to="/baca" replace />;
  const x = WAJAH[w], b = BERKAS[w], S = D ? b.angka.map((id) => sebaran(D, t, id)).filter((s) => s !== null) : [], i = URUTAN.indexOf(w), lanjut = URUTAN[(i + 1) % URUTAN.length];
  const salin = async (s: string) => { try { await navigator.clipboard.writeText(s); setKabar(B.tersalin); } catch { setKabar(s); } };
  const kelas = [`${x.label}. ${b.tanya}`, D ? `${angka(D, t, w)}.` : "", "", ...x.rasa, "", ...b.kelas.map((k, n) => `${n + 1}. ${k}`), "", alamatSitus(`/baca/${w}`)].filter((s, n, a) => s || a[n - 1]).join("\n"), kutip = b.bukti.map((y) => `${y.s}. ${y.u}`).join("\n");
  return <main className="min-h-screen bg-[#f3f8f7] pb-24 text-[#22304a]">
    <header className="border-b-[2.5px] border-[#22304a] bg-[#ffc22e]"><div className="mx-auto max-w-3xl px-5 pb-8 pt-4"><Link to="/baca" className={cn(kecil, "inline-flex items-center gap-2")}><ArrowLeft aria-hidden className="h-5 w-5" />{B.semuaBerkas}</Link>
      <p className="mt-7 text-lg font-semibold">{x.label}</p><h1 className={cn(tegas, "mt-1 text-[2.5rem] leading-[0.98] [text-wrap:balance] md:text-6xl")}>{b.tanya}</h1></div></header>
    <div className="mx-auto max-w-3xl space-y-12 px-5 pt-8">
      <section><div className="space-y-1.5 font-tulis text-[1.6rem] font-bold leading-[1.22] md:text-3xl">{x.rasa.map((k) => <p key={k}>{k}</p>)}</div><Link to={`/seratus?w=${w}`} className={cn(utama, "mt-5 inline-flex items-center")}>{B.temui}</Link></section>
      <section><h2 className={h2}>{B.besar}</h2>{D && <p className="mt-4 text-xl font-semibold leading-snug">{angka(D, t, w)}.</p>}<div className="mt-5 space-y-8">{S.map((s, n) => <Sebaran key={n} s={s} ket={s.prov ? B.sebarProv(s.nama) : s.nama === "Indonesia" ? B.sebarNas : B.sebar(s.nama)} />)}</div>
        <details className="mt-4"><summary className={cn("min-h-11 cursor-pointer py-2 text-base", garis)}>{B.sumber}</summary><ul className="list-disc space-y-1.5 pl-5 text-base leading-snug">{[...TEKS_SERATUS.sumber, ...(w === "judol" ? [{ t: "Pemain judi online: PPATK per November 2025, diumumkan OJK Jawa Barat 17 Desember 2026; angka nasional 12,3 juta orang, PPATK 2025.", u: "https://kabarpublik.id/ojk-26-juta-warga-jawa-barat-teridentifikasi-bermain-judi-online/2026/12/17/" }] : [])].map((s) => <li key={s.t}><a href={s.u} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">{s.t}</a></li>)}<li>{TEKS_SERATUS.catatan}</li></ul></details></section>
      <section><h2 className={h2}>{B.sebab}</h2><dl className="mt-5 space-y-5">{b.sebab.map(([a, c]) => <div key={a}><dt className="text-xl font-bold leading-tight">{a}</dt><dd className="mt-1 max-w-[62ch] text-lg leading-relaxed">{c}</dd></div>)}</dl><p className="mt-4 max-w-[62ch] text-base leading-snug">{B.sebabIsi}</p></section>
      <section><h2 className={h2}>{B.bukti}</h2><div className="mt-5 space-y-5">{b.bukti.map((y) => <article key={y.apa} className={cn(tinta, "rounded-[24px] bg-white p-5 md:p-6")}><span title={KUAT[y.k].isi} className={cn("inline-block rounded-full border-2 border-[#22304a] px-3 py-0.5 text-base font-semibold", WARNA[y.k])}>{KUAT[y.k].label}</span><h3 className="mt-3 font-body text-xl font-bold leading-tight">{y.apa}</h3><p className="mt-2 text-lg leading-relaxed">{y.temuan}</p><p className="mt-2 text-lg leading-relaxed"><b>{B.batas}:</b> {y.batas}</p><a href={y.u} target="_blank" rel="noopener noreferrer" className={cn("mt-2 inline-flex min-h-11 items-center text-base", garis)}>{y.s}</a></article>)}</div>
        <button type="button" className={cn("mt-2 min-h-11 text-base", garis)} onClick={() => void salin(kutip)}>{B.kutip}</button></section>
      {tiraiDari(w).map((k) => <Link key={k} to={`/tirai/${k}`} className={cn(tinta, "kain-baris block rounded-[24px] p-5 text-white md:p-7")}><span className="text-base">{TT.dariKampung}</span><span className={cn(tegas, "mt-1 block text-2xl leading-tight md:text-3xl")}>{TIRAI[k].nama}</span></Link>)}
      <section><h2 className={h2}>{TW.sambung}</h2><ul className="mt-4 divide-y-2 divide-[#22304a]/15">{benangDari(w).map((y) => { const o = y.dari === w ? y.ke : y.dari; return <li key={y.dari + y.ke} className="py-3"><Link to={`/baca/${o}`} className="text-lg font-bold leading-snug underline-offset-4 hover:underline">{WAJAH[o].label}</Link><p className="text-lg leading-snug">{y.j === "beban" ? TW.beban : TW.tolong}. {WARGA[y.dari].nama} ke {WARGA[y.ke].nama}: {y.isi}</p>{y.u && <a href={y.u} target="_blank" rel="noopener noreferrer" className={cn("mt-1 inline-block py-1 text-base", garis)}>{y.s}</a>}</li>; })}</ul><p className="mt-3 text-base">{TW.rekaan}</p></section>
      <section className={cn(tinta, "rounded-[24px] bg-[#dff3ea] p-5 md:p-7")}><h2 className={cn(tegas, "text-2xl leading-none md:text-3xl")}>{B.belum}</h2><p className="mt-3 text-xl leading-snug">{b.belum}</p><p className="mt-3 text-base">{B.belumIsi}</p></section>
      <section><h2 className={h2}>{B.peran}</h2><p className="mt-2 text-lg">{B.peranIsi}</p><ul className="mt-4 divide-y-2 divide-[#22304a]/15">{(Object.keys(SUKA) as IdSuka[]).map((s) => <li key={s}><Link to={`/seratus?w=${w}&s=${s}`} className="block py-3 hover:bg-[#fff3cf]"><span className="block text-base">{SUKA[s].label}</span><span className="block text-lg font-semibold leading-snug">{x.ide[s][1]}</span></Link></li>)}</ul></section>
      <section className={cn(tinta, "rounded-[24px] bg-white p-5 md:p-7")}><h2 className={cn(tegas, "text-2xl leading-none md:text-3xl")}>{B.kelas}</h2><p className="mt-2 text-base">{B.kelasIsi}</p><ol className="mt-4 list-decimal space-y-3 pl-5 font-tulis text-2xl font-bold leading-tight">{b.kelas.map((k) => <li key={k}>{k}</li>)}</ol><button type="button" className={cn(kecil, "mt-5")} onClick={() => void salin(kelas)}>{B.salin}</button><p role="status" className="mt-2 whitespace-pre-wrap break-words text-base">{kabar}</p></section>
      {b.istilah.length > 0 && <section><h2 className={cn(tegas, "text-2xl leading-none")}>{B.istilah}</h2><ul className="mt-3 flex flex-wrap gap-2">{b.istilah.map((id) => { const e = istilah(id); return e && <li key={id}><Link to={`/glossary#${id}`} className={cn(tinta, "inline-flex min-h-11 items-center rounded-full border-2 bg-white px-4 text-base font-semibold hover:bg-[#fff3cf]")}>{e.term}</Link></li>; })}</ul></section>}
      <Ujung di="berkas" />
      <Link to={`/baca/${lanjut}`} className={cn(tinta, "block rounded-[24px] bg-[#74cfc4] p-5 md:p-7")}><span className="text-base">{WAJAH[lanjut].label}</span><span className={cn(tegas, "mt-1 block text-2xl leading-tight md:text-3xl")}>{BERKAS[lanjut].tanya}</span></Link>
    </div></main>;
}

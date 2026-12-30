// Tangga: puncak yang dipilih siswa dihitung mundur per semester sampai yang ia bangun hari ini. Isi: tanggaContent.ts; hitungan: lib/tangga.ts.
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { LayarMuat, TandaSimpan } from "@/components/SimpanOtomatis";
import { CeritaKu, DasarCerita, Suntikan, Tokoh } from "@/components/pendamping/Cerita";
import { TanggaKhas } from "@/components/pendamping/TanggaKhas";
import { kecil, tegas, tinta, utama } from "@/components/pendamping/gayaKampung";
import { TEKS_CERITA } from "@/data/ceritaContent";
import { ANAK_TANGGA, BEKAL_DUNIA, BIDANG, KELAS_TANGGA, PUNCAK, TEKS_TANGGA as T, type IdBidang, type IdPuncak } from "@/data/tanggaContent";
import { SULIT, type IdSulit } from "@/data/teduhContent";
import { TEKS_TUMBUH, TUMBUH, type KelasTumbuh } from "@/data/tumbuhContent";
import { useAuth } from "@/hooks/useAuth";
import { useSimpanOtomatis } from "@/hooks/useSimpanOtomatis";
import { bacaFase } from "@/lib/perangkat";
import { hariIni } from "@/lib/penanggalan";
import { muatPerjalanan, type MentahPerjalanan } from "@/lib/proposalDiri";
import { baris, selesai, type Kebaikan } from "@/lib/obor";
import { buktiRantai, type Isian } from "@/lib/rencana30";
import { peduli, type Catatan } from "@/lib/kisah";
import { pendek } from "@/lib/seratus";
import { bidangSuka, kelasKini, sulitDari, sulitDariBakti, susunTangga, usulBidang } from "@/lib/tangga";
import { LS_BIKIN } from "@/data/jendelaContent";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

/** Ilmunya sudah gratis; yang sering tidak dimiliki siswa adalah kata kuncinya. */
const cariBelajar = (b: string) => `https://www.google.com/search?q=${encodeURIComponent(`belajar ${b.split(/[,:;(]/)[0].trim()} untuk pemula`)}`;
const LS = "sulu_phase5_action_plan", soal = cn(tegas, "text-3xl leading-none md:text-4xl"), garis = "inline-flex min-h-11 items-center text-base font-semibold underline underline-offset-4";
const kotak = cn(tinta, "w-full rounded-2xl border-2 bg-white px-4 py-3 text-lg placeholder:text-[#22304a]/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22304a]");
const Cip = ({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) => <button type="button" aria-pressed={on} onClick={onClick} className={cn(tinta, "min-h-11 rounded-full border-2 px-4 py-1.5 text-left text-base font-semibold leading-snug", on ? "bg-[#22304a] text-white" : "bg-white hover:bg-[#fff3cf]")}>{children}</button>;

const dariKampung = () => { try { return sessionStorage.getItem("sulu_dari_kampung") === "1"; } catch { return false; } };

export default function Tangga() {
  const { user, loading } = useAuth(), uid = user?.id ?? null, ke = useNavigate(), { hash } = useLocation(), d = hariIni();
  const [f, setF] = useState<Isian>({}), [muat, setMuat] = useState<"sedang" | "siap" | "gagal">("sedang"), [ulang, setUlang] = useState(0), [ubah, setUbah] = useState(false);
  const [usul, setUsul] = useState<IdBidang[]>([]), [punya, setPunya] = useState(""), [M, setM] = useState<MentahPerjalanan | null>(null);
  const { status, simpan } = useSimpanOtomatis({ tabel: "phase_5_action_plan", kunciLokal: LS, uid, data: f, siap: muat === "siap" });
  useEffect(() => {
    if (loading) return; let hidup = true; setMuat("sedang");
    void (async () => {
      try { let x: Isian = {};
        if (uid) { const r = await bacaFase("phase_5_action_plan", uid); if (r.error) throw r.error; x = (r.data?.data ?? {}) as Isian; } else x = JSON.parse(localStorage.getItem(LS) ?? "{}") as Isian;
        if (hidup) { try { const b = sessionStorage.getItem(LS_BIKIN); if (b) { sessionStorage.removeItem(LS_BIKIN); if (!x.t_puncak && !x.t_lain) x = { ...x, t_lain: b.slice(0, 120) }; } } catch { /* tanpa titipan */ } setF(x); setUbah(!susunTangga(x, hariIni())); setMuat("siap"); }
      } catch (e) { console.error(e); if (hidup) setMuat("gagal"); }
    })();
    void muatPerjalanan(uid).then((m) => { if (!hidup) return; setM(m); const a = (m.j.alur ?? {}) as { punya?: unknown; punyaLain?: unknown; lembar?: { kubangun?: unknown } }; const P = peduli((m.r.kisah ?? []) as Catatan[]).slice(-3).reverse(); setUsul([...new Set([...bidangSuka(P.map((x) => x.s)), ...usulBidang([...(Array.isArray(a.punya) ? a.punya.map(String) : []), String(a.punyaLain ?? ""), ...[...Object.values(m.a), ...Object.values(m.b)].filter((x): x is string => typeof x === "string")])])].slice(0, 3)); setPunya(typeof a.lembar?.kubangun === "string" ? a.lembar.kubangun.trim() : ""); }).catch(() => undefined);
    return () => { hidup = false; };
  }, [uid, loading, ulang]);
  useEffect(() => { const k = (M?.j.alur as { keadaan?: unknown } | undefined)?.keadaan, q = Array.isArray(k) ? sulitDariBakti(k.map(String)) : []; if (muat === "siap" && q.length) setF((x) => (x.t_sulit === undefined ? { ...x, t_sulit: q.join(",") } : x)); }, [muat, M]);
  useEffect(() => { if (muat === "siap" && M && hash === "#cerita") document.getElementById("cerita")?.scrollIntoView(); }, [muat, M, hash]);
  const t = useMemo(() => susunTangga(f, d), [f, d]), atur = (x: Isian) => setF((p) => ({ ...p, ...x })), kelas = kelasKini(f, d), tahap = t ? (t.kini ? t.kini.ke : 5) : 0;
  const naik = (n: number) => { atur({ t_tahap: String(n) }); track("tangga_naik", { value: String(n) }); requestAnimationFrame(() => document.getElementById("kini")?.scrollIntoView({ behavior: "smooth", block: "center" })); };
  if (muat !== "siap") return <LayarMuat gagal={muat === "gagal"} onUlang={() => setUlang((n) => n + 1)} />;
  const asal = dariKampung() ? "/seratus" : "/jalan-bakti", orang = M ? peduli((M.r.kisah ?? []) as Catatan[]).at(-1) : undefined;
  // Perbuatan yang sudah tercatat ditawarkan sebagai bukti; yang sudah dipakai di anak tangga lain tidak diulang.
  const jejak = M ? [...selesai((M.r.obor ?? []) as Kebaikan[]).filter((x) => x.hasil !== "belum").map((x) => baris(x).slice(0, 160)), buktiRantai(f, d)].filter((x, i, a) => x && a.indexOf(x) === i && ![0, 1, 2, 3, 4].some((n) => f[`t_bukti${n}`] === x)).slice(0, 3) : [];
  const P = t?.id ? PUNCAK[t.id] : null, B = t ? BIDANG[t.bidang] : null;

  return <main className="min-h-screen latar-kain pb-24 text-[#22304a]">
    {ubah || !t ? <div className="mx-auto max-w-3xl space-y-10 px-4 pt-4">
      <Link to={asal} className={cn(kecil, "inline-grid w-11 place-items-center px-0")} aria-label={asal === "/seratus" ? "Pulang ke kampung" : "Ke Jalan Bakti"}><ArrowLeft aria-hidden className="h-5 w-5" /></Link>
      <header><h1 className={cn(tegas, "text-[2.9rem] leading-[0.95] md:text-7xl")}>{T.judul}</h1><p className="mt-4 max-w-xl text-lg leading-snug md:text-xl">{T.isi}</p></header>
      {orang && <p className={cn(tinta, "rounded-[22px] bg-[#fff3cf] px-5 py-4")}><span className="block text-base">{T.dariKampung}</span><span className="mt-1 block font-tulis text-2xl font-bold leading-snug">{pendek(orang)[0].toUpperCase() + pendek(orang).slice(1)}</span></p>}
      <Suntikan f={f} atur={atur} />
      <section><h2 className={soal}>{TEKS_CERITA.bayang}</h2><p className="mt-3 text-lg leading-snug">{TEKS_CERITA.bayangIsi}</p><ul className="mt-4 space-y-2.5">{(Object.keys(PUNCAK) as IdPuncak[]).map((k) => { const on = f.t_puncak === k; return <li key={k}><button type="button" aria-pressed={on} onClick={() => atur({ t_puncak: k })} className={cn(tinta, "block w-full rounded-[22px] px-5 py-4 text-left", on ? "bg-[#16233f] text-white" : "bg-white hover:bg-[#fff3cf]")}><span className={cn(tegas, "block text-xl leading-tight md:text-2xl")}>{PUNCAK[k].judul}</span><span className="mt-1 block text-base leading-snug">{PUNCAK[k].arti}</span></button></li>; })}</ul>
        <label className="mt-4 block text-lg font-semibold">{T.puncakLain}<input maxLength={120} placeholder={T.contohLain} className={cn(kotak, "mt-2 font-normal")} value={f.t_lain ?? ""} onChange={(e) => atur({ t_lain: e.target.value })} /></label></section>
      <section><h2 className={soal}>{T.kelas}</h2><div className="mt-4 flex flex-wrap gap-2">{KELAS_TANGGA.map((k) => <Cip key={k.v} on={kelas === k.v} onClick={() => atur({ t_kelas: String(k.v), t_sejak: d })}>{k.label}</Cip>)}</div></section>
      <section><h2 className={soal}>{T.bidang}</h2>{usul.length > 0 && <div className="mt-4 rounded-[22px] bg-[#fff3cf] p-4"><p className="text-base">{T.saranBidang}</p><div className="mt-2 flex flex-wrap gap-2">{usul.map((k) => <Cip key={k} on={f.t_bidang === k} onClick={() => atur({ t_bidang: k })}>{BIDANG[k].label}</Cip>)}</div></div>}
        <div className="mt-4 flex flex-wrap gap-2">{(Object.keys(BIDANG) as IdBidang[]).filter((k) => !usul.includes(k)).map((k) => <Cip key={k} on={f.t_bidang === k} onClick={() => atur({ t_bidang: k })}>{BIDANG[k].label}</Cip>)}</div><Link to="/kenali-dirimu" className={cn(garis, "mt-3")}>{TEKS_CERITA.belumTahu}</Link></section>
      <section><h2 className={soal}>{T.sulit}</h2><p className="mt-3 text-lg leading-snug">{T.sulitIsi}</p><div className="mt-4 flex flex-wrap gap-2">{(Object.keys(SULIT) as IdSulit[]).map((k) => { const a = sulitDari(f); return <Cip key={k} on={a.includes(k)} onClick={() => atur({ t_sulit: (a.includes(k) ? a.filter((x) => x !== k) : [...a, k]).join(",") })}>{SULIT[k].label}</Cip>; })}</div><Link to="/teduh" className={cn(garis, "mt-3")}>{T.teduh}</Link></section>
      <button type="button" disabled={!t} className={cn(utama, "w-full text-xl disabled:opacity-45 md:w-auto")} onClick={() => { setUbah(false); window.scrollTo({ top: 0 }); track("tangga_susun", { value: `${f.t_puncak || "sendiri"}:${f.t_bidang}` }); }}>{T.buka}</button>
    </div>
    : <><section className="bg-gradient-to-b from-[#0d1730] via-[#24427a] to-[#e4f5ec] px-4 pb-10 pt-4"><div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between gap-4"><Link to={asal} className={cn(kecil, "inline-grid w-11 place-items-center px-0")} aria-label={asal === "/seratus" ? "Pulang ke kampung" : "Ke Jalan Bakti"}><ArrowLeft aria-hidden className="h-5 w-5" /></Link><button type="button" className="min-h-11 text-right text-base font-semibold text-white underline underline-offset-4" onClick={() => setUbah(true)}>{T.ubah}</button></div>
        <header className="mt-6 text-white md:ml-[24%]"><p className="text-lg">{T.puncak}</p><h1 className="mt-1 font-tulis !text-[2.3rem] !font-bold !leading-[1.1] text-[#ffc22e] md:!text-[3.6rem]">{t.puncak}</h1>{P && <p className="mt-3 max-w-xl text-lg leading-snug">{T.dicari}: {P.dicari[0].toLowerCase() + P.dicari.slice(1)}</p>}<a href="#kini" className="mt-2 inline-flex min-h-11 items-center text-base font-semibold underline underline-offset-4 md:hidden">{T.sekarang}</a></header>
        <ol className="mt-8 flex flex-col-reverse gap-3">{t.pijak.map((x) => { const A = ANAK_TANGGA[x.ke], kini = x.keadaan === "kini"; return <li key={x.ke} id={kini ? "kini" : undefined} style={{ "--i": x.ke } as React.CSSProperties} className="scroll-mt-24 md:ml-[calc(var(--i)*6%)] md:w-[76%]">
          {kini ? <article className={cn(tinta, "rounded-[28px] bg-[#ffc22e] p-5 md:p-8")}><div className="flex flex-wrap items-baseline justify-between gap-x-6"><h2 className={cn(tegas, "text-4xl leading-none md:text-5xl")}>{A.judul}</h2><p className="text-base font-semibold">{T.kini}. {x.kapan.nama}</p></div>
              <p className="mt-5 text-base">{T.sekarang}</p><p className={cn(tegas, "mt-1 text-2xl leading-tight md:text-3xl")}>{x.bangun}</p>
              {punya && x.ke < 3 && <div className="mt-4 rounded-2xl bg-white p-4"><p className="text-base">{T.punyamu}</p><p className="mt-1 font-tulis text-xl font-bold leading-snug">{punya}</p></div>}
              <div className="mt-5 grid gap-5 md:grid-cols-2"><div><p className="text-base font-semibold">{T.pelajari}</p><ul className="mt-1.5 list-disc space-y-1 pl-5 text-lg leading-snug">{x.belajar.map((b) => <li key={b}><a href={cariBelajar(b)} target="_blank" rel="noopener noreferrer" aria-label={`${T.cariBelajar}: ${b}`} className="underline decoration-[#22304a]/45 underline-offset-4 hover:decoration-[#22304a]">{b[0].toUpperCase() + b.slice(1)}</a></li>)}</ul></div>
                <label className="block text-base font-semibold">{T.bukti}<span className="mt-1.5 block text-lg font-normal leading-snug">{A.bukti}</span><input maxLength={160} placeholder={T.buktiIsi} className={cn(kotak, "mt-2 font-normal")} value={f[`t_bukti${x.ke}`] ?? ""} onChange={(e) => atur({ [`t_bukti${x.ke}`]: e.target.value })} /></label></div>
              {!x.bukti && jejak.length > 0 && <div className="mt-4"><p className="text-base">{T.buktiAda}</p><div className="mt-2 flex flex-wrap gap-2">{jejak.map((y) => <button key={y} type="button" onClick={() => atur({ [`t_bukti${x.ke}`]: y })} className={cn(tinta, "min-h-11 rounded-2xl border-2 bg-white px-4 py-1.5 text-left text-base leading-snug hover:bg-[#fff3cf]")}>{y}</button>)}</div></div>}
              {sulitDari(f).length > 0 && <div className="mt-5 border-t-2 border-[#22304a]/25 pt-4"><p className="text-base font-semibold">{T.akal}</p><ul className="mt-1.5 space-y-2 text-lg leading-snug">{sulitDari(f).map((k) => <li key={k}><b className="font-semibold">{SULIT[k].label}.</b> {SULIT[k].akal}</li>)}</ul></div>}
              <div className="mt-6 flex flex-wrap gap-3"><button type="button" className={cn(utama, "bg-[#22304a] text-white hover:bg-[#33466b]")} onClick={async () => { await simpan(); ke("/rencana-aksi"); }}>{T.hari}</button><button type="button" className={kecil} onClick={() => naik(x.ke + 1)}>{T.sampai}</button></div><p className="mt-3 text-base leading-snug">{T.hariIsi(x.ulang)}</p>
              {x.ke > 0 && <button type="button" className={garis} onClick={() => naik(x.ke - 1)}>{T.turun}</button>}</article>
          : x.keadaan === "sudah" ? <article className={cn(tinta, "flex gap-3 rounded-[22px] bg-[#f3e2b8] px-5 py-4")}><Check aria-hidden className="mt-0.5 h-6 w-6 shrink-0" strokeWidth={3} /><div><h2 className={cn(tegas, "text-xl leading-tight")}>{A.judul}</h2><p className="mt-0.5 text-base leading-snug">{x.bukti || x.bangun}</p></div></article>
          : <article className="rounded-[22px] border-2 border-white/70 bg-[#16233f] px-5 py-4 text-white"><div className="flex flex-wrap items-baseline justify-between gap-x-4"><h2 className={cn(tegas, "text-xl leading-tight md:text-2xl")}>{A.judul}</h2><p className="text-base text-white/85">{x.kapan.nama}</p></div><p className="mt-1 text-base leading-snug md:text-lg">{x.bangun}</p></article>}</li>; })}</ol>
        {tahap === 5 && <article id="kini" className={cn(tinta, "mt-4 rounded-[28px] bg-[#ffc22e] p-5 md:p-8")}><p className={cn(tegas, "text-3xl leading-tight")}>{T.penuh}</p><div className="mt-4 flex flex-wrap items-center gap-4"><Link to="/obor" className={cn(utama, "inline-flex items-center bg-white")}>Teruskan obornya</Link><button type="button" className={garis} onClick={() => naik(4)}>{T.turun}</button></div></article>}
      </div></section>
      <div className="mx-auto max-w-3xl space-y-10 px-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2"><p className="text-base">{T.simpan}</p><TandaSimpan status={status} onUlangi={() => void simpan()} /><Link to="/proposal-diri" className={garis}>{T.proposal}</Link></div>
        {M && <TanggaKhas key={t.bidang} f={f} m={M} t={t} atur={atur} />}
        {M && <CeritaKu f={f} m={M} kini={d} atur={atur} />}
        {kelas >= 6 && kelas <= 9 && <section className={cn(tinta, "rounded-[28px] bg-white p-5 md:p-8")}><h2 className={soal}>{TEKS_TUMBUH.siswa}</h2><p className="mt-3 font-tulis text-2xl font-bold leading-snug">{TUMBUH[kelas as KelasTumbuh].ajak}</p></section>}
        <Tokoh id={t.id} />
        {tahap < 2 && <section><h2 className={soal}>{T.dekat}</h2><p className="mt-3 text-lg leading-snug">{T.dekatIsi}</p><Link to="/seratus" className={cn(utama, "mt-4 inline-flex items-center")}>{T.cari}</Link></section>}
        {P && <section><h2 className={soal}>{T.fakta}</h2><ul className="mt-4 divide-y-2 divide-[#22304a]/15 border-y-2 border-[#22304a]/15">{P.fakta.map((x) => <li key={x.t} className="py-4"><p className="text-lg leading-snug">{x.t}</p>{x.u && <a href={x.u} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-base underline underline-offset-4">{x.s}</a>}</li>)}</ul><p className="mt-3 text-base leading-snug">{T.dicek}</p></section>}
        {P && <section className="rounded-[28px] bg-[#fff3cf] p-5 md:p-8"><h2 className={soal}>{T.tertutup}</h2><p className="mt-3 text-lg leading-snug">{P.tertutup}</p></section>}
        <section><h2 className={soal}>{T.arah}</h2><p className="mt-3 text-lg leading-snug">{B!.arah}</p></section>
        <section><h2 className={soal}>{T.bekal}</h2><ul className="mt-4 space-y-5">{BEKAL_DUNIA.map((x) => <li key={x.judul}><h3 className="text-xl font-semibold leading-tight">{x.judul}</h3><p className="mt-1 text-lg leading-snug">{x.kenapa}</p>{x.u.startsWith("/") ? <Link to={x.u} className={garis}>{x.di}</Link> : <a href={x.u} target="_blank" rel="noopener noreferrer" className={garis}>{x.di}</a>}</li>)}</ul></section>
        <DasarCerita />
      </div></>}
  </main>;
}

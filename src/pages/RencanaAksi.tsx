// Rencana Bakti: satu langkah tiga puluh hari lebih dulu, renungan dan pertanyaan yang lebih panjang menyusul. Isian lamanya tetap di kunci yang sama.
import { TEKS_BEKAL } from "@/data/bekalContent";
import { TEKS_CERITA } from "@/data/ceritaContent";
import { TEKS_UJUNG } from "@/data/ujungContent";
import { bacaHal } from "@/lib/hal";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useUserTrack } from "@/hooks/useUserTrack";
import { rencanaAksiContent as R } from "@/data/rencanaAksiContent";
import { DALIL_ANFAL_60_TERBUKA } from "@/data/flags";
import Rantai30 from "@/components/pendamping/Rantai30";
import { kecil, tegas, utama } from "@/components/pendamping/gayaKampung";
import { TEKS_30 as T } from "@/data/rencana30Content";
import { bacaFase } from "@/lib/perangkat";
import { hariIni } from "@/lib/penanggalan";
import { bekalKenali, muatPerjalanan, susunProposal } from "@/lib/proposalDiri";
import { keadaan30 } from "@/lib/rencana30";
import { susunTangga } from "@/lib/tangga";
import { TEKS_TANGGA } from "@/data/tanggaContent";
import { cn } from "@/lib/utils";
import { useSimpanOtomatis } from "@/hooks/useSimpanOtomatis";
import { LayarMuat, TandaSimpan } from "@/components/SimpanOtomatis";

const LS_KEY = "sulu_phase5_action_plan";

type FormState = Record<string, string>;

function buildEmptyForm(): FormState {
  const f: FormState = { portfolioMoment: "" };
  R.form.gerak.forEach((g) => g.fields.forEach((fd) => (f[fd.key] = "")));
  return f;
}

const lipat = "group rounded-[22px] border-2 border-[#22304a] bg-white px-5 py-2 md:px-7", kepala = "flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-xl font-semibold leading-snug [&::-webkit-details-marker]:hidden", isian = "mt-2 w-full rounded-2xl border-2 border-[#22304a] bg-white px-4 py-3 text-lg";
const Panah = () => <ChevronDown aria-hidden className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />;
const Alinea = ({ t }: { t: string }) => <>{t.split("\n\n").map((p) => <p key={p} className="text-lg leading-relaxed">{p}</p>)}</>;
function Ayat({ arab, terjemah, rujukan }: { arab: string; terjemah: string; rujukan: string }) {
  return <figure><p dir="rtl" lang="ar" className="text-right text-[1.75rem] leading-[2.1] [font-family:Amiri,serif] md:text-[2.2rem]">{arab}</p><blockquote className="mt-3 text-xl leading-snug">{terjemah}</blockquote><figcaption className="mt-2 text-base">{rujukan}</figcaption></figure>;
}

export default function RencanaAksi() {
  const { user, loading: authLoading } = useAuth();
  const track = useUserTrack();
  const [form, setForm] = useState<FormState>(buildEmptyForm);
  const uid = user?.id ?? null;
  const [muat, setMuat] = useState<"sedang" | "siap" | "gagal">("sedang");
  const [ulang, setUlang] = useState(0);
  const { status, simpan } = useSimpanOtomatis({ tabel: "phase_5_action_plan", kunciLokal: LS_KEY, uid, data: form, siap: muat === "siap" });

  // Yang pernah ditulis siswa atau dibilang orang tentangnya, untuk dipakai lagi dengan satu ketukan.
  const [bekal, setBekal] = useState<string[]>([]), [langkahJB, setLangkahJB] = useState(""), [langkahBekal, setLangkahBekal] = useState(""), [skill, setSkill] = useState<string[]>([]);
  useEffect(() => { if (authLoading) return; let hidup = true; void muatPerjalanan(uid).then((m) => { if (!hidup) return; const p = susunProposal(m); setBekal(bekalKenali(m).slice(0, 5)); setSkill(p.bekal.kompetensi.slice(0, 8)); setLangkahBekal(typeof m.b.step === "string" ? m.b.step.trim().split("\n")[0] : ""); setLangkahJB((p.lembar?.mingguini ?? "").trim() || (typeof m.j.langkah === "string" ? m.j.langkah.trim() : "")); }).catch(() => undefined); return () => { hidup = false; }; }, [uid, authLoading]);

  useEffect(() => {
    if (authLoading) return;
    setMuat("sedang");
    (async () => {
      try {
        if (uid) {
          const p5 = await bacaFase("phase_5_action_plan", uid);
          if (p5.error) throw p5.error;
          const saved = (p5.data?.data ?? {}) as FormState;
          setForm({ ...buildEmptyForm(), ...saved });
        } else {
          const raw = localStorage.getItem(LS_KEY);
          if (raw) setForm({ ...buildEmptyForm(), ...JSON.parse(raw) });
        }
        setMuat("siap");
      } catch (e) {
        console.error(e);
        setMuat("gagal");
      }
    })();
  }, [uid, authLoading, ulang]);

  const update = (key: string, value: string) => setForm((p) => ({ ...p, [key]: value }));
  // Rencana lama yang ditulis sebelum ada rantai menjadi langkah pertamanya, tanpa mengetik ulang.
  const isi = useMemo<FormState>(() => (form.aksi30?.trim() && !form.r30_apa?.trim() && !form.r30_kapan ? { ...form, r30_apa: form.aksi30.trim() } : form), [form]);

  if (muat !== "siap") return <LayarMuat gagal={muat === "gagal"} onUlang={() => setUlang((n) => n + 1)} />;

  const H = R.rumus.hilman, saran: Record<string, string[]> = { kesesuaian: bekal, kembangkan: skill }, kali = keadaan30(form, hariIni())?.jumlah ?? 0, ulangT = susunTangga(form, hariIni())?.kini?.ulang ?? "", langkahTangga = ulangT && ulangT[0].toUpperCase() + ulangT.slice(1);
  return (
    <main className="mx-auto max-w-3xl space-y-8 px-4 pb-16 pt-8 text-[#22304a] md:pt-14">
      <header><h1 className={cn(tegas, "text-[2.7rem] leading-[0.98] md:text-6xl")}>{T.judul}</h1><p className="mt-4 max-w-xl text-lg leading-snug md:text-xl">{T.isi}</p></header>
      <Rantai30 f={isi} onUbah={setForm} saran={[[T.dari, langkahJB], [TEKS_TANGGA.dariRencana, langkahTangga], [TEKS_BEKAL.dariRencana, langkahBekal], [TEKS_UJUNG.saran, bacaHal()?.h ?? ""]]} />
      <TandaSimpan status={status} onUlangi={() => void simpan()} />

      <details className={lipat} open={!form.r30_mulai || undefined}><summary className={kepala}>{T.renungan}<Panah /></summary>
        <div className="space-y-5 pb-6 pt-2"><Alinea t={R.pembuka.teks} /><Ayat arab={R.pembuka.ayatArab} terjemah={R.pembuka.ayatTerjemah} rujukan={R.pembuka.ayatRujukan} /><Alinea t={R.pembuka.penutupTeks} /></div></details>
      <details className={lipat}><summary className={kepala}>{T.rumus}<Panah /></summary>
        <div className="space-y-5 pb-6 pt-2"><Alinea t={R.rumus.pengantar} /><Ayat arab={R.rumus.ayatArab} terjemah={R.rumus.ayatTerjemah} rujukan={R.rumus.ayatRujukan} /><p className="text-lg leading-relaxed">{R.rumus.tafsir}</p>{R.rumus.portfolioFraming.map((p) => <p key={p} className="text-lg leading-relaxed">{p}</p>)}
          {DALIL_ANFAL_60_TERBUKA && <div className="space-y-3"><p className="text-lg leading-relaxed">{H.teks}</p><Ayat arab={H.dalil2Arab} terjemah={H.dalil2Terjemah} rujukan="" /><p className="text-lg leading-relaxed">{H.jembatan}</p></div>}
          <label className="block text-lg font-semibold">{R.rumus.refleksiPrompt}<span className="block text-base font-normal">{R.rumus.refleksiHint}</span><Textarea rows={3} className={isian} value={form.portfolioMoment} onChange={(e) => update("portfolioMoment", e.target.value)} /></label></div></details>

      <section><h2 className={cn(tegas, "text-3xl leading-none")}>{T.susul}</h2><p className="mt-2 text-lg leading-snug">{T.susulIsi}</p>
        <div className="mt-4 space-y-3">{R.form.gerak.map((g) => { const F = (g.fields as Array<{ key: string; label: string; prompt: string; framing?: string }>).filter((x) => x.key !== "aksi30" && x.key !== "pendamping"), n = F.filter((x) => form[x.key]?.trim()).length; return <details key={g.title} className={lipat}><summary className={kepala}><span>{g.title === "Komitmen" ? "Niat dan doa" : g.title}<span className="ml-2 text-base font-normal">{n} dari {F.length}</span></span><Panah /></summary>
          <div className="space-y-7 pb-6 pt-2">{F.map((x) => <div key={x.key}><label className="block text-lg font-semibold" htmlFor={`ra-${x.key}`}>{x.prompt}</label>{x.framing && <p className="mt-1 text-base leading-snug">{x.framing}</p>}
            {(saran[x.key] ?? []).length > 0 && <div className="mt-2"><p className="text-base">{T.punyamu}</p><ul className="mt-1.5 flex flex-wrap gap-2">{saran[x.key].filter((b) => !(form[x.key] ?? "").includes(b)).map((b) => <li key={b}><button type="button" onClick={() => update(x.key, [form[x.key]?.trim(), b].filter(Boolean).join(". "))} className="min-h-11 rounded-2xl border-2 border-dashed border-[#22304a] px-3.5 py-1.5 text-left text-base leading-snug hover:bg-[#fff3cf]">{b}</button></li>)}</ul></div>}
            <Textarea id={`ra-${x.key}`} rows={2} className={isian} value={form[x.key] ?? ""} onChange={(e) => update(x.key, e.target.value)} /></div>)}</div></details>; })}</div></section>

      <section className="rounded-[28px] bg-[#f3e2b8] p-5 md:p-8"><h2 className={cn(tegas, "text-3xl leading-none")}>{T.doa}</h2><p className="mt-4 text-lg leading-relaxed">{R.doa.pengantar}</p><div className="mt-5"><Ayat arab={R.doa.ayatArab} terjemah={R.doa.ayatTerjemah} rujukan={R.doa.ayatRujukan} /></div><p className="mt-5 text-lg leading-relaxed">{R.doa.setelah}</p>
        <details className="group mt-3"><summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-lg font-semibold underline underline-offset-4 [&::-webkit-details-marker]:hidden">{T.baca}</summary><p className="mt-2 text-lg leading-relaxed">{R.doa.istianah}</p><p className="mt-3 text-lg leading-relaxed">{track === "mahasiswa_iou" ? R.doa.khidmahNudgeDewasa : R.doa.khidmahNudge}</p></details></section>

      <div className="flex flex-wrap items-center gap-4"><Link to="/proposal-diri" className={cn(utama, "inline-flex items-center")}>{T.lanjut}{kali > 0 ? ` (${kali} kali)` : ""}</Link><Link to="/ringkasan" className={cn(kecil, "inline-flex items-center")}>{T.surat}</Link><Link to="/tangga" className={cn(kecil, "inline-flex items-center")}>{TEKS_TANGGA.dariJalan}</Link><Link to="/tangga#cerita" className={cn(kecil, "inline-flex items-center")}>{TEKS_CERITA.lagi}</Link></div>
      <section className="border-t-2 border-[#22304a]/15 pt-5"><h2 className="text-lg font-semibold">{T.dasar}</h2><ul className="mt-2 space-y-2 text-base leading-snug">{T.dasarIsi.map((x) => <li key={x.u}>{x.t} <a href={x.u} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{x.s}</a></li>)}</ul></section>
    </main>
  );
}

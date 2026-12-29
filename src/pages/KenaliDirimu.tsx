import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Share2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { kenaliDirimuContent as C, type Prompt } from "@/data/kenaliDirimuContent";
import { PINTU, SINGKAT, TEKS_PINTU as P, type IdPintu } from "@/data/kenaliPintuContent";
import { bacaFase } from "@/lib/perangkat";
import { useSimpanOtomatis } from "@/hooks/useSimpanOtomatis";
import MintaCermin from "@/components/pendamping/MintaCermin";
import { LayarMuat, TandaSimpan } from "@/components/SimpanOtomatis";
import { kecil, tegas, tinta, utama } from "@/components/pendamping/gayaKampung";
import { cn } from "@/lib/utils";

const LS_KEY = "sulu_phase2a";

type Answers = Record<string, string>;

// ─── Reusable components ──────────────────────────────────────────
function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-5">
      <h2 className="font-heading text-xl font-semibold text-foreground">{title}</h2>
      {subtitle && <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{subtitle}</p>}
    </div>
  );
}

// Pembagi kelompok (kicker + heading + garis pengantar)
function GroupHeading({ kicker, heading, line }: { kicker: string; heading: string; line: string }) {
  return (
    <div className="mt-12 mb-6">
      <p className="text-xs font-medium tracking-[0.2em] uppercase text-[hsl(var(--torch-gold))]">{kicker}</p>
      <h2 className="mt-1 font-heading text-2xl font-bold text-foreground">{heading}</h2>
      <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{line}</p>
    </div>
  );
}

function JournalingPrompt({
  question,
  starter,
  value,
  onChange,
  minH = "min-h-[100px]",
}: {
  question: string;
  starter?: string;
  value: string;
  onChange: (v: string) => void;
  minH?: string;
}) {
  return (
    <div>
      <p className="text-base text-foreground leading-relaxed">{question}</p>
      {starter && <p className="text-sm text-muted-foreground italic mt-1">{starter}</p>}
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Tuliskan di sini ..."
        className={`mt-2 ${minH}`}
      />
    </div>
  );
}

// ─── Prompt registry (id → label for share summary) ──────────────
const PROMPT_LABELS: Record<string, string> = {
  d1_q1: "Fondasi Keimanan: Ayat/doa yang menenangkan",
  d1_q2: "Fondasi Keimanan: Nilai Islam yang membimbing",
  d1_q3: "Fondasi Keimanan: Rutinitas amal",
  d2_q1: "Sifat dan kebisaanku: Momen 'ini saya banget'",
  d2_q2: "Sifat dan kebisaanku: Yang orang lain perhatikan",
  d2_q3: "Sifat dan kebisaanku: Peran yang cocok",
  d3_q1: "Orang-orang di sekitarku: Komentar positif",
  d3_q2: "Orang-orang di sekitarku: Penyadaran baru",
  d3_q3: "Orang-orang di sekitarku: Manfaat ke komunitas",
  d4_q1: "Masa depan yang kumau: 5 tahun mendatang",
  d4_q2: "Masa depan yang kumau: Yang ingin dihindari",
  d4_q3: "Masa depan yang kumau: Sumber keyakinan",
  free_nikmat: "Nikmat lainnya",
  ach_q1: "Pengalaman & peran",
  ach_q2: "Memberi manfaat nyata",
  ach_q3: "Pengalaman sulit yang berbuah baik",
  abu_q1: "Yang paling jelas terlihat",
  ge_gap: "Yang masih ingin dikuatkan",
  ge_mitigasi: "Cara menumbuhkannya",
  final_free: "Catatan tambahan",
};

const DOMAIN_KEYS = {
  d1: ["d1_q1", "d1_q2", "d1_q3"],
  d2: ["d2_q1", "d2_q2", "d2_q3"],
  d3: ["d3_q1", "d3_q2", "d3_q3"],
  d4: ["d4_q1", "d4_q2", "d4_q3"],
};

/** Satu pertanyaan satu layar. Urutan dan kuncinya sama dengan daftar lengkap, jadi isian lama tetap terbaca. */
interface Langkah { id: string; bab: string; tanya: string; awal?: string; bantu?: string; cermin?: boolean }
const LANGKAH: Langkah[] = [
  ...C.domains.flatMap((d) => d.prompts.map((p) => ({ id: p.id, bab: d.title, tanya: p.question, awal: p.starter }))),
  { id: C.nikmatLain.id, bab: C.pelengkapGroup.heading, tanya: C.nikmatLain.label, awal: C.nikmatLain.placeholder, bantu: C.nikmatLain.helper },
  ...[...C.achievement.prompts, C.achievement.optional.prompt].map((p) => ({ id: p.id, bab: C.achievement.title, tanya: p.question, awal: p.starter })),
  { id: C.abu.prompt.id, bab: C.cerminGroup.heading, tanya: C.abu.prompt.question, awal: C.abu.prompt.starter, cermin: true },
  { id: C.finalFree.id, bab: C.cerminGroup.heading, tanya: C.finalFree.label, bantu: C.finalFree.helper },
  { id: C.growthEdge.gap.id, bab: C.growthEdge.heading, tanya: C.growthEdge.gap.label, awal: C.growthEdge.gap.starter, bantu: C.growthEdge.gap.helper },
  { id: C.growthEdge.mitigasi.id, bab: C.growthEdge.heading, tanya: C.growthEdge.mitigasi.label, awal: C.growthEdge.mitigasi.starter },
];
const BAB = [...new Set(LANGKAH.map((x) => x.bab))];

export default function KenaliDirimu() {
  const { user, loading: authLoading } = useAuth();
  const [a, setA] = useState<Answers>({});
  const [showAchOpt, setShowAchOpt] = useState(false);
  const uid = user?.id ?? null;
  const [muat, setMuat] = useState<"sedang" | "siap" | "gagal">("sedang");
  const [ulang, setUlang] = useState(0);
  // Mirror ke localStorage untuk semua pengguna: Surat Perjalanan (compileSurat) membacanya dari sana.
  const { status, simpan } = useSimpanOtomatis({ tabel: "phase_2a_inventory", kunciLokal: LS_KEY, uid, data: a, siap: muat === "siap" });

  const set = (k: string) => (v: string) => setA((prev) => ({ ...prev, [k]: v }));

  // Hydrate
  useEffect(() => {
    if (authLoading) return;
    setMuat("sedang");
    (async () => {
      try {
        if (uid) {
          const { data, error } = await bacaFase("phase_2a_inventory", uid);
          if (error) throw error;
          setA((data?.data ?? {}) as Answers);
          if (data?.data) {
            try { localStorage.setItem(LS_KEY, JSON.stringify(data.data)); } catch {}
          }
        } else {
          const raw = localStorage.getItem(LS_KEY);
          if (raw) setA(JSON.parse(raw));
        }
        setMuat("siap");
      } catch (e) {
        console.error(e);
        setMuat("gagal");
      }
    })();
  }, [uid, authLoading, ulang]);

  // Auto-show optional achievement if it has content
  useEffect(() => {
    if (a.ach_q3 && a.ach_q3.trim()) setShowAchOpt(true);
  }, [a.ach_q3]);

  const domainsDone = useMemo(() => {
    return (Object.values(DOMAIN_KEYS) as string[][]).filter((keys) =>
      keys.some((k) => (a[k] || "").trim().length > 0),
    ).length;
  }, [a]);

  async function handleSave() {
    if (await simpan()) toast.success("Catatan tersimpan ✓");
    else toast.error("Gagal menyimpan, coba lagi");
  }

  function handleShareWA() {
    const lines: string[] = ["Hai, ini catatan refleksi diri saya dari platform Sulu IOU:", ""];
    Object.entries(PROMPT_LABELS).forEach(([k, label]) => {
      const v = (a[k] || "").trim();
      if (v) lines.push(`${label}:\n${v}\n`);
    });
    const summary = lines.join("\n");
    window.open(`https://wa.me/?text=${encodeURIComponent(summary)}`, "_blank");
  }

  // Mulai dari pertanyaan pertama yang masih kosong; tautan #cermin langsung ke cermin dari luar.
  const { hash } = useLocation();
  const [semua, setSemua] = useState(false);
  const [i, setI] = useState(-1);
  // Jalur pendek menurut keadaan hari ini; hanya di ingatan layar, tidak disimpan.
  const [jalur, setJalur] = useState<Langkah[] | null>(null), U = jalur ?? LANGKAH;
  const isian = useRef<HTMLTextAreaElement>(null);
  const terisi = (id: string) => (a[id] || "").trim().length > 0;
  const jumlah = LANGKAH.filter((x) => terisi(x.id)).length;
  useEffect(() => { if (muat === "siap" && hash === "#cermin") setI(LANGKAH.findIndex((x) => x.cermin)); }, [muat, hash]);
  const ke = (n: number) => { if (n < 0) setJalur(null); setI(n); window.scrollTo(0, 0); if (n >= 0 && n < U.length) window.setTimeout(() => isian.current?.focus({ preventScroll: true }), 60); };
  const mulai = () => { const k = LANGKAH.findIndex((x) => !terisi(x.id)); ke(k < 0 ? LANGKAH.length : k); };
  const lewatPintu = (k: IdPintu) => { setJalur(PINTU[k].isi.map((id) => LANGKAH.find((x) => x.id === id)!)); ke(0); };
  const pakaiAwal = (x: Langkah) => { set(x.id)((x.awal ?? "").replace(/\.\.\..*$/, " ")); isian.current?.focus(); };

  if (muat !== "siap") return <LayarMuat gagal={muat === "gagal"} onUlang={() => setUlang((n) => n + 1)} />;

  const penutup = (
      <section className="rounded-xl bg-secondary/40 p-6 mb-10 space-y-4 text-foreground/90 leading-relaxed text-justify">
        <p>Semua yang baru saja kamu kenali adalah amanah, dan modal gerakmu.</p>
        <p>
          Nikmat Allah bukan untuk disimpan, tapi untuk dipergunakan di jalan-Nya. Ibnul Qayyim
          menjelaskan, bahwa hakikat syukur adalah{" "}
          <em>"Mengucap pujian atas nikmat yang diterima, mencintainya, dan memanfaatkannya di jalan ketaatan."</em>{" "}
          (Thariqul Hijratain, 508)
        </p>
        <p>
          Inilah yang dimaksud dengan syukur di ayat{" "}
          <em>"Sesungguhnya jika kamu bersyukur, niscaya Aku akan menambah (nikmat) kepadamu..."</em>{" "}
          (QS Ibrahim: 7)
        </p>
        <p>
          Bukan sekadar mengucap alhamdulillah, tapi memanfaatkannya untuk beramal saleh, untuk
          memberi manfaat pada agama dan sesama.
        </p>
        <p>Sebagian kita mungkin tak punya harta, tapi punya tenaga; manfaatkanlah!</p>
        <p>Atau, tak punya kecerdasan, tapi kuat dalam kegigihan; gunakanlah di jalan Allah!</p>
        <p>
          Niscaya, Ia akan menjaga segala yang telah kau miliki, dan menambahkan apa yang belum kau
          kuasai.
        </p>
      </section>
  );
  const simpanan = (
      <div className="flex flex-col gap-4">
        <Button variant="secondary" onClick={handleSave} disabled={status === "sedang"} className="w-full sm:w-auto">
          {status === "sedang" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {C.save.button}
        </Button>
        <TandaSimpan status={status} onUlangi={() => void simpan()} />

        <p className="text-base text-foreground/90 leading-relaxed mt-4">{C.save.ctaBody}</p>
        <Button
          asChild
          className="w-full sm:w-auto bg-[hsl(var(--torch-gold))] text-[hsl(var(--ink-deep))] hover:bg-[hsl(var(--torch-gold))]/90"
        >
          <Link to="/kenali-dirimu/skill">{C.save.ctaLabel}</Link>
        </Button>
      </div>
  );
  if (!semua) {
    const x = U[i], b = x ? BAB.indexOf(x.bab) : -1;
    if (i < 0) return (
      <main className="mx-auto max-w-2xl px-5 pb-28 pt-8 text-[#22304a]">
        <h1>{C.pembuka.h1}</h1>
        <p className="mt-4 text-lg leading-relaxed">{C.pembuka.ayatLead}</p>
        <blockquote className="mt-1 text-2xl font-semibold leading-snug">{C.pembuka.ayat}<span className="mt-1 block text-base font-normal">{C.pembuka.ayatRef}</span></blockquote>
        <p className="mt-5 text-lg leading-relaxed">{C.pembuka.h1sub}</p>
        <h2 className={cn(tegas, "mt-9 text-3xl leading-none")}>{P.judul}</h2><p className="mt-2 text-base">{P.isi}</p>
        <ul className="mt-4 space-y-2.5">{(Object.keys(PINTU) as IdPintu[]).map((k) => <li key={k}><button type="button" onClick={() => lewatPintu(k)} className={cn(tinta, "block min-h-14 w-full rounded-[20px] bg-white px-5 py-3 text-left text-lg font-semibold leading-snug hover:bg-[#ffc22e]")}>{PINTU[k].label}</button></li>)}</ul>
        <Link to="/kisah" className="mt-2 inline-flex min-h-11 items-center text-base font-medium underline underline-offset-4">{P.nulis}</Link>
        <h2 className={cn(tegas, "mt-10 text-2xl leading-none")}>{P.semuaBab}</h2><p className="mt-2 text-base">{jumlah ? C.langkah.terisi(jumlah, LANGKAH.length) : C.langkah.santai}</p>
        <ol className="mt-4 border-t-2 border-[#22304a]/15">{BAB.map((k) => { const L = LANGKAH.filter((y) => y.bab === k), n = L.filter((y) => terisi(y.id)).length; return <li key={k} className="border-b-2 border-[#22304a]/15"><button type="button" onClick={() => ke(LANGKAH.indexOf(L.find((y) => !terisi(y.id)) ?? L[0]))} className="flex min-h-14 w-full items-center gap-4 py-2 text-left hover:bg-[#fff3cf]"><span className="flex-1 text-xl font-bold leading-tight">{k}</span><span aria-hidden className="flex gap-1.5">{L.map((y) => <span key={y.id} className={cn("h-3.5 w-3.5 rounded-full border-2 border-[#22304a]", terisi(y.id) ? "bg-[#ffc22e]" : "bg-white")} />)}</span><span className="sr-only">{C.langkah.terisi(n, L.length)}</span></button></li>; })}</ol>
        {jumlah > 0 && jumlah < LANGKAH.length && <button type="button" className={cn(kecil, "mt-5")} onClick={mulai}>{C.langkah.lanjutkan}</button>}<br /><button type="button" className="mt-4 min-h-11 text-base font-medium underline underline-offset-4" onClick={() => { setSemua(true); window.scrollTo(0, 0); }}>{C.langkah.semua}</button><br /><Link to="/seratus" className="inline-flex min-h-11 items-center text-base font-medium underline underline-offset-4">{C.langkah.kampung}</Link>
      </main>
    );
    if (!x && jalur) { const T = jalur.filter((y) => terisi(y.id)); return <main className="mx-auto max-w-2xl px-5 pb-28 pt-8 text-[#22304a]"><h1>{T.length ? P.selesai : P.kosong}</h1>
      {T.length > 0 && <ul className={cn(tinta, "mt-6 divide-y-2 divide-[#22304a]/12 rounded-[24px] bg-white px-5")}>{T.map((y) => <li key={y.id} className="py-4"><p className="text-base font-semibold leading-snug">{SINGKAT[y.id] ?? y.tanya}</p><p className="mt-1 whitespace-pre-line font-tulis text-[1.45rem] font-bold leading-snug">{a[y.id].trim()}</p></li>)}</ul>}
      <div className="mt-7 flex flex-wrap gap-3"><Link to="/tangga" className={cn(utama, "inline-flex items-center")}>{P.pakai}</Link><button type="button" className={cn(kecil, "min-h-12")} onClick={() => { setJalur(null); setI(LANGKAH.findIndex((y) => y.cermin)); window.scrollTo(0, 0); }}>{P.cermin}</button><Link to="/kenali-dirimu/skill" className={cn(kecil, "inline-flex min-h-12 items-center")}>{P.bekal}</Link></div>
      <TandaSimpan status={status} onUlangi={() => void simpan()} /><button type="button" className="mt-3 min-h-11 text-base font-medium underline underline-offset-4" onClick={() => ke(-1)}>{P.lagi}</button></main>; }
    if (!x) return <main className="mx-auto max-w-2xl px-5 pb-28 pt-8 text-[#22304a]"><h1>{C.langkah.selesai}</h1><p className="mb-8 mt-3 text-lg">{C.langkah.terisi(jumlah, LANGKAH.length)}</p>{penutup}{simpanan}<button type="button" className={cn(kecil, "mt-6")} onClick={() => ke(-1)}>{C.langkah.lihat}</button></main>;
    const pertama = LANGKAH.findIndex((y) => y.bab === x.bab) === i, dom = C.domains.find((d) => d.title === x.bab);
    const pengantar = !pertama || jalur ? "" : dom ? dom.subtitle : x.bab === C.achievement.title ? C.achievement.subtitle : x.bab === C.growthEdge.heading ? C.growthEdge.intro : x.bab === C.pelengkapGroup.heading ? C.pelengkapGroup.line : "";
    return (
      <main className="mx-auto flex min-h-[calc(100svh-7rem)] max-w-2xl flex-col px-5 pb-28 pt-5 text-[#22304a]">
        <div aria-hidden className="flex gap-1.5">{jalur ? jalur.map((y, n) => <span key={y.id} className={cn("h-3 flex-1 rounded-full border-2 border-[#22304a]", n <= i ? "bg-[#ffc22e]" : "bg-white")} />) : BAB.map((k, n) => { const L = LANGKAH.filter((y) => y.bab === k); return <span key={k} className="h-3 flex-1 overflow-hidden rounded-full border-2 border-[#22304a] bg-white"><span className="block h-full bg-[#ffc22e] transition-[width] duration-500" style={{ width: `${n < b ? 100 : n > b ? 0 : (100 * (L.indexOf(x) + 1)) / L.length}%` }} /></span>; })}</div>
        <div className="mt-3 flex items-baseline justify-between gap-4"><p className="text-base font-semibold">{x.bab}</p><p className="shrink-0 text-base tabular-nums">{i + 1} dari {U.length}</p></div>
        <div key={x.id} className="mt-6 flex-1 duration-300 animate-in fade-in motion-reduce:animate-none">
          {pengantar && <p className="mb-5 text-base leading-relaxed">{pengantar}</p>}
          {x.cermin && <div className={cn(tinta, "mb-7 rounded-[22px] border-2 bg-[#dff3ea] p-5")}><p className="text-lg leading-relaxed">{C.zaid.body} <b>{C.zaid.ask}</b></p><MintaCermin /></div>}
          <label htmlFor={`kd-${x.id}`} className={cn(tegas, "block text-[1.65rem] leading-[1.15] md:text-4xl")}>{SINGKAT[x.id] ?? x.tanya}</label>{SINGKAT[x.id] && <p className="mt-3 text-base leading-snug">{x.tanya}</p>}
          {x.bantu && <p className="mt-2 text-base leading-snug">{x.bantu}</p>}
          {x.awal && !terisi(x.id) && <button type="button" onClick={() => pakaiAwal(x)} className="mt-3 min-h-11 text-left text-base leading-snug underline underline-offset-4">{C.langkah.awal} “{x.awal}”</button>}
          <textarea ref={isian} id={`kd-${x.id}`} value={a[x.id] || ""} onChange={(e) => set(x.id)(e.target.value)} rows={5} className={cn(tinta, "mt-2 block w-full resize-y rounded-[22px] bg-white p-4 text-lg leading-relaxed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22304a]")} />
        </div>
        <div className="sticky bottom-0 z-10 -mx-5 mt-6 flex items-center justify-between gap-4 bg-[#f3f8f7] py-5 pl-[5.5rem] pr-5 lg:static lg:mx-0 lg:bg-transparent lg:px-0"><button type="button" className={kecil} onClick={() => ke(i - 1)}>{C.langkah.kembali}</button><button type="button" className={utama} onClick={() => { if (terisi(x.id)) void simpan(); ke(i + 1); }}>{terisi(x.id) ? C.langkah.lanjut : C.langkah.lewati}</button></div>
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-5"><TandaSimpan status={status} onUlangi={() => void simpan()} /><Link to="/seratus" className="inline-flex min-h-11 items-center text-base underline underline-offset-4">{C.langkah.kampung}</Link><button type="button" className="min-h-11 text-base underline underline-offset-4" onClick={() => ke(-1)}>{C.langkah.lihat}</button></div>
      </main>
    );
  }
  return (
    <main className="container mx-auto px-6 py-12 max-w-2xl">
      <button type="button" className={cn(kecil, "mb-4")} onClick={() => { setSemua(false); ke(-1); }}>{C.langkah.satu}</button>
      {/* Sticky progress */}
      <div className="sticky top-12 z-20 -mx-6 mb-6 border-b border-border bg-background/85 px-6 py-2 backdrop-blur">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {domainsDone} {C.progressSuffix}
        </p>
      </div>

      {/* ── NARASI PEMBUKA SYUKUR ── */}
      <section className="prose-sm space-y-4">
        <p className="text-base leading-relaxed text-foreground/90">{C.pembuka.ayatLead}</p>
        <blockquote className="border-l-4 border-[hsl(var(--torch-gold))] bg-secondary/40 px-4 py-3 italic text-foreground/90">
          {C.pembuka.ayat}
          <span className="not-italic block mt-1 text-sm text-muted-foreground">{C.pembuka.ayatRef}</span>
        </blockquote>
        <p className="text-base leading-relaxed text-foreground/90">{C.pembuka.intro}</p>
        <h1 className="font-heading text-2xl font-bold text-foreground mt-8">{C.pembuka.h1}</h1>
        <p className="text-sm text-muted-foreground mt-2">{C.pembuka.h1sub}</p>
      </section>

      {/* ── UST. HILMAN TOUCHPOINT ── */}
      <div className="border-l-4 border-[hsl(var(--torch-gold))] bg-secondary/40 px-4 py-3 mt-6 italic text-foreground/90">
        {C.hilman}
      </div>

      {/* ── INTI: 4 DOMAIN ── */}
      <GroupHeading {...C.domainsGroup} />
      {C.domains.map((d) => (
        <section key={d.id} className="rounded-xl border border-border bg-card p-6 mb-6">
          <SectionHeader title={d.title} subtitle={d.subtitle} />
          <div className="space-y-6">
            {d.prompts.map((p) => (
              <JournalingPrompt
                key={p.id}
                question={p.question}
                starter={p.starter}
                minH={(p as Prompt).minH}
                value={a[p.id] || ""}
                onChange={set(p.id)}
              />
            ))}
          </div>
        </section>
      ))}

      {/* ── PELENGKAP DIRI ── */}
      <GroupHeading {...C.pelengkapGroup} />

      {/* Nikmat lainnya */}
      <div className="mb-6">
        <label className="text-sm font-medium text-foreground">{C.nikmatLain.label}</label>
        <p className="text-sm text-muted-foreground mb-2">{C.nikmatLain.helper}</p>
        <Textarea
          value={a[C.nikmatLain.id] || ""}
          onChange={(e) => set(C.nikmatLain.id)(e.target.value)}
          placeholder={C.nikmatLain.placeholder}
          className="min-h-[80px]"
        />
      </div>

      {/* Achievement Log */}
      <section className="rounded-xl border border-border bg-card p-6 mb-6">
        <SectionHeader title={C.achievement.title} subtitle={C.achievement.subtitle} />
        <div className="space-y-6">
          {C.achievement.prompts.map((p) => (
            <JournalingPrompt
              key={p.id}
              question={p.question}
              starter={p.starter}
              minH={(p as Prompt).minH}
              value={a[p.id] || ""}
              onChange={set(p.id)}
            />
          ))}
          {!showAchOpt ? (
            <button
              type="button"
              onClick={() => setShowAchOpt(true)}
              className="text-sm text-[hsl(var(--torch-gold))] underline-offset-4 hover:underline"
            >
              {C.achievement.optional.toggleLabel}
            </button>
          ) : (
            <JournalingPrompt
              question={C.achievement.optional.prompt.question}
              starter={C.achievement.optional.prompt.starter}
              value={a[C.achievement.optional.prompt.id] || ""}
              onChange={set(C.achievement.optional.prompt.id)}
            />
          )}
        </div>
      </section>

      {/* ── CERMIN DARI LUAR ── */}
      <GroupHeading {...C.cerminGroup} />

      {/* Zaid bin Tsabit */}
      <section className="rounded-2xl bg-secondary/60 p-6 mb-6">
        <p className="text-base leading-relaxed text-foreground/90">
          {C.zaid.body} <em>{C.zaid.ask}</em>
        </p>
        <MintaCermin />
        <Button variant="outline" className="mt-4" onClick={handleShareWA}>
          <Share2 className="mr-2 h-4 w-4" />
          {C.zaid.shareLabel}
        </Button>
      </section>

      {/* Abu Mahdzurah */}
      <section className="rounded-xl border border-border bg-card p-6 mb-6">
        <SectionHeader title={C.abu.title} />
        <JournalingPrompt
          question={C.abu.prompt.question}
          starter={C.abu.prompt.starter}
          value={a[C.abu.prompt.id] || ""}
          onChange={set(C.abu.prompt.id)}
        />
      </section>

      {/* Free text final */}
      <div className="mb-6">
        <label className="text-sm font-medium text-foreground">{C.finalFree.label}</label>
        <p className="text-sm text-muted-foreground mb-2">{C.finalFree.helper}</p>
        <Textarea
          value={a[C.finalFree.id] || ""}
          onChange={(e) => set(C.finalFree.id)(e.target.value)}
          placeholder={C.finalFree.placeholder}
          className="min-h-[100px]"
        />
      </div>

      {/* ── GROWTH EDGE (beat baru) ── */}
      <Separator className="my-10" />
      <section className="rounded-xl border border-border bg-card p-6 mb-6">
        <p className="text-xs font-medium tracking-[0.2em] uppercase text-[hsl(var(--torch-gold))]">{C.growthEdge.kicker}</p>
        <h2 className="mt-1 mb-3 font-heading text-xl font-semibold text-foreground">{C.growthEdge.heading}</h2>
        <p className="text-base leading-relaxed text-foreground/90 mb-6">{C.growthEdge.intro}</p>
        <div className="space-y-6">
          <div>
            <JournalingPrompt
              question={C.growthEdge.gap.label}
              starter={C.growthEdge.gap.starter}
              value={a[C.growthEdge.gap.id] || ""}
              onChange={set(C.growthEdge.gap.id)}
            />
            <p className="mt-1 text-xs text-muted-foreground italic">{C.growthEdge.gap.helper}</p>
          </div>
          <JournalingPrompt
            question={C.growthEdge.mitigasi.label}
            starter={C.growthEdge.mitigasi.starter}
            value={a[C.growthEdge.mitigasi.id] || ""}
            onChange={set(C.growthEdge.mitigasi.id)}
          />
        </div>
        <p className="mt-6 text-sm leading-relaxed text-foreground/80">{C.growthEdge.closing}</p>
      </section>

      <Separator className="my-10" />

      {penutup}
      {simpanan}
    </main>
  );
}

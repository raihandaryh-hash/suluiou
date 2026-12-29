import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { bacaFase } from "@/lib/perangkat";
import { useSimpanOtomatis } from "@/hooks/useSimpanOtomatis";
import { LayarMuat, TandaSimpan } from "@/components/SimpanOtomatis";
import { kecil, tegas, tinta, utama } from "@/components/pendamping/gayaKampung";
import { BEKAL, TEKS_BEKAL as T, type IdBekal } from "@/data/bekalContent";
import { ID_BEKAL, langkahBekal, sempit, usulBekal } from "@/lib/bekal";
import { hariIni } from "@/lib/penanggalan";
import { muatPerjalanan } from "@/lib/proposalDiri";
import type { Isian } from "@/lib/rencana30";
import { PILIHAN_PENGALAMAN, catatanSkalaBaru, type Pengalaman } from "@/data/kenaliSkillContent";
import { KOMPETENSI_KE_PETA, hrefPeta, tautanPeta, mintaMasukan, pesanMasukan } from "@/data/skillMapGel2Content";
import { track } from "@/lib/track";

const LS_KEY = "sulu_phase2b";

// Nilai lama penilaian diri; tetap dibaca dan disimpan apa adanya, tidak ditampilkan (lihat kenaliSkillContent.ts).
type Rating = "belum" | "sedang" | "percaya";

type SkillData = {
  ratings: Record<string, Rating>;
  pengalaman: Record<string, Pengalaman>;
  selected: string[];
  why: string;
  step: string;
  /** Masukan dari orang tepercaya yang dicatat siswa sendiri (#165). */
  masukan?: string;
};

const EMPTY: SkillData = { ratings: {}, pengalaman: {}, selected: [], why: "", step: "", masukan: "" };

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-5">
      <h2 className="font-heading text-xl font-semibold text-foreground">{title}</h2>
      {subtitle && (
        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}

function MintaMasukan({ namaKompetensi, masukan, onMasukan }: { namaKompetensi: string[]; masukan: string; onMasukan: (v: string) => void }) {
  const M = mintaMasukan;
  const bawaan = pesanMasukan(namaKompetensi);
  // Pesan bisa disunting; selama belum disunting, ia ikut berubah bila pilihan kompetensi berubah.
  const [suntingan, setSuntingan] = useState<string | null>(null);
  const pesan = suntingan ?? bawaan;
  const salin = async () => {
    try {
      await navigator.clipboard.writeText(pesan);
      toast.success(M.tersalin);
      track("minta_masukan_bagikan", { method: "salin" });
    } catch {
      toast.error(M.gagalSalin);
    }
  };
  return (
    <section className="rounded-xl border border-border bg-card p-6 mb-8">
      <SectionHeader title={M.judul} subtitle={M.pengantar} />
      <label htmlFor="kk-pesan" className="sr-only">Pesan minta masukan</label>
      <p id="kk-pesan-hint" className="text-xs text-muted-foreground mb-2">{M.suntingHint}</p>
      <Textarea id="kk-pesan" aria-describedby="kk-pesan-hint" value={pesan} onChange={(e) => setSuntingan(e.target.value)} className="min-h-[170px] text-sm" />
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Button asChild>
          <a href={`https://wa.me/?text=${encodeURIComponent(pesan)}`} target="_blank" rel="noopener noreferrer" onClick={() => track("minta_masukan_bagikan", { method: "wa" })}>
            {M.tombolWa}
          </a>
        </Button>
        <Button variant="outline" type="button" onClick={salin}>{M.tombolSalin}</Button>
      </div>
      <div className="mt-6">
        <label htmlFor="kk-masukan" className="font-semibold text-foreground">{M.catatanLabel}</label>
        <p id="kk-masukan-hint" className="text-xs text-muted-foreground mt-1">{M.catatanHint}</p>
        <Textarea id="kk-masukan" aria-describedby="kk-masukan-hint" value={masukan} onChange={(e) => onMasukan(e.target.value)} placeholder={M.catatanPlaceholder} className="mt-2 min-h-[90px]" />
      </div>
    </section>
  );
}

export default function KenaliDirimuSkill() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [d, setD] = useState<SkillData>(EMPTY);
  const uid = user?.id ?? null;
  const [muat, setMuat] = useState<"sedang" | "siap" | "gagal">("sedang");
  const [ulang, setUlang] = useState(0);
  const { hash } = useLocation(), [f, setF] = useState<Isian>({}), [i, setI] = useState(-1);
  const { status, simpan } = useSimpanOtomatis({ tabel: "phase_2b_skills", kunciLokal: LS_KEY, uid, data: d, siap: muat === "siap" });

  useEffect(() => {
    if (authLoading) return;
    setMuat("sedang");
    (async () => {
      try {
        if (uid) {
          const { data, error } = await bacaFase("phase_2b_skills", uid);
          if (error) throw error;
          setD(EMPTY);
          if (data?.data) {
            const merged = { ...EMPTY, ...(data.data as SkillData) };
            setD(merged);
            // Mirror to localStorage so compileSurat() (Surat Perjalanan) can read it.
            localStorage.setItem(LS_KEY, JSON.stringify(merged));
          }
        } else {
          const raw = localStorage.getItem(LS_KEY);
          if (raw) setD({ ...EMPTY, ...JSON.parse(raw) });
        }
        void muatPerjalanan(uid).then((m) => setF(m.r as Isian));
        setMuat("siap");
      } catch (e) {
        console.error(e);
        setMuat("gagal");
      }
    })();
  }, [uid, authLoading, ulang]);

  const p = d.pengalaman ?? {}, n = ID_BEKAL.filter((k) => p[k]).length, akhir = i >= ID_BEKAL.length, kini = hariIni();
  const ke = (x: number) => { setI(x); window.scrollTo(0, 0); };
  // Yang sudah lengkap langsung melihat hasilnya; tautan #masukan membuka hasil juga, karena bagian itu ada di sana.
  useEffect(() => { if (muat === "siap" && (n === ID_BEKAL.length || hash === "#masukan")) setI(ID_BEKAL.length); /* sekali saat dimuat */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [muat]);
  const jawab = (id: IdBekal, v: Pengalaman) => { setD((x) => ({ ...x, pengalaman: { ...x.pengalaman, [id]: v } })); window.setTimeout(() => ke(i + 1), 160); };
  const pilih = (id: IdBekal) => setD((x) => { if (x.selected.includes(id)) return { ...x, selected: x.selected.filter((y) => y !== id) }; if (x.selected.length >= 3) { toast.info(T.maks); return x; } return { ...x, selected: [...x.selected, id] }; });
  const pakai = (t: string) => setD((x) => (x.step.includes(t) ? x : { ...x, step: [x.step.trim(), t].filter(Boolean).join("\n") }));
  const pindah = async (href: string) => { if (await simpan()) navigate(href); else toast.error(T.gagal); };

  if (muat !== "siap") return <LayarMuat gagal={muat === "gagal"} onUlang={() => setUlang((x) => x + 1)} />;
  const wadah = "mx-auto max-w-2xl px-5 pb-28 pt-8 text-[#22304a]", soal = cn(tegas, "text-3xl leading-none md:text-4xl"), garis = "inline-flex min-h-11 items-center text-base font-semibold underline underline-offset-4";
  const dalil = <details className="mt-8 border-y-2 border-[#22304a]/15 py-1"><summary className="flex min-h-12 cursor-pointer items-center text-lg font-semibold">{T.dalil}</summary><div className="space-y-4 pb-5 text-lg leading-relaxed">
    <p>Suatu ketika, putri Nabi Syu'aib berkata tentang Musa 'alaihissalam: <em>"Sesungguhnya orang yang paling baik yang engkau ambil sebagai pekerja ialah orang yang kuat lagi dapat dipercaya."</em> (QS Al-Qasas: 26)</p>
    <p><em>Al-Qawiyy</em> adalah kapasitas: kekuatan dan kemampuan untuk mengerjakan apa yang ditugaskan. <em>Al-Amin</em> adalah karakter: kejujuran dan amanah dalam menjalankannya tanpa khianat. Keduanya bisa dilatih dan dibangun.</p>
    <p><em>"Katakanlah, 'Setiap orang berbuat sesuai dengan pembawaannya masing-masing.'"</em> (QS Al-Isra': 84)</p></div></details>;

  if (i < 0) return <main className={wadah}><h1>{T.judul}</h1><p className="mt-4 text-lg leading-relaxed">{T.isi}</p>
    {Object.keys(d.ratings ?? {}).length > 0 && n === 0 && <p className="mt-3 text-base leading-snug">{catatanSkalaBaru}</p>}
    <button type="button" className={cn(utama, "mt-7 w-full sm:w-auto")} onClick={() => ke(Math.max(0, ID_BEKAL.findIndex((k) => !p[k])))}>{n ? T.lanjut : T.mulai}</button>{dalil}</main>;

  if (!akhir) { const id = ID_BEKAL[i], x = BEKAL[id]; return <main className="mx-auto flex min-h-[calc(100svh-9rem)] max-w-2xl flex-col px-5 pb-28 pt-5 text-[#22304a]">
    <div aria-hidden className="flex gap-1.5">{ID_BEKAL.map((k, y) => <span key={k} className={cn("h-3 flex-1 rounded-full border-2 border-[#22304a]", p[k] ? "bg-[#ffc22e]" : y === i ? "bg-[#fff3cf]" : "bg-white")} />)}</div>
    <p className="mt-3 text-right text-base tabular-nums">{T.dari(i + 1, ID_BEKAL.length)}</p>
    <div key={id} className="mt-6 duration-300 animate-in fade-in motion-reduce:animate-none"><h1 className="!text-[1.9rem] !leading-[1.12] md:!text-5xl">{x.tanya}</h1>
      <div className="mt-7 space-y-3">{PILIHAN_PENGALAMAN.map((o) => <button key={o.value} type="button" aria-pressed={p[id] === o.value} onClick={() => jawab(id, o.value)} className={cn(tinta, "block min-h-14 w-full rounded-[20px] px-5 py-3 text-left text-xl font-semibold transition-transform active:scale-[0.98] motion-reduce:transition-none", p[id] === o.value ? "bg-[#ffc22e]" : "bg-white hover:bg-[#fff3cf]")}>{o.label}</button>)}</div></div>
    <div className="mt-8 flex items-center justify-between"><button type="button" className={kecil} onClick={() => ke(i - 1)}>{T.kembali}</button><button type="button" className={garis} onClick={() => ke(i + 1)}>{T.lewati}</button></div></main>; }

  const kuat = ID_BEKAL.filter((k) => p[k] === "sering"), usul = usulBekal(p, f, kini), urut = [...usul.map((x) => x.id), ...ID_BEKAL.filter((k) => !usul.some((x) => x.id === k))], S = d.selected.filter((k): k is IdBekal => k in BEKAL);
  return <main className={cn(wadah, "space-y-12")}>
    <section><h1>{T.kuat}</h1>{kuat.length ? <><ul className="mt-5 flex flex-wrap gap-2">{kuat.map((k) => <li key={k} className={cn(tinta, "rounded-full border-2 bg-[#dff3ea] px-4 py-2 text-lg font-semibold")}>{BEKAL[k].nama}</li>)}</ul><p className="mt-4 text-lg leading-snug">{T.kuatIsi}</p></> : <p className="mt-4 text-lg leading-snug">{T.belum}</p>}<button type="button" className={garis} onClick={() => ke(0)}>{T.ulang}</button></section>
    <section><h2 className={soal}>{T.pilih}</h2><p className="mt-3 text-lg leading-snug">{T.pilihIsi}</p><ul className="mt-5 space-y-3">{urut.map((k) => { const on = S.includes(k), u = usul.find((x) => x.id === k); return <li key={k}><button type="button" aria-pressed={on} onClick={() => pilih(k)} className={cn(tinta, "block w-full rounded-[20px] px-5 py-3.5 text-left", on ? "bg-[#ffc22e]" : u ? "bg-[#fff3cf]" : "bg-white hover:bg-[#fff3cf]")}><span className="block text-lg font-semibold leading-snug">{BEKAL[k].nama}</span>{u && <span className="mt-0.5 block text-base leading-snug">{T.usul}. {u.kenapa}</span>}</button></li>; })}</ul></section>
    {S.length > 0 && <section><h2 className={soal}>{T.langkah}</h2><p className="mt-3 text-lg leading-snug">{T.langkahIsi}{sempit(f) ? ` ${T.ringan}` : ""}</p>
      <ul className="mt-5 space-y-4">{S.map((k) => { const l = langkahBekal(k, f), petaIds = KOMPETENSI_KE_PETA[k]; return <li key={k} className={cn(tinta, "rounded-[22px] bg-white p-5")}><h3 className="text-lg font-semibold leading-snug">{BEKAL[k].nama}</h3><p className="mt-2 font-tulis text-[1.4rem] font-bold leading-snug">{l}</p><div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">{!d.step.includes(l) && <button type="button" className={kecil} onClick={() => pakai(l)}>{T.pakai}</button>}{petaIds && <button type="button" className={garis} aria-label={`${tautanPeta}: ${BEKAL[k].nama}`} onClick={() => void pindah(hrefPeta(petaIds))}>{tautanPeta}</button>}</div>
        <details className="mt-1"><summary className="flex min-h-11 cursor-pointer items-center text-base">{T.arti}</summary><p className="text-base leading-snug"><b className="font-semibold">{BEKAL[k].resmi}.</b> {BEKAL[k].arti}</p></details></li>; })}</ul>
      <label className="mt-6 block text-lg font-semibold">{T.contoh}<Textarea value={d.step} onChange={(e) => setD((x) => ({ ...x, step: e.target.value }))} className="mt-2 min-h-[110px] text-lg font-normal" /></label>
      <label className="mt-5 block text-lg font-semibold">{T.kenapa}<Textarea value={d.why} placeholder={T.kenapaContoh} onChange={(e) => setD((x) => ({ ...x, why: e.target.value }))} className="mt-2 min-h-[80px] text-lg font-normal" /></label></section>}
    <div id="masukan" className="scroll-mt-24"><MintaMasukan namaKompetensi={S.map((k) => BEKAL[k].resmi)} masukan={d.masukan ?? ""} onMasukan={(v) => setD((x) => ({ ...x, masukan: v }))} /></div>
    <div><div className="flex flex-wrap gap-3"><button type="button" className={utama} onClick={() => void pindah("/rencana-aksi")}>{T.hari}</button><button type="button" className={cn(kecil, "min-h-12")} onClick={() => void pindah("/jalan-bakti")}>{T.bakti}</button></div><TandaSimpan status={status} onUlangi={() => void simpan()} />{dalil}</div>
  </main>;
}

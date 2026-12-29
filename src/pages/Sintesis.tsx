import { useEffect, useMemo, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";
import { sintesisContent as S } from "@/data/sintesisContent";
import { jalanBaktiContent as JB } from "@/data/jalanBaktiContent";
import { SuluCompanion } from "@/components/sulu/SuluCompanion";
import TenunSintesis from "@/components/TenunSintesis";
import { denganRumusan } from "@/lib/alurBakti";
import { kecil, tegas, tinta, utama } from "@/components/pendamping/gayaKampung";
import { SISI, TANYA, TEKS_SATU as W } from "@/data/satuContent";
import { hariIni } from "@/lib/penanggalan";
import { muatPerjalanan, type MentahPerjalanan } from "@/lib/proposalDiri";
import type { Isian } from "@/lib/rencana30";
import { pilihTanya, susunSisi } from "@/lib/sintesis";
import { susunTangga } from "@/lib/tangga";
import { cn } from "@/lib/utils";
import { bacaFase } from "@/lib/perangkat";
import { useSimpanOtomatis } from "@/hooks/useSimpanOtomatis";
import { LayarMuat, TandaSimpan } from "@/components/SimpanOtomatis";

const LS_KEY = "sulu_phase4_sintesis";

// ── NACE competency labels (mirror of KenaliDirimuSkill) ──
const COMPETENCY_LABELS: Record<string, string> = {
  berpikir_kritis: "Berpikir Kritis",
  komunikasi: "Komunikasi",
  kerja_sama: "Kerja Sama Tim",
  literasi_teknologi: "Literasi Teknologi",
  kepemimpinan: "Kepemimpinan",
  profesionalisme: "Profesionalisme",
  pengembangan_diri: "Pengembangan Diri & Karier",
};

// ── Fondasi Keimanan question labels (mirror of KenaliDirimu PROMPT_LABELS) ──
const FONDASI_LABELS: Record<string, string> = {
  d1_q1: "Ayat/doa yang menenangkan",
  d1_q2: "Nilai Islam yang membimbing",
  d1_q3: "Rutinitas amal",
};
const FONDASI_KEYS = ["d1_q1", "d1_q2", "d1_q3"] as const;

// ── Resolvers for JalanBakti picks ──
function resolveSdgLabels(ids: string[]): string[] {
  const map = new Map<string, string>(JB.sdg.items.map((s) => [s.id as string, s.label as string]));
  return ids.map((id) => map.get(id) ?? id);
}

function resolveSubLabels(ids: string[]): string[] {
  const map = new Map<string, string>();
  JB.klaster.forEach((k) =>
    k.subTantangan.forEach((s) => map.set(s.id, `${s.label} (${k.nama})`)),
  );
  return ids.map((id) => map.get(id) ?? id);
}

function resolvePeduliLabels(ids: string[]): string[] {
  const map = new Map<string, string>();
  JB.lensaKepedulian.tier1Items.forEach((i) => map.set(i.id, i.label));
  JB.lensaKepedulian.tier2Wajah.forEach((i) => map.set(i.id, i.label));
  return ids.map((id) => map.get(id) ?? id);
}

type SintesisData = { refleksi: string; tanya?: string; tenun?: string[]; tenunCatatan?: string };
const EMPTY: SintesisData = { refleksi: "" };

export default function Sintesis() {
  const { user, loading: authLoading } = useAuth();
  const [d, setD] = useState<SintesisData>(EMPTY);
  const uid = user?.id ?? null;
  const [muat, setMuat] = useState<"sedang" | "siap" | "gagal">("sedang");
  const [ulang, setUlang] = useState(0);
  const { status, simpan } = useSimpanOtomatis({ tabel: "phase_4_sintesis", kunciLokal: LS_KEY, uid, data: d, siap: muat === "siap" });

  const [M, setM] = useState<MentahPerjalanan | null>(null);
  // Prior data
  const [sdgTags, setSdgTags] = useState<string[]>([]);
  const [subPicks, setSubPicks] = useState<string[]>([]);
  const [peduliPicks, setPeduliPicks] = useState<string[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [alur, setAlur] = useState<{ lihat: string; rumusan: string; punya: string[] }>({ lihat: "", rumusan: "", punya: [] });
  const [langkah, setLangkah] = useState<string>("");
  const [skillSelected, setSkillSelected] = useState<string[]>([]);
  const [fondasi, setFondasi] = useState<Record<string, string>>({});

  useEffect(() => { if (authLoading) return; let hidup = true; void muatPerjalanan(uid).then((m) => { if (hidup) setM(m); }); return () => { hidup = false; }; }, [uid, authLoading]);
  useEffect(() => {
    if (authLoading) return;
    setMuat("sedang");
    (async () => {
      try {
        if (uid) {
          const [p2a, p2b, p3, p4] = await Promise.all([
            bacaFase("phase_2a_inventory", uid),
            bacaFase("phase_2b_skills", uid),
            bacaFase("phase_3_jalan_bakti", uid),
            bacaFase("phase_4_sintesis", uid),
          ]);
          if (p4.error) throw p4.error;
          const a = (p2a.data?.data ?? {}) as Record<string, string>;
          const b = (p2b.data?.data ?? {}) as { selected?: string[] };
          const j = (p3.data?.data ?? {}) as {
            sdgTags?: string[];
            subPicks?: string[];
            peduliPicks?: string[];
            roles?: string[];
            langkah?: string;
            alur?: { rumusan?: string; lihat?: string; punya?: string[] };
          };
          const f = (p4.data?.data ?? {}) as SintesisData;
          setFondasi(a);
          setSkillSelected(b.selected ?? []);
          setSdgTags(j.sdgTags ?? []);
          setSubPicks(j.subPicks ?? []);
          setPeduliPicks(j.peduliPicks ?? []);
          setRoles(j.roles ?? []);
          setAlur({ lihat: j.alur?.lihat?.trim() ?? "", rumusan: j.alur?.rumusan?.trim() ?? "", punya: j.alur?.punya ?? [] });
          setLangkah(j.langkah ?? "");
          setD({ ...EMPTY, ...f });
          // Mirror Supabase → localStorage so compileSurat() (Surat Perjalanan) works for logged-in users.
          if (p2a.data?.data) localStorage.setItem("sulu_phase2a", JSON.stringify(a));
          if (p2b.data?.data) localStorage.setItem("sulu_phase2b", JSON.stringify(b));
          if (p3.data?.data) localStorage.setItem("jalan_bakti_v1", JSON.stringify(j));
          if (p4.data?.data) localStorage.setItem(LS_KEY, JSON.stringify({ ...EMPTY, ...f }));
        } else {
          const raw = localStorage.getItem(LS_KEY);
          if (raw) setD({ ...EMPTY, ...JSON.parse(raw) });
          // Mirror local fallbacks used by prior phases
          const phase3Raw = localStorage.getItem("jalan_bakti_v1");
          if (phase3Raw) {
            const j = JSON.parse(phase3Raw);
            setSdgTags(j.sdgTags ?? []);
            setSubPicks(j.subPicks ?? []);
            setPeduliPicks(j.peduliPicks ?? []);
            setRoles(j.roles ?? []);
            setAlur({ lihat: j.alur?.lihat?.trim() ?? "", rumusan: j.alur?.rumusan?.trim() ?? "", punya: j.alur?.punya ?? [] });
            setLangkah(j.langkah ?? "");
          }
          const phase2bRaw = localStorage.getItem("sulu_phase2b");
          if (phase2bRaw) setSkillSelected(JSON.parse(phase2bRaw).selected ?? []);
          const phase2aRaw = localStorage.getItem("sulu_phase2a");
          if (phase2aRaw) setFondasi(JSON.parse(phase2aRaw));
        }
        setMuat("siap");
      } catch (e) {
        console.error(e);
        setMuat("gagal");
      }
    })();
  }, [uid, authLoading, ulang]);

  const kemampuanItems = useMemo(
    () => skillSelected.map((id) => COMPETENCY_LABELS[id] ?? id),
    [skillSelected],
  );
  const baktiItems = useMemo(
    () => [alur.lihat, ...resolveSubLabels(subPicks), ...resolvePeduliLabels(peduliPicks)].filter(Boolean),
    [alur.lihat, subPicks, peduliPicks],
  );
  const nilaiBlocks = useMemo(() => {
    const blocks: { q: string; a: string }[] = [];
    for (const k of FONDASI_KEYS) {
      const v = (fondasi?.[k] ?? "").trim();
      if (v) blocks.push({ q: FONDASI_LABELS[k], a: v });
      if (blocks.length >= 2) break;
    }
    return blocks;
  }, [fondasi]);

  if (muat !== "siap") return <LayarMuat gagal={muat === "gagal"} onUlang={() => setUlang((n) => n + 1)} />;

  const kini = hariIni(), sisi = M ? susunSisi(M, baktiItems, kini) : [], isi = sisi.filter((x) => x.isi.length), kosong = sisi.filter((x) => !x.isi.length), tanya = pilihTanya(sisi), t = M ? susunTangga(M.r as Isian, kini) : null;
  const soal = cn(tegas, "text-3xl leading-none md:text-4xl"), garis = "inline-flex min-h-11 items-center text-base font-semibold underline underline-offset-4", tulis = "font-tulis text-[1.45rem] font-bold leading-snug";
  const lanjut = [[W.rumusan, alur.rumusan], [W.peran, roles.join(", ")], [W.sekarang, t?.kini?.bangun ?? ""], [W.langkah, langkah.trim()]].filter(([, x]) => x);
  const cukup = (kemampuanItems.length > 0 || nilaiBlocks.length > 0 || alur.punya.length > 0) && (Boolean(alur.rumusan || alur.lihat) || subPicks.length > 0 || peduliPicks.length > 0 || roles.length > 0);

  return <main className="mx-auto max-w-2xl space-y-12 px-5 pb-28 pt-8 text-[#22304a]">
    <section><h1>{W.judul}</h1><p className="mt-4 text-lg leading-relaxed">{isi.length ? W.isi : W.kosong}</p>
      {isi.length > 0 && <dl className={cn(tinta, "mt-6 divide-y-2 divide-[#22304a]/12 rounded-[28px] bg-white px-5 md:px-8")}>{isi.map((x) => <div key={x.id} className="py-5"><dt className="text-base font-semibold">{SISI[x.id].judul}</dt>{x.isi.map((y) => <dd key={y} className={cn(tulis, "mt-1 whitespace-pre-line")}>{y}</dd>)}</div>)}
        {lanjut.map(([k, x]) => <div key={k} className="py-5"><dt className="text-base font-semibold">{k}</dt><dd className={cn(tulis, "mt-1 whitespace-pre-line")}>{x}</dd></div>)}</dl>}
      {kosong.length > 0 && <ul className="mt-5 space-y-2.5">{kosong.map((x, n) => <li key={x.id}><Link to={SISI[x.id].ke} className={cn(tinta, "flex min-h-14 flex-wrap items-baseline justify-between gap-x-4 rounded-[20px] px-5 py-3 hover:bg-[#fff3cf]", n ? "bg-white" : "bg-[#ffc22e]")}><span className="text-lg font-semibold leading-snug">{SISI[x.id].judul}</span><span className="text-base underline underline-offset-4">{SISI[x.id].ajak}</span></Link></li>)}</ul>}</section>

    <section className={cn(tinta, "rounded-[28px] bg-[#ffc22e] p-5 md:p-8")}><p className="text-base font-semibold">{W.tanya}</p><label htmlFor="st-refleksi" className={cn(tegas, "mt-2 block text-[1.75rem] leading-[1.12] md:text-4xl")}>{TANYA[tanya]}</label>
      {d.tanya && d.tanya !== TANYA[tanya] && d.refleksi.trim() && <p className="mt-3 text-base leading-snug">{W.lama} “{d.tanya}”</p>}
      <Textarea id="st-refleksi" value={d.refleksi} placeholder={W.tanyaContoh} onChange={(e) => setD((p) => ({ ...p, refleksi: e.target.value, tanya: TANYA[tanya] }))} className="mt-4 min-h-[110px] border-[#22304a] bg-white text-lg" /><TandaSimpan status={status} onUlangi={() => void simpan()} /></section>

    {(cukup || (d.tenun ?? []).length > 0) && <section><h2 className={soal}>{W.tenun}</h2><div className="mt-5"><TenunSintesis
      payload={{ fondasi: nilaiBlocks, skills: [...kemampuanItems, ...alur.punya], bakti: [alur.lihat, ...resolveSubLabels(subPicks)].filter(Boolean), siapa: resolvePeduliLabels(peduliPicks), roles: denganRumusan(roles, alur.rumusan), langkah }}
      enough initialTenun={d.tenun ?? []} initialCatatan={d.tenunCatatan ?? ""} onResult={(tenun, tenunCatatan) => setD((p) => ({ ...p, tenun, tenunCatatan }))} /></div></section>}

    <section><h2 className={soal}>{S.ui.penutupSectionTitle}</h2><div className="mt-5 space-y-3"><p dir="rtl" lang="ar" className="text-right text-3xl leading-loose [font-family:Amiri,serif]">{S.penutup.ayatArab}</p><p className="text-lg italic leading-relaxed">{S.penutup.ayatTerjemah}</p><p className="text-base">{S.penutup.ayatRujukan}</p></div>
      <div className="mt-7 flex flex-wrap gap-3"><Link to="/rencana-aksi" className={cn(utama, "inline-flex items-center")}>{W.hari}</Link>{t && <Link to="/tangga#cerita" className={cn(kecil, "inline-flex min-h-12 items-center")}>{W.cerita}</Link>}</div><Link to="/proposal-diri" className={garis}>{W.tunjuk}</Link>
      <details className="mt-6 border-y-2 border-[#22304a]/15"><summary className="flex min-h-12 cursor-pointer items-center text-lg font-semibold">{W.lipat}</summary><div className="space-y-4 pb-5 text-lg leading-relaxed">{[S.triangle.framing, S.terbentuk.reflection, S.penutup.teks].flatMap((x) => x.split("\n\n")).map((x) => <p key={x}>{x}</p>)}</div></details></section>
    {user && <SuluCompanion />}
  </main>;
}

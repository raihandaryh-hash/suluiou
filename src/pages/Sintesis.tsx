import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";
import { sintesisContent as S } from "@/data/sintesisContent";
import { jalanBaktiContent as JB } from "@/data/jalanBaktiContent";
import { kenaliDirimuContent } from "@/data/kenaliDirimuContent";
import { SuluCompanion } from "@/components/sulu/SuluCompanion";
import TenunSintesis from "@/components/TenunSintesis";
import { denganRumusan } from "@/lib/alurBakti";
import { bacaFase } from "@/lib/perangkat";
import { tanpaMerendah } from "@/lib/tanpaMerendah";
import { alurBakti } from "@/data/alurBaktiContent";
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

type SintesisData = { refleksi: string; tenun?: string[]; tenunCatatan?: string };
const EMPTY: SintesisData = { refleksi: "" };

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

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-[hsl(var(--torch-gold))] bg-[hsl(var(--torch-gold))]/10 px-3 py-1.5 text-sm text-foreground font-medium">
      {children}
    </span>
  );
}

function DimensionCard({
  label,
  cue,
  items,
  emptyText,
  textBlocks,
}: {
  label: string;
  cue: string;
  items?: string[];
  emptyText: string;
  textBlocks?: { q: string; a: string }[];
}) {
  const hasItems = items && items.length > 0;
  const hasText = textBlocks && textBlocks.length > 0;
  const isEmpty = !hasItems && !hasText;
  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3">
      <div>
        <p className="font-heading text-base font-semibold text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{cue}</p>
      </div>
      {isEmpty ? (
        <p className="text-sm italic text-muted-foreground">{emptyText}</p>
      ) : hasItems ? (
        <div className="flex flex-wrap gap-2">
          {items!.map((label, i) => (
            <Chip key={i}>{label}</Chip>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {textBlocks!.map((b, i) => (
            <div key={i} className="border-l-2 border-border pl-3">
              <p className="text-xs text-muted-foreground">{b.q}</p>
              <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                {b.a}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Sintesis() {
  const { user, loading: authLoading } = useAuth();
  const [d, setD] = useState<SintesisData>(EMPTY);
  const uid = user?.id ?? null;
  const [muat, setMuat] = useState<"sedang" | "siap" | "gagal">("sedang");
  const [ulang, setUlang] = useState(0);
  const { status, simpan } = useSimpanOtomatis({ tabel: "phase_4_sintesis", kunciLokal: LS_KEY, uid, data: d, siap: muat === "siap" });

  // Prior data
  const [sdgTags, setSdgTags] = useState<string[]>([]);
  const [subPicks, setSubPicks] = useState<string[]>([]);
  const [peduliPicks, setPeduliPicks] = useState<string[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [alur, setAlur] = useState<{ lihat: string; rumusan: string; punya: string[] }>({ lihat: "", rumusan: "", punya: [] });
  const [langkah, setLangkah] = useState<string>("");
  const [skillSelected, setSkillSelected] = useState<string[]>([]);
  const [fondasi, setFondasi] = useState<Record<string, string>>({});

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

  // Minat (sisi-diri) tidak diambil dari sdgTags (itu sisi-lingkungan). L19 (audit niat 24 Nov):
  // sampai modul minat tersedia, pakai jawaban "ini saya banget" (d2_q1) dari Kenali Dirimu sebagai jejak minat.
  const minatBlocks = useMemo<{ q: string; a: string }[]>(() => {
    const prompt = kenaliDirimuContent.domains.flatMap((dm) => dm.prompts).find((x) => x.id === "d2_q1");
    const mentah = (fondasi["d2_q1"] ?? "").trim();
    const a = tanpaMerendah(prompt && mentah.startsWith(prompt.starter) ? mentah.slice(prompt.starter.length) : mentah);
    return a.length >= 3 ? [{ q: S.triangle.dimensi.minat.jejakLabel, a }] : [];
  }, [fondasi]);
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

  async function handleSave() {
    if (await simpan()) toast.success(S.ui.savedToast);
    else toast.error(S.ui.errorToast);
  }

  if (muat !== "siap") return <LayarMuat gagal={muat === "gagal"} onUlang={() => setUlang((n) => n + 1)} />;

  const T = S.triangle;

  return (
    <main className="container mx-auto px-6 py-12 max-w-2xl">
      {/* ── PEMBUKA ── */}
      <section className="space-y-4">
        <h1 className="font-heading text-2xl font-bold text-foreground">{S.ui.pageTitle}</h1>
        {S.pembuka.split("\n\n").map((p, i) => (
          <p key={i} className="text-base leading-relaxed text-foreground/90">
            {p}
          </p>
        ))}
      </section>

      <Separator className="my-10" />

      {/* ── TITIK TEMU ── */}
      <section className="space-y-5">
        <SectionHeader title={S.ui.triangleSectionTitle} />
        <div className="space-y-4">
          {T.framing.split("\n\n").map((p, i) => (
            <p key={i} className="text-base leading-relaxed text-foreground/90">
              {p}
            </p>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <DimensionCard
            label={T.dimensi.minat.label}
            cue={T.dimensi.minat.cue}
            textBlocks={minatBlocks}
            emptyText={T.emptyState.minat}
          />
          <DimensionCard
            label={T.dimensi.kemampuan.label}
            cue={T.dimensi.kemampuan.cue}
            items={kemampuanItems}
            emptyText={T.emptyState.kemampuan}
          />
          <DimensionCard
            label={T.dimensi.nilai.label}
            cue={T.dimensi.nilai.cue}
            textBlocks={nilaiBlocks}
            emptyText={T.emptyState.nilai}
          />
          <DimensionCard
            label={T.dimensi.bakti.label}
            cue={T.dimensi.bakti.cue}
            items={baktiItems}
            emptyText={T.emptyState.bakti}
          />
        </div>
      </section>

      <Separator className="my-10" />

      {/* ── YANG MULAI TERBENTUK (sintesis konvergensi + tarik output Gerakan 2/3) ── */}
      <section className="space-y-4">
        <SectionHeader title={S.terbentuk.title} />
        <p className="text-base leading-relaxed text-foreground/90">{S.terbentuk.reflection}</p>
        {(alur.rumusan || roles.length > 0 || langkah.trim()) && (
          <div className="rounded-xl border border-[hsl(var(--torch-gold))]/40 bg-card p-5 space-y-3">
            {alur.rumusan && (
              <p className="text-sm leading-relaxed text-foreground/90">
                <span className="text-muted-foreground">{alurBakti.gagasan.rumusanLabel}: </span>
                <span className="font-medium">{alur.rumusan}</span>
              </p>
            )}
            {roles.length > 0 && (
              <p className="text-sm leading-relaxed text-foreground/90">
                <span className="text-muted-foreground">{S.terbentuk.peranLabel}: </span>
                <span className="font-medium">{roles.join(", ")}</span>
                <span className="text-muted-foreground"> — {S.terbentuk.peranCue}</span>
              </p>
            )}
            {langkah.trim() && (
              <p className="text-sm leading-relaxed text-foreground/90">
                <span className="text-muted-foreground">{S.terbentuk.langkahLabel}: </span>
                <span className="font-medium whitespace-pre-line">{langkah}</span>
              </p>
            )}
            <p className="text-sm text-muted-foreground">{S.terbentuk.bridgeAksi}</p>
          </div>
        )}
      </section>

      <Separator className="my-10" />

      {/* ── TENUNAN (Sintesis B) — AI menenun kata-kata user sendiri; guardrail anti-foreclosure di edge function ── */}
      <section className="space-y-5">
        <SectionHeader title={S.tenunan.sectionTitle} />
        <TenunSintesis
          payload={{
            fondasi: nilaiBlocks,
            skills: [...kemampuanItems, ...alur.punya],
            bakti: [alur.lihat, ...resolveSubLabels(subPicks)].filter(Boolean),
            siapa: resolvePeduliLabels(peduliPicks),
            roles: denganRumusan(roles, alur.rumusan),
            langkah,
          }}
          enough={
            (kemampuanItems.length > 0 || nilaiBlocks.length > 0 || alur.punya.length > 0) &&
            (Boolean(alur.rumusan || alur.lihat) || subPicks.length > 0 || peduliPicks.length > 0 || roles.length > 0)
          }
          initialTenun={d.tenun ?? []}
          initialCatatan={d.tenunCatatan ?? ""}
          onResult={(tenun, tenunCatatan) => setD((p) => ({ ...p, tenun, tenunCatatan }))}
        />
      </section>

      <Separator className="my-10" />

      {/* ── SATU PERTANYAAN TERAKHIR ── */}
      <section className="space-y-4">
        <SectionHeader title={S.ui.refleksiSectionTitle} />
        <p className="text-base leading-relaxed text-foreground/90">{S.refleksiLima}</p>
        <Textarea
          value={d.refleksi}
          onChange={(e) => setD((p) => ({ ...p, refleksi: e.target.value }))}
          placeholder={S.refleksiPlaceholder}
          className="min-h-[140px]"
        />
      </section>

      <Separator className="my-10" />

      {/* ── PENUTUP ── */}
      <section className="space-y-5">
        <SectionHeader title={S.ui.penutupSectionTitle} />
        {S.penutup.teks.split("\n\n").map((p, i) => (
          <p key={i} className="text-base leading-relaxed text-foreground/90">
            {p}
          </p>
        ))}
        <div className="rounded-xl border border-border bg-secondary/40 px-5 py-5 space-y-3 mt-2">
          <p dir="rtl" lang="ar" className="text-2xl leading-loose text-foreground text-right">
            {S.penutup.ayatArab}
          </p>
          <p className="text-base italic text-foreground/90 leading-relaxed">
            {S.penutup.ayatTerjemah}
          </p>
          <p className="text-xs text-muted-foreground">{S.penutup.ayatRujukan}</p>
        </div>
      </section>

      {/* ── SAVE ── */}
      <div className="flex flex-col items-center gap-3 pt-8 pb-4">
        <Button onClick={handleSave} disabled={status === "sedang"} size="lg">
          {status === "sedang" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {S.ui.saveLabel}
        </Button>
        <TandaSimpan status={status} onUlangi={() => void simpan()} />
      </div>

      <div className="flex flex-col items-center gap-2 pb-12">
        <Button asChild variant="outline" size="lg">
          <Link to="/rencana-aksi">Lanjut: Susun Langkahmu →</Link>
        </Button>
      </div>
      {user && <SuluCompanion />}
    </main>
  );
}

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer,
} from 'recharts';
import { useAssessment } from '@/context/AssessmentContext';
import { traitLabels, type DimensionScores, type TopSelection } from '@/lib/scoring';
import type { Dimension } from '@/data/questions';
import { pathways, getPathwayName } from '@/data/pathways';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Sparkles, ArrowRight, RotateCcw, Loader2, ExternalLink, Check } from 'lucide-react';
import Logo from '@/components/Logo';
import LogoutButton from '@/components/LogoutButton';
import { Skeleton } from '@/components/ui/skeleton';
import { StudentInfoForm } from '@/components/results/StudentInfoForm';
import { api } from '@/services/api';
import { calculateLeadScore, TANPA_IZIN, type IzinSkor } from '@/lib/leadScoring';
import { useToast } from '@/hooks/use-toast';
import { CareerChatbot } from '@/components/results/CareerChatbot';
import RujukanDistress from '@/components/RujukanDistress';
import { ShareButtons } from '@/components/results/ShareButtons';
import { CaptureShareButton } from '@/components/results/CaptureShareButton';
import { MyDataSection } from '@/components/results/MyDataSection';
import { skorCaas } from '@/data/caasQuestions';
// ParentConsentSection tidak lagi ditampilkan (manifest Persetujuan dan Jalur Tarik v0.2): anak tidak mengisi nomor
// orang tua. Komponennya disimpan untuk alur orang tua Tonggak 2.
import { IzinKuliahSection } from '@/components/results/IzinKuliahSection';
import { SaveToGoogleSection } from '@/components/results/SaveToGoogleSection';
import {
  IOU_WA_NUMBER_IKHWAN,
  IOU_WA_NUMBER_AKHWAT,
  IOU_REGISTRATION_URL,
  buildAfterAssessmentMessage,
  buildWaUrl,
} from '@/lib/constants';
import { keselamatanContent } from '@/data/keselamatanContent';
import {HASIL_PUBLIK_TERBUKA, SPINE_B_AWAL} from '@/data/flags';
import { asesmenTerbuka } from '@/lib/aksesAsesmen';
import { clearStudentSession, getStudentSession, markAssessmentComplete } from '@/lib/classSession';
import { keServer, pemilikPerangkat } from '@/lib/progress';
import { bacaPerangkat, tulisPerangkat } from '@/lib/perangkat';
import PintuAkun from '@/components/PintuAkun';

const Results = () => {
  const {
    scores,
    topTraits,
    selectedPathways,
    togglePathway,
    projection,
    isComplete,
    resetAssessment,
    generatingProjection,
    projectionFailed,
    asesmenDitutup,
    studentProfile,
    triggerProjection,
    layer1,
    generatingLayer1,
    triggerLayer1,
    distressHasil,
    tutupDistressHasil,
    hollandCode,
    sdsCounts,
    hexacoAnswers,
  } = useAssessment();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [saved, setSaved] = useState(false);
  const [savedRowId, setSavedRowId] = useState<string | null>(null);
  // Izin per tujuan saat ini (P1/P2). Skor prospek dihitung ulang tiap izin berubah.
  const izinRef = useRef<IzinSkor>(TANPA_IZIN);
  // Formulir kontak hanya tampil sesudah izin dihubungi (P1) aktif; skor dihitung basis data (drizzle 0003).
  const [izinDihubungi, setIzinDihubungi] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const autoSaveTriedRef = useRef(false);
  const [layer1PersistedFor, setLayer1PersistedFor] = useState<string | null>(null);
  const [provinceUsed, setProvinceUsed] = useState<{ value: string; source: 'form' | 'profile' | 'none' } | null>(null);
  const [showProjection, setShowProjection] = useState(false);

  useEffect(() => {
    if (!isComplete) navigate(asesmenTerbuka() ? '/assessment' : SPINE_B_AWAL);
  }, [isComplete, navigate]);

  // Scroll to top when results page mounts (fix UX: user lands mid-page after assessment)
  // Also mark assessment as complete so the session storage TTL (24h) starts.
  useEffect(() => {
    window.scrollTo(0, 0);
    markAssessmentComplete();
  }, []);

  useEffect(() => {
    if (!isComplete || !scores) return;
    void triggerLayer1();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isComplete]);

  // AUTO-SAVE: INSERT row to assessment_results as soon as Results page mounts
  // with a complete assessment. Form submission later UPDATES this same row.
  // This ensures no student loses their score data, even if they never fill the form.
  useEffect(() => {
    if (!isComplete || !scores) return;
    if (autoSaveTriedRef.current) return;
    if (savedRowId) return;
    autoSaveTriedRef.current = true;

    (async () => {
      setAutoSaving(true);
      const session = getStudentSession();
      // CAAS ikut disimpan bersama skor (kunci caas_*), supaya ukuran pra-pasca pilot tidak hilang (RB-2).
      const caas = skorCaas(hexacoAnswers);
      const skorLengkap: Record<string, number> = { ...(scores as Record<string, number>) };
      (Object.keys(caas) as Array<keyof typeof caas>).forEach((d) => {
        const v = caas[d];
        if (v !== null) skorLengkap[`caas_${d}`] = Math.round(v * 100) / 100;
      });
      const profileProvince = studentProfile?.province?.trim() ?? '';

      // Tonggak 2a (B.2, C.3): tamu dan akun tanpa izin menyimpan hasil hanya di perangkat.
      if (!session || !(await keServer(session))) {
        if (session) {
          const sudah = bacaPerangkat<{ dihitung?: boolean }>('hasil', pemilikPerangkat(session));
          tulisPerangkat('hasil', pemilikPerangkat(session), { scores: skorLengkap, selectedPathways, layer1: layer1 ?? null, selesai: new Date().toISOString(), dihitung: true });
          if (session.classId && !sudah?.dihitung) {
            const { supabase } = await import('@/integrations/supabase/client');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            await (supabase as any).rpc('sulu_naikkan_hitung', { p_class: session.classId, p_jenis: 'selesai' });
          }
        }
        setAutoSaving(false);
        return;
      }

      // Check if a row already exists for this session (handles refresh/re-entry).
      try {
        const { supabase } = await import('@/integrations/supabase/client');
        let existingId: string | null = null;
        if (session?.kind === 'google' && session.userId) {
          const { data } = await supabase
            .from('assessment_results')
            .select('id')
            .eq('user_id', session.userId)
            .order('submitted_at', { ascending: false })
            .limit(1)
            .maybeSingle();
          existingId = data?.id ?? null;
        } else if (session?.kind === 'guest' && session.guestIdentifier) {
          const { data } = await supabase
            .from('assessment_results')
            .select('id')
            .eq('guest_identifier', session.guestIdentifier)
            .order('submitted_at', { ascending: false })
            .limit(1)
            .maybeSingle();
          existingId = data?.id ?? null;
        }
        if (existingId) {
          setSavedRowId(existingId);
          setAutoSaving(false);
          return;
        }
      } catch (err) {
        console.warn('check existing result failed:', err);
      }

      // No existing row → INSERT minimal row with score data.
      const leadScore = calculateLeadScore({
        student_name: studentProfile?.name || null,
        student_email: session?.kind === 'google' ? session.email : null,
        student_phone: null, // nomor tamu tidak disimpan ke hasil (manifest 1b; pemeriksa B2)
        school_name: 'Umum',
        match_percentage: 0,
        scores: scores as Record<string, number>,
      }, TANPA_IZIN); // baris baru belum punya izin: skor 0

      const insertData: Parameters<typeof api.saveResult>[0] & Record<string, unknown> = {
        student_name: studentProfile?.name || (session?.kind === 'guest' ? session.name : null),
        student_email: session?.kind === 'google' ? session.email : null,
        student_phone: null, // nomor tamu tidak disimpan ke hasil (manifest 1b; pemeriksa B2)
        student_class: session?.className ?? null,
        school_name: 'Umum',
        student_province: profileProvince || null,
        province: profileProvince || null,
        family_background: studentProfile?.familyBackground || null,
        aspiration: studentProfile?.aspiration || null,
        scores: skorLengkap,
        top_pathway_id: selectedPathways[0] ?? 'none',
        top_pathway_name: selectedPathways[0] ? getPathwayName(selectedPathways[0]) : '-',
        match_percentage: 0,
        all_matches: selectedPathways.map((id) => ({ pathway: { id, name: getPathwayName(id) } })),
        selected_pathways: selectedPathways,
        projection: '',
        lead_score: leadScore,
        layer1_text: layer1 ?? null,
        email_requested: false,
        class_id: session?.classId ?? null,
        guest_identifier: session?.kind === 'guest' ? session.guestIdentifier : null,
        user_id: session?.kind === 'google' ? session.userId : null,
        completed_at: new Date().toISOString(),
      };

      const { error, id } = await api.saveResult(insertData);
      if (error) {
        console.error('AUTO-SAVE failed:', error.message);
        autoSaveTriedRef.current = false; // allow retry
      } else if (id) {
        setSavedRowId(id);
        if (layer1) setLayer1PersistedFor(layer1);
        console.log('AUTO-SAVE success, row id:', id);
      }
      setAutoSaving(false);
    })();
  }, [isComplete, scores, savedRowId, studentProfile, selectedPathways, layer1, hexacoAnswers]);

  // Mode perangkat: layer1 yang datang belakangan ikut disimpan di perangkat.
  useEffect(() => {
    if (savedRowId || !layer1) return;
    const session = getStudentSession();
    if (!session) return;
    const pemilik = pemilikPerangkat(session);
    const ada = bacaPerangkat<Record<string, unknown>>('hasil', pemilik);
    if (ada && ada.layer1 !== layer1) tulisPerangkat('hasil', pemilik, { ...ada, layer1 });
  }, [savedRowId, layer1]);

  useEffect(() => {
    if (!savedRowId || !layer1) return;
    if (layer1PersistedFor === layer1) return;
    void api.updateLayer1(savedRowId, layer1).then(({ error }) => {
      if (!error) setLayer1PersistedFor(layer1);
      else console.warn('updateLayer1 failed:', error.message);
    });
  }, [savedRowId, layer1, layer1PersistedFor]);

  const handleIzinBerubah = (izin: IzinSkor) => {
    izinRef.current = izin;
    setIzinDihubungi(izin.dihubungi);
  };

  const handleRevealProjection = () => {
    if (selectedPathways.length === 0) {
      toast({
        title: 'Pilih dulu',
        description: 'Pilih minimal 1 program yang menarik untukmu.',
        variant: 'destructive',
      });
      return;
    }
    setShowProjection(true);
    void triggerProjection();
  };

  if (!scores) return null;

  // Top selection: first picked program (or empty if none).
  const topSelection: TopSelection = {
    pathwayId: selectedPathways[0] ?? '',
    pathwayName: selectedPathways[0] ? getPathwayName(selectedPathways[0]) : '',
    topTraits,
  };

  const handleSaveStudent = async (info: { name: string; email: string; phone: string; school: string; student_class: string; province: string; email_requested: boolean }) => {
    const formProvince = info.province?.trim() ?? '';
    const profileProvince = studentProfile?.province?.trim() ?? '';
    const resolvedProvince = formProvince || profileProvince || '';
    const provinceSource: 'form' | 'profile' | 'none' = formProvince ? 'form' : profileProvince ? 'profile' : 'none';

    const leadScore = calculateLeadScore({
      student_name: info.name || studentProfile?.name || null,
      student_email: info.email || null,
      student_phone: info.phone || null,
      school_name: info.school || 'Umum',
      match_percentage: 0,
      scores: scores as Record<string, number>,
    }, izinRef.current);

    const session = getStudentSession();

    // Prefer UPDATE if auto-save already created a row.
    if (savedRowId) {
      // Kontak ditulis lewat fungsi basis data yang mensyaratkan izin dihubungi (P1) aktif dan pemilik baris
      // (drizzle 0003 sulu_isi_kontak). UPDATE langsung tersaring RLS tanpa galat (pemeriksa 1b kedua, N1).
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: tersimpan, error: galatRpc } = await (supabase as any).rpc('sulu_isi_kontak', {
        p_result_id: savedRowId,
        p_nama: info.name || studentProfile?.name || '',
        p_surel: info.email || (session?.kind === 'google' ? session.email : '') || '',
        p_hp: info.phone || '',
        p_sekolah: info.school || '',
        p_kelas: info.student_class || '',
        p_provinsi: resolvedProvince || '',
        p_minta_surel: !!info.email_requested,
      });
      const error = galatRpc ?? (tersimpan === true ? null : { message: 'izin dihubungi belum aktif atau baris bukan milikmu' });

      if (error) {
        console.error('UPDATE contact failed:', error.message);
        toast({
          title: 'Oops',
          description: `Gagal mengirim data kontak (${error.message.slice(0, 60)}). Coba lagi atau hubungi fasilitator.`,
          variant: 'destructive',
        });
        return;
      }

      setProvinceUsed({ value: resolvedProvince, source: provinceSource });
      setSaved(true);
      toast({ title: 'Terkirim!', description: 'Tim IOU akan segera menghubungimu.' });
      return;
    }

    // Tanpa baris tersimpan tidak ada izin dihubungi, jadi kontak tidak disimpan (pemeriksa 1b ketiga, N4).
    toast({
      title: 'Hasil belum tersimpan',
      description: 'Muat ulang halaman, lalu coba lagi.',
      variant: 'destructive',
    });
  };

  const radarData = (Object.keys(traitLabels) as Dimension[]).map((key) => ({
    dimension: traitLabels[key],
    value: scores[key],
    fullMark: 5,
  }));

  // B3a/B9: server mengganti layer1 atau proyeksi dengan rujukan distress.
  if (distressHasil) {
    return (
      <div className="min-h-screen bg-background px-4 py-8">
        <div className="container mx-auto max-w-xl">
          <RujukanDistress tingkat={distressHasil} onTutup={tutupDistressHasil} />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-background">
        <header className="p-6 border-b border-border">
          <div className="container mx-auto flex items-center justify-between">
            <Logo size="sm" />
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" className="gap-2" onClick={() => { resetAssessment(); navigate('/'); }}>
                <RotateCcw className="w-4 h-4" />
                Mulai Ulang
              </Button>
              <LogoutButton mode="inline" />
            </div>
          </div>
        </header>

        <div className="container mx-auto px-6 py-12 max-w-5xl">
          <motion.div className="text-center mb-16" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Sparkles className="w-3 h-3 text-primary" />
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                Hasil Asesmenmu
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-heading font-bold mb-3">
              Ini Adalah <span className="text-gradient">Cerminmu</span>
              {studentProfile?.name ? <>, <span className="text-foreground">{studentProfile.name.split(' ')[0]}</span></> : null}
            </h1>
            <p className="text-muted-foreground text-lg">
              Berdasarkan analisis Kepribadian & Minat, inilah profil unikmu.
            </p>
            <p className="text-sm text-muted-foreground mt-3 max-w-2xl mx-auto" role="note">
              {keselamatanContent.nonDiagnostik}
            </p>
          </motion.div>

          {/* Section 1: Profil Psikologismu */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 mb-4">
              <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">
                Profil Psikologismu
              </span>
            </div>
          </div>

          <div id="results-capture-zone" className="bg-background">
            <motion.div className="glass rounded-2xl p-6 md:p-8 mb-6" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }}>
              <h2 className="text-2xl font-heading font-bold mb-6 text-center">Profil Dimensi</h2>
              <ResponsiveContainer width="100%" height={300} className="md:!h-[380px]">
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                  <PolarGrid stroke="hsl(225, 20%, 18%)" />
                  <PolarAngleAxis dataKey="dimension" tick={{ fill: 'hsl(220, 15%, 55%)', fontSize: 10 }} />
                  <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
                  <Radar name="Skor" dataKey="value" stroke="hsl(38, 92%, 50%)" fill="hsl(38, 92%, 50%)" fillOpacity={0.25} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </motion.div>

            <p className="text-xs text-muted-foreground text-center mb-6">
              Profil ini berlaku secara umum, terlepas dari program studi manapun.
            </p>

            {/* Data Saya — collapsible, default tertutup */}
            <MyDataSection scores={scores} hollandCode={hollandCode} sdsCounts={sdsCounts} caas={skorCaas(hexacoAnswers)} />

            {/* Cermin Dirimu (Layer 1) */}
            <motion.div className="glass rounded-2xl p-6 md:p-8 mb-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}>
              <h2 className="text-2xl font-heading font-bold mb-4">Cermin Dirimu</h2>
              {generatingLayer1 ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sedang membaca profilmu...</span>
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ) : (
                <p className="text-base md:text-lg leading-relaxed text-foreground/90 whitespace-pre-line">
                  {layer1 ?? 'Profil kepribadian dan minatmu sudah terekam.'}
                </p>
              )}
            </motion.div>
          </div>

          <CaptureShareButton targetId="results-capture-zone" fileSlug={`sulu-${topSelection.pathwayId || 'profil'}`} resultId={HASIL_PUBLIK_TERBUKA ? savedRowId : null} showLinkShare={HASIL_PUBLIK_TERBUKA} />

          {/* Section 2: Program-Program di IOU Indonesia */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 mb-4">
              <span className="text-xs font-semibold text-teal-400 uppercase tracking-wider">
                Program-Program di IOU Indonesia
              </span>
            </div>
          </div>

          <motion.div className="mb-12" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}>
            <h2 className="text-2xl font-heading font-bold mb-3 text-center">
              Program-Program di IOU Indonesia
            </h2>
            <p className="text-sm text-muted-foreground text-center mb-6">
              Pilih 1–2 program yang paling menarik buatmu. Pilihanmu akan membantu menyesuaikan proyeksi 2030.
            </p>
            <div className="grid md:grid-cols-2 gap-5">
              {pathways.map((p) => {
                const isSelected = selectedPathways.includes(p.id);
                const disabled = !isSelected && selectedPathways.length >= 2;
                return (
                  <motion.button
                    type="button"
                    key={p.id}
                    onClick={() => togglePathway(p.id)}
                    disabled={disabled}
                    className={cn(
                      'glass rounded-2xl p-6 text-left transition-all relative overflow-hidden',
                      'border-2',
                      isSelected
                        ? 'border-primary glow-primary'
                        : 'border-transparent hover:border-primary/30',
                      disabled && 'opacity-50 cursor-not-allowed',
                    )}
                    whileHover={!disabled ? { y: -2 } : undefined}
                  >
                    {isSelected && (
                      <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                        <Check className="w-4 h-4" />
                      </div>
                    )}

                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <h3 className="text-xl font-heading font-bold text-foreground pr-8">
                        {p.name}
                      </h3>
                      <span className={cn(
                        'text-xs font-semibold px-2 py-0.5 rounded-full border',
                        p.degree === 'S2'
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          : 'bg-primary/10 text-primary border-primary/30',
                      )}>
                        {p.degree}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">{p.fullName}</p>
                    {'degreeNote' in p && p.degreeNote && (
                      <p className="text-xs italic text-muted-foreground mb-2">{p.degreeNote}</p>
                    )}

                    <p className="text-sm text-foreground/85 leading-relaxed mt-3 mb-4">
                      {p.description}
                    </p>

                    <div className="border-l-2 border-primary/40 pl-3 mb-4">
                      <p className="text-xs uppercase tracking-wider text-primary font-semibold mb-1">
                        Yang Khas dari IOU
                      </p>
                      <p className="text-sm italic text-foreground/75 leading-relaxed">
                        {p.iouUniqueness}
                      </p>
                    </div>

                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-sm text-primary hover:underline font-medium"
                    >
                      Pelajari lebih lanjut
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </motion.button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground text-center mt-4">
              {selectedPathways.length === 0
                ? 'Belum ada yang dipilih.'
                : `Dipilih: ${selectedPathways.length}/2`}
            </p>
          </motion.div>

          {/* Student Info Form: hanya untuk pengguna yang sudah memberi izin dihubungi (P1). */}
          {izinDihubungi && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.75 }} className="mb-12">
            <StudentInfoForm
              onSubmit={handleSaveStudent}
              saved={saved}
              defaultProvince={studentProfile?.province}
              provinceUsed={provinceUsed}
            />
          </motion.div>}

          {/* Layer 3 */}
          <motion.div className="relative glass rounded-2xl p-8 md:p-12 mb-12 overflow-hidden" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.8 }}>
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-torch-glow to-accent" />
            <div className="flex items-center gap-3 mb-6">
              <Sparkles className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-heading font-bold">Dirimu di Tahun 2030</h2>
            </div>

            {!showProjection ? (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground mb-4">
                  {selectedPathways.length === 0
                    ? 'Pilih minimal 1 program di atas untuk melihat proyeksi yang dipersonalisasi.'
                    : 'Siap melihat gambaran dirimu beberapa tahun ke depan?'}
                </p>
                <Button
                  size="lg"
                  className="gap-2 glow-primary"
                  disabled={generatingLayer1 || selectedPathways.length === 0}
                  onClick={handleRevealProjection}
                >
                  <Sparkles className="w-4 h-4" />
                  {generatingLayer1 ? 'Sedang disiapkan...' : 'Lihat Proyeksi 2030-mu'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            ) : projectionFailed && !generatingProjection && !projection ? (
              <div className="space-y-3" role="alert">
                <p className="text-sm font-semibold">
                  {asesmenDitutup ? keselamatanContent.asesmenDitutupJudul : keselamatanContent.aiGalatJudul}
                </p>
                <p className="text-sm text-muted-foreground">
                  {asesmenDitutup ? keselamatanContent.asesmenDitutupIsi : keselamatanContent.aiGalatIsi}
                </p>
                {!asesmenDitutup && (
                  <Button variant="outline" size="sm" onClick={() => void triggerProjection()}>
                    {keselamatanContent.aiGalatCobaLagi}
                  </Button>
                )}
              </div>
            ) : generatingProjection || !projection ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sedang menyusun proyeksimu di tahun 2030...</span>
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : (
              <>
                <p className="text-lg leading-relaxed text-foreground/90 italic whitespace-pre-line">
                  {projection}
                </p>
                <p className="text-xs text-muted-foreground mt-6">
                  * Proyeksi ini dibuat oleh AI berdasarkan profil kepribadian, minatmu, dan program yang kamu pilih.
                </p>
              </>
            )}
          </motion.div>

          <IzinKuliahSection
            resultId={savedRowId}
            programDipilih={selectedPathways.map((id) => getPathwayName(id))}
            onIzinBerubah={handleIzinBerubah}
          />
          <div className="glass rounded-2xl p-6 md:p-8 mb-12"><PintuAkun /></div>

          <SaveToGoogleSection resultId={savedRowId} />

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.95 }} className="mb-12">
            <ShareButtons scores={scores} topSelection={topSelection} resultId={HASIL_PUBLIK_TERBUKA ? savedRowId : null} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.97 }}
            className="mb-12"
          >
            <button
              type="button"
              onClick={() => navigate('/insight')}
              className="w-full text-left bg-secondary/60 hover:bg-secondary border border-border rounded-2xl p-5 flex items-center justify-between gap-4 transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <div>
                <p className="text-sm font-medium text-foreground leading-snug">
                  Ingin tahu konteks lebih dalam tentang dunia yang akan kamu masuki?
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Lihat data riset pemuda Indonesia & peluang 2030.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
            </button>
          </motion.div>

          <motion.div className="text-center" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1 }}>
            <h2 className="text-2xl font-heading font-bold mb-4">Siap Memulai Perjalanan?</h2>
            <p className="text-muted-foreground mb-8">
              Ambil langkah pertama menuju masa depanmu bersama IOU Indonesia.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                size="lg"
                className="text-lg px-8 py-6 glow-primary gap-2"
                onClick={() => window.open(IOU_REGISTRATION_URL, '_blank')}
              >
                Daftar di IOU Indonesia
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
            <div className="mt-6">
              <p className="text-sm text-muted-foreground mb-3">
                Konsultasi via WhatsApp dengan konselor sesuai gendermu:
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                {(() => {
                  const waMessage = buildAfterAssessmentMessage({
                    studentName: studentProfile?.name ?? null,
                    pathwayName: topSelection.pathwayName ?? null,
                  });
                  return (
                    <>
                      <Button
                        variant="outline"
                        size="lg"
                        className="text-base px-6 py-5 gap-2 w-full sm:w-auto"
                        onClick={() => window.open(buildWaUrl(IOU_WA_NUMBER_IKHWAN, waMessage), '_blank')}
                      >
                        Konselor Ikhwan (Ikhwah)
                      </Button>
                      <Button
                        variant="outline"
                        size="lg"
                        className="text-base px-6 py-5 gap-2 w-full sm:w-auto"
                        onClick={() => window.open(buildWaUrl(IOU_WA_NUMBER_AKHWAT, waMessage), '_blank')}
                      >
                        Konselor Akhwat (Muslimah)
                      </Button>
                    </>
                  );
                })()}
              </div>
            </div>

            {asesmenTerbuka() && (
            <div className="mt-10 pt-8 border-t border-border/40">
              <p className="text-xs text-muted-foreground mb-3">
                Device ini akan dipakai siswa lain?
              </p>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => {
                  if (!confirm('Mulai asesmen baru? Sesi saat ini akan diakhiri di device ini. Hasilmu tetap tersimpan dan bisa kamu akses lagi via login.')) return;
                  resetAssessment();
                  clearStudentSession();
                  navigate('/login', { replace: true });
                }}
              >
                <RotateCcw className="w-4 h-4" />
                Mulai asesmen baru (siswa lain)
              </Button>
            </div>
            )}
          </motion.div>
        </div>
      </div>

      <CareerChatbot scores={scores} topSelection={topSelection} />
    </>
  );
};

export default Results;

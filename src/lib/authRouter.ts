// Decide where an authenticated student should land based on DB state.
// Used by Login (after Google OAuth or guest enroll) and by /consent / /assessment.
import { supabase } from '@/integrations/supabase/client';
import { cariKelasDariKode } from '@/lib/cariKelas';
import { patchStudentSession, type StudentSession } from '@/lib/classSession';
import { getPendingClassCode, clearPendingClassCode } from '@/lib/pendingClassCode';
import {SPINE_B_AWAL} from '@/data/flags';
import { asesmenTerbukaAsync } from '@/lib/aksesAsesmen';
import { cekAdmin } from '@/hooks/useAuth';
import { keServer, pemilikPerangkat, fetchProgress } from '@/lib/progress';
import { bacaPerangkat, tulisPerangkat, unggahPerangkatKeAkun } from '@/lib/perangkat';

// Tonggak 2a: keanggotaan kelas mode perangkat (tamu dan akun tanpa izin) disimpan di perangkat.
interface KelasPerangkat { classId: string; className: string | null }
export function catatKelasPerangkat(session: StudentSession, k: KelasPerangkat) {
  tulisPerangkat('kelas', pemilikPerangkat(session), k);
}

/** Look up a student's most recent class enrollment and return class info. */
async function findEnrolledClass(
  session: StudentSession,
): Promise<{ classId: string; className: string | null } | null> {
  if (!(await keServer(session))) return bacaPerangkat<KelasPerangkat>('kelas', pemilikPerangkat(session));
  try {
    let q = supabase
      .from('class_enrollments')
      .select('class_id, classes:class_id(name, session_closed)')
      .order('enrolled_at', { ascending: false })
      .limit(1);
    q = session.kind === 'google'
      ? q.eq('user_id', session.userId)
      : q.eq('guest_identifier', session.guestIdentifier);
    const { data } = await q.maybeSingle();
    if (!data?.class_id) return null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cls: any = data.classes;
    if (cls?.session_closed) return null;
    return { classId: data.class_id, className: cls?.name ?? null };
  } catch (e) {
    console.warn('[findEnrolledClass] failed', e);
    return null;
  }
}

export type AuthRoute = '/results' | '/assessment' | '/consent' | '/profile' | '/guru-bk' | '/orang-tua' | typeof SPINE_B_AWAL;

/** Try to auto-enroll a Google user using a pending `?kode=` code captured earlier. */
async function tryEnrollFromPendingCode(
  session: StudentSession,
): Promise<{ classId: string; className: string | null } | null> {
  const code = getPendingClassCode();
  if (!code) return null;
  try {
    const { data: cls } = await cariKelasDariKode(code);
    if (!cls || cls.session_closed) {
      clearPendingClassCode();
      return null;
    }
    if (session.kind === 'google' && (await keServer(session))) {
      const { error } = await supabase
        .from('class_enrollments')
        .insert({ class_id: cls.id, user_id: session.userId });
      if (error && !error.message.toLowerCase().includes('duplicate')) {
        console.warn('[tryEnrollFromPendingCode] insert failed', error);
        return null;
      }
    } else {
      catatKelasPerangkat(session, { classId: cls.id, className: cls.name ?? null });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).rpc('sulu_naikkan_hitung', { p_class: cls.id, p_jenis: 'mulai' });
    }
    clearPendingClassCode();
    return { classId: cls.id, className: cls.name ?? null };
  } catch (e) {
    console.warn('[tryEnrollFromPendingCode] failed', e);
    return null;
  }
}

interface ProgressLite {
  consent_given?: boolean;
  student_profile?: Record<string, unknown> | null;
}

function profileHasAllRequired(p: Record<string, unknown> | null | undefined): boolean {
  if (!p) return false;
  const required = [
    'province',
    'familyBackground',
    'learningStyle',
    'careerCertainty',
    'contributionGoal',
    'educationPlan',
  ];
  return required.every((k) => typeof p[k] === 'string' && (p[k] as string).length > 0);
}

/** Determine where the authenticated student should go next. */
export async function routeAfterAuth(session: StudentSession): Promise<AuthRoute> {
  // Isian yang dulu tertahan di perangkat ikut tersimpan di akun.
  if (session.kind === 'google') {
    await unggahPerangkatKeAkun(session.userId);
    // Pendamping masuk ke ruangnya sendiri; perjalanan untuk dirinya tetap terbuka dari sana.
    const { data } = await supabase.auth.getUser();
    const peran = data.user?.app_metadata?.peran;
    if (peran === 'guru_bk') return '/guru-bk';
    if (peran === 'orang_tua') return '/orang-tua';
  }
  // Always try to ensure session has classId populated from DB.
  if (!session.classId) {
    const enr = await findEnrolledClass(session);
    if (enr) {
      patchStudentSession({ classId: enr.classId, className: enr.className });
      session = { ...session, classId: enr.classId, className: enr.className };
    }
  }

  // If still no class but a pending ?kode= was captured earlier, try to enroll now.
  if (!session.classId) {
    const enr = await tryEnrollFromPendingCode(session);
    if (enr) {
      patchStudentSession({ classId: enr.classId, className: enr.className });
      session = { ...session, classId: enr.classId, className: enr.className };
    }
  }

  // Mode perangkat: hasil dan progres dibaca dari perangkat.
  if (!(await keServer(session))) {
    if (bacaPerangkat('hasil', pemilikPerangkat(session))) return '/results';
    if (!(await asesmenTerbukaAsync(cekAdmin))) return SPINE_B_AWAL;
    const pr = await fetchProgress(session);
    if (pr) {
      if (!profileHasAllRequired((pr.student_profile ?? null) as Record<string, unknown> | null)) return '/profile';
      if (!pr.consent_given) return '/consent';
      return '/assessment';
    }
    return SPINE_B_AWAL;
  }

  // 1) Finished assessment?
  try {
    let q = supabase
      .from('assessment_results')
      .select('id')
      .not('completed_at', 'is', null)
      .limit(1);
    q = session.kind === 'google'
      ? q.eq('user_id', session.userId)
      : q.eq('guest_identifier', session.guestIdentifier);
    const { data: done } = await q.maybeSingle();
    if (done) return '/results';
  } catch (e) {
    console.warn('[routeAfterAuth] results check failed', e);
  }

  // 2) Look up in-progress row.
  let progress: ProgressLite | null = null;
  try {
    let q = supabase
      .from('assessment_progress')
      .select('consent_given, student_profile, class_id')
      .is('completed_at', null)
      .limit(1);
    q = session.kind === 'google'
      ? q.eq('user_id', session.userId)
      : q.eq('guest_identifier', session.guestIdentifier);
    const { data } = await q.maybeSingle();
    progress = data as unknown as ProgressLite | null;
  } catch (e) {
    console.warn('[routeAfterAuth] progress check failed', e);
  }

  // A2: asesmen tertutup, semua yang bukan hasil lama diarahkan ke awal Spine B.
  if (!(await asesmenTerbukaAsync(cekAdmin))) return SPINE_B_AWAL;

  // 3) If a progress row exists, route by what's missing.
  if (progress) {
    if (!profileHasAllRequired(progress.student_profile ?? null)) return '/profile';
    if (!progress.consent_given) return '/consent';
    return '/assessment';
  }

  // 4) Yang belum memulai asesmen mendarat di awal alur utama: masalah di sekitar dan bekalnya dulu
  //    (KEPUTUSAN Raihan 3 Jul, anti-foreclosure; 25 Des 18.14, satu alur utuh). Asesmen tidak pernah menjadi pintu pertama.
  return SPINE_B_AWAL;
}

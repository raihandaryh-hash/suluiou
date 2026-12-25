import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { z } from 'zod';
import { lovable } from '@/integrations/lovable/index';
import { supabase } from '@/integrations/supabase/client';
import { cariKelasDariKode } from '@/lib/cariKelas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, ArrowRight, Loader2, LogOut } from 'lucide-react';
import Logo from '@/components/Logo';
import {
  setStudentSession,
  makeGuestIdentifier,
  clearStudentSession,
  getStudentSession,
  type StudentSession,
} from '@/lib/classSession';
import { ambilKodePribadi, getPendingClassCode } from '@/lib/pendingClassCode';
import { jenisKode, masukDenganKode, rapikanKode, sesiDariAkun } from '@/lib/masukKode';
import { SATU_PINTU } from '@/data/satuPintuContent';
import { clearPendingClaim, getPendingClaim, tandaiAdopsiJalanBakti } from '@/lib/claimGuestResult';
import { sudahPilihPeran } from '@/lib/peran';
import { pindahPemilikPerangkat, unggahPerangkatKeAkun } from '@/lib/perangkat';
import { routeAfterAuth } from '@/lib/authRouter';
import { useToast } from '@/hooks/use-toast';
import AdminQuickAccess from '@/components/AdminQuickAccess';
import ProvinceOnboarding from '@/components/onboarding/ProvinceOnboarding';
import RoleOnboarding, { type UserTrack } from '@/components/onboarding/RoleOnboarding';
import { consumeReturnTo } from '@/components/RequireAuth';

function peekReturnTo(): string | null {
  try {
    return sessionStorage.getItem('sulu.returnTo');
  } catch {
    return null;
  }
}

const ASSESSMENT_PREFIXES = ['/assessment', '/profile', '/consent', '/results'];

function isAssessmentFunnel(returnTo: string | null): boolean {
  if (!returnTo) return false;
  return ASSESSMENT_PREFIXES.some((p) => returnTo.startsWith(p));
}

// Pilihan tanpa akun dan tanpa kode hanya untuk yang datang dari jalur asesmen.
const bolehTanpaAkun = (): boolean => isAssessmentFunnel(peekReturnTo());

async function nextAfter(session: StudentSession): Promise<string> {
  const rt = consumeReturnTo();
  if (rt && rt.startsWith('/') && !rt.startsWith('/login')) return rt;
  return routeAfterAuth(session);
}

type PendingProvince = {
  session: StudentSession;
  forcedNext: string | null;
};

type PendingRole = {
  session: StudentSession;
  forcedNext: string | null;
};

const hasProvince = (meta: Record<string, unknown> | undefined): boolean => {
  const p = meta?.province;
  return typeof p === 'string' && p.length > 0;
};

// Fork Dua-Pintu (ACC 6 Jul 2026). Gate peran HANYA untuk jalur Google —
// guest selalu default 'siswa' tanpa gate ini (lihat handleGuest), karena
// showGuestOption() hanya aktif untuk konteks kelas SMA/masyarakat umum;
// mahasiswa IOU tidak pernah masuk lewat jalur guest.
// Tonggak 2a: peran dan umur dari app_metadata (ditulis server). Gate berlaku untuk semua akun Google.
const hasRole = (appMeta: Record<string, unknown> | undefined): boolean => sudahPilihPeran(appMeta);

const guestSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: 'Nama minimal 2 karakter.' })
    .max(80, { message: 'Nama terlalu panjang.' }),
  joinCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^([A-Z0-9]{4}|[A-Z0-9]{6})$/, { message: 'Kode kelas 4 atau 6 karakter.' })
    .optional()
    .or(z.literal('')),
});

const LogoGoogle = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden>
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [error, setError] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);
  const [kodeLoading, setKodeLoading] = useState(false);
  const [antre, setAntre] = useState(false);
  const [tanpaAkun, setTanpaAkun] = useState(false);
  const [continueLoading, setContinueLoading] = useState(false);

  const [name, setName] = useState('');
  const [kode, setKode] = useState(() => ambilKodePribadi() ?? getPendingClassCode() ?? '');

  const [existing, setExisting] = useState<StudentSession | null>(null);
  const [checking, setChecking] = useState(true);
  const [pendingProvince, setPendingProvince] = useState<PendingProvince | null>(null);
  const [pendingRole, setPendingRole] = useState<PendingRole | null>(null);

  // Detect existing session (Google or guest) without redirecting.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        // 0) Pending claim from guest "Save to Google" — must run BEFORE we read
        //    any local guest session, because the OAuth roundtrip should not
        //    re-resurrect the guest session.
        const claim = getPendingClaim();

        // 1) Google user via Supabase first if we have a pending claim or no
        //    local guest session.
        const { data: authData } = await supabase.auth.getUser();
        const u = authData.user;

        if (claim && u) {
          // Tonggak 2a: tamu tanpa izin tidak punya hasil di server, jadi tidak ada yang dipindah (applyClaim dihapus).
          // Hasil tamu tetap di perangkat; siswa berizin mengaktifkan kode peserta di profil.
          try {
            pindahPemilikPerangkat(claim.guestIdentifier, u.id);
            if (claim.asal === 'jalan-bakti') tandaiAdopsiJalanBakti(u.id);
          } finally {
            clearPendingClaim();
            // Drop the old guest session — we're now Google-authenticated.
            clearStudentSession();
          }

          const session = sesiDariAkun(u, claim);
          setStudentSession(session);
          if (!active) return;
          if (!hasProvince(u.user_metadata as Record<string, unknown> | undefined)) {
            setPendingProvince({ session, forcedNext: claim.asal === 'jalan-bakti' ? null : '/results' });
            return;
          }
          if (!hasRole(u.app_metadata as Record<string, unknown> | undefined)) {
            setPendingRole({ session, forcedNext: claim.asal === 'jalan-bakti' ? null : '/results' });
            return;
          }
          navigate(await nextAfter(session), { replace: true });
          return;
        }

        // 2) Otherwise: a stored local guest session takes priority.
        const cur = getStudentSession();
        if (cur) {
          if (active) setExisting(cur);
          return;
        }

        // 3) Plain Google login (no claim, no guest) — set session, route normally.
        if (!active) return;
        if (u) {
          const session = sesiDariAkun(u);
          setStudentSession(session);
          if (!hasProvince(u.user_metadata as Record<string, unknown> | undefined)) {
            setPendingProvince({ session, forcedNext: null });
            return;
          }
          if (!hasRole(u.app_metadata as Record<string, unknown> | undefined)) {
            setPendingRole({ session, forcedNext: null });
            return;
          }
          setExisting(session);
        }
      } finally {
        if (active) setChecking(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleContinue = async () => {
    if (!existing) return;
    setContinueLoading(true);
    if (existing.kind === 'google') {
      const { data } = await supabase.auth.getUser();
      const meta = data.user?.user_metadata as Record<string, unknown> | undefined;
      if (!hasProvince(meta)) {
        setPendingProvince({ session: existing, forcedNext: null });
        setContinueLoading(false);
        return;
      }
      if (!hasRole(data.user?.app_metadata as Record<string, unknown> | undefined)) {
        setPendingRole({ session: existing, forcedNext: null });
        setContinueLoading(false);
        return;
      }
    }
    const next = await nextAfter(existing);
    navigate(next, { replace: true });
  };

  const handleProvinceDone = async () => {
    if (!pendingProvince) return;
    const { session, forcedNext } = pendingProvince;
    setPendingProvince(null);
    // Province done — chain to role gate before navigating (Google-only,
    // Fork Dua-Pintu ACC 6 Jul). Re-fetch metadata since province write
    // just landed.
    const { data } = await supabase.auth.getUser();
    const meta = data.user?.user_metadata as Record<string, unknown> | undefined;
    if (!hasRole(data.user?.app_metadata as Record<string, unknown> | undefined)) {
      setPendingRole({ session, forcedNext });
      return;
    }
    const rt = consumeReturnTo();
    const next = (rt && rt.startsWith('/') && !rt.startsWith('/login'))
      ? rt
      : (forcedNext ?? (await routeAfterAuth(session)));
    navigate(next, { replace: true });
  };

  const handleRoleDone = async () => {
    if (!pendingRole) return;
    const { session, forcedNext } = pendingRole;
    const rt = consumeReturnTo();
    const next = (rt && rt.startsWith('/') && !rt.startsWith('/login'))
      ? rt
      : (forcedNext ?? (await routeAfterAuth(session)));
    navigate(next, { replace: true });
  };

  const handleSwitchAccount = async () => {
    clearStudentSession();
    try {
      await supabase.auth.signOut();
    } catch {
      /* ignore */
    }
    setExisting(null);
  };

  // Satu pintu: kode pribadi langsung membuka akun siswa. Peran dan umur sudah ditetapkan server, jadi yang masih
  // ditanya hanya provinsi, sekali, supaya masalah dan data yang muncul memang dari daerahnya.
  const handleKodePribadi = async () => {
    setKodeLoading(true);
    const { user, galat } = await masukDenganKode(kode, () => setAntre(true));
    setAntre(false);
    if (!user) {
      setKodeLoading(false);
      setError(SATU_PINTU.galat[galat ?? 'lainnya'] ?? SATU_PINTU.galat.lainnya);
      return;
    }
    // Isian tamu di perangkat ini ikut pindah hanya bila ia sendiri yang meminta menyimpannya.
    const claim = getPendingClaim();
    if (claim) {
      pindahPemilikPerangkat(claim.guestIdentifier, user.id);
      if (claim.asal === 'jalan-bakti') tandaiAdopsiJalanBakti(user.id);
      clearPendingClaim();
      await unggahPerangkatKeAkun(user.id);
    }
    clearStudentSession();
    const session = sesiDariAkun(user);
    setStudentSession(session);
    if (!hasProvince(user.user_metadata as Record<string, unknown> | undefined)) {
      setKodeLoading(false);
      setPendingProvince({ session, forcedNext: null });
      return;
    }
    navigate(await nextAfter(session), { replace: true });
  };

  const kirimKode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (jenisKode(kode) === 'pribadi') return handleKodePribadi();
    if (jenisKode(kode) === 'kelas') return handleGuest(kode);
    setError(SATU_PINTU.galat.kode_tidak_sah);
  };

  const handleGoogle = async () => {
    setError('');
    setGoogleLoading(true);
    const result = await lovable.auth.signInWithOAuth('google', {
      redirect_uri: window.location.origin + '/login',
    });
    if (result.error) {
      setError(result.error.message || 'Gagal masuk dengan Google.');
      setGoogleLoading(false);
    }
    // if redirected, browser navigates away
  };

  // Guest session diasumsikan SELALU siswa — tidak ada gate peran di jalur
  // ini (Fork Dua-Pintu, ACC 6 Jul 2026). Alasan: mahasiswa IOU terdaftar
  // resmi via akun Google/institusional, bukan guest anonim; showGuestOption()
  // sendiri hanya aktif untuk konteks kelas SMA/masyarakat umum tanpa kode
  // kelas. Jika asumsi ini salah di lapangan (ada mahasiswa masuk lewat
  // guest), gate peran perlu ditambahkan ke jalur ini juga.
  const handleGuest = async (joinCode: string) => {
    setError('');

    const parsed = guestSchema.safeParse({ name, joinCode });
    if (!parsed.success) {
      setError(parsed.error.errors[0].message);
      return;
    }

    setKodeLoading(true);

    const code = (parsed.data.joinCode || '').toUpperCase();
    let classId: string | null = null;
    let className: string | null = null;

    // Class code is now optional. If provided, enroll into that class; otherwise
    // proceed as a public/Umum guest with no class binding.
    if (code) {
      const { data: cls, error: clsErr } = await cariKelasDariKode(code);

      if (clsErr || !cls) {
        setError('Kode tidak valid. Tanyakan ke gurumu.');
        setKodeLoading(false);
        return;
      }
      if (cls.session_closed) {
        setError('Sesi kelas ini sudah ditutup.');
        setKodeLoading(false);
        return;
      }
      classId = cls.id;
      className = cls.name;
    }

    // Tonggak 2a B.1: pengenal tamu acak per perangkat, tanpa nomor HP.
    const guestIdentifier = makeGuestIdentifier(code || 'UMUM');

    clearStudentSession();

    if (classId) {
      // Tonggak 2a C.8: tamu tidak menulis enrollment; kelas hanya menghitung tanpa identitas.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).rpc('sulu_naikkan_hitung', { p_class: classId, p_jenis: 'mulai' });
    }

    const session: StudentSession = {
      kind: 'guest',
      guestIdentifier,
      name: parsed.data.name,
      classId,
      className,
    };
    setStudentSession(session);

    const next = await nextAfter(session);
    navigate(next, { replace: true });
  };

  const displayLabel =
    existing?.kind === 'google'
      ? existing.displayName || existing.email
      : existing?.kind === 'guest'
      ? existing.name
      : '';

  const kolomNama = (
    <div className="space-y-2">
      <Label htmlFor="g-name">{SATU_PINTU.labelNama}</Label>
      <Input id="g-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={SATU_PINTU.contohNama} maxLength={80} required />
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Link to="/" className="flex items-center justify-center mb-8">
          <Logo size="md" />
        </Link>

        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          {pendingProvince ? (
            <ProvinceOnboarding onDone={handleProvinceDone} />
          ) : pendingRole ? (
            <RoleOnboarding onDone={handleRoleDone} />
          ) : (
            <>
              <h1 className="text-xl font-heading font-bold text-center text-foreground mb-1">
                {SATU_PINTU.judul}
              </h1>
              <p className="text-sm text-center text-muted-foreground mb-6">
                {SATU_PINTU.pengantar}
              </p>

              {checking ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
            </div>
          ) : existing ? (
            <div className="space-y-4">
              <AdminQuickAccess variant="inline" />
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
                <p className="text-xs uppercase tracking-wider text-primary font-semibold mb-1">
                  Sesi tersimpan
                </p>
                <p className="text-sm font-medium text-foreground break-all">{displayLabel}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {existing.kind === 'guest' ? SATU_PINTU.akunTamu : existing.lewatKode ? SATU_PINTU.akunKode : SATU_PINTU.akunGoogle}
                </p>
              </div>
              <Button
                type="button"
                size="lg"
                disabled={continueLoading}
                onClick={handleContinue}
                className="w-full gap-2 bg-accent text-accent-foreground hover:bg-accent/90"
              >
                {continueLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
                Lanjutkan sebagai {displayLabel}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full gap-2"
                onClick={handleSwitchAccount}
                disabled={continueLoading}
              >
                <LogOut className="w-4 h-4" />
                Ganti akun
              </Button>
            </div>
          ) : (
            <>
              {error && (
                <div className="flex items-start gap-2 text-destructive text-sm p-3 rounded-lg bg-destructive/10 mb-4">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={kirimKode} className="space-y-3">
                <Label htmlFor="kode-masuk" className="text-base font-semibold">{SATU_PINTU.labelKode}</Label>
                <Input
                  id="kode-masuk"
                  value={kode}
                  onChange={(e) => { setKode(rapikanKode(e.target.value)); setError(''); }}
                  placeholder={SATU_PINTU.contohKode}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  aria-describedby="kode-petunjuk"
                  className="h-14 text-center font-mono text-xl uppercase tracking-[0.2em]"
                />
                <p id="kode-petunjuk" className="text-sm text-muted-foreground">
                  {jenisKode(kode) === 'kelas' ? SATU_PINTU.kodeKelas : SATU_PINTU.petunjukKode}
                </p>
                {jenisKode(kode) === 'kelas' && kolomNama}
                <Button type="submit" size="lg" disabled={kodeLoading || !kode}
                  className="w-full gap-2 bg-accent text-accent-foreground hover:bg-accent/90">
                  {kodeLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                  {SATU_PINTU.tombolKode}
                </Button>
                {antre && <p role="status" className="text-sm text-muted-foreground">{SATU_PINTU.antre}</p>}
              </form>

              <div className="mt-6 space-y-3 border-t border-border pt-5">
                <p className="text-sm text-center text-muted-foreground">{SATU_PINTU.datangSendiri}</p>
                <Button type="button" size="lg" variant="outline" className="w-full gap-2" disabled={googleLoading} onClick={handleGoogle}>
                  {googleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogoGoogle />}
                  {SATU_PINTU.tombolGoogle}
                </Button>
                {bolehTanpaAkun() && !tanpaAkun && (
                  <Button type="button" variant="ghost" className="w-full" onClick={() => setTanpaAkun(true)}>{SATU_PINTU.tanpaAkun}</Button>
                )}
                {tanpaAkun && jenisKode(kode) !== 'kelas' && (
                  <form onSubmit={(e) => { e.preventDefault(); void handleGuest(''); }} className="space-y-3">
                    {kolomNama}
                    <Button type="submit" variant="outline" className="w-full" disabled={kodeLoading}>{SATU_PINTU.tanpaAkun}</Button>
                  </form>
                )}
              </div>
            </>
          )}
            </>
          )}
        </div>

        <p className="text-xs text-center text-muted-foreground mt-6">
          Sulu by IOU Indonesia · Gratis dan rahasia.
        </p>
      </motion.div>
    </div>
  );
};

export default Login;

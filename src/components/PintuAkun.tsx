// Akun: mengubah peran atau umur sendiri, menyambungkan kode dari guru, dan menghapus isian dari perangkat.
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import LogoutButton from '@/components/LogoutButton';
import RoleOnboarding from '@/components/onboarding/RoleOnboarding';
import { TEKS_PINTU } from '@/data/pintuMasukContent';
import { bacaPeran, type StatusPeran } from '@/lib/peran';
import { bolehSimpan, hapusSemuaDariPerangkat, lupakanCacheIzin, unggahPerangkatKeAkun } from '@/lib/perangkat';

export default function PintuAkun() {
  const t = TEKS_PINTU;
  const { toast } = useToast();
  const [uid, setUid] = useState<string | null>(null);
  const [lewatKode, setLewatKode] = useState(false);
  const [status, setStatus] = useState<StatusPeran | null>(null);
  const [boleh, setBoleh] = useState<boolean | null>(null);
  const [mengubah, setMengubah] = useState(false);
  const [kode, setKode] = useState('');
  const [memuat, setMemuat] = useState(false);

  const segarkan = async () => {
    const { data } = await supabase.auth.getUser();
    setUid(data.user?.id ?? null);
    setLewatKode(data.user?.app_metadata?.masuk_lewat === 'kode');
    setBoleh(await bolehSimpan(true));
    if (data.user) { const r = await bacaPeran(); if (r.data) setStatus(r.data); }
  };
  useEffect(() => { void segarkan(); }, []);

  const aktifkan = async () => {
    setMemuat(true);
    const { data, error } = await supabase.functions.invoke('aktifkan-peserta', { body: { aksi: 'aktifkan', kode } });
    let galat: string | null = null;
    if (error) { galat = 'lainnya'; try { const j = await (error as { context?: Response }).context?.json(); if (j?.galat) galat = String(j.galat); } catch { /* */ } }
    if (galat) {
      setMemuat(false);
      toast({ title: t.galatKode[galat] ?? t.galatKode.lainnya, variant: 'destructive' });
      return;
    }
    await supabase.auth.refreshSession();
    lupakanCacheIzin();
    if (uid) await unggahPerangkatKeAkun(uid);
    setMemuat(false);
    toast({ title: t.aktivasiBerhasil((data as { peserta?: { nama_panggilan?: string } })?.peserta?.nama_panggilan ?? '') });
    await segarkan();
  };

  const hapus = () => {
    if (!window.confirm(t.hapusPerangkatYakin)) return;
    hapusSemuaDariPerangkat();
    toast({ title: t.hapusPerangkatSelesai });
  };

  if (boleh === null) return null;

  if (mengubah) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6">
        <RoleOnboarding awalDewasa={status?.dewasa === true} onDone={async () => { setMengubah(false); toast({ title: t.peranTersimpan }); await segarkan(); }} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {status?.peran && (
        <p className="text-sm text-muted-foreground">{t.ringkasan(t.peran[status.peran].label, status.dewasa)}</p>
      )}
      <div className="flex flex-wrap gap-2">
        {uid && <Button size="sm" variant="outline" onClick={() => setMengubah(true)}>{t.ubahPeran}</Button>}
        <LogoutButton mode="inline" variant="outline" />
      </div>

      {uid && !lewatKode && status?.peran === 'siswa' && (
        <div className="space-y-3">
          <h3 className="text-base font-heading font-semibold">{t.judulAktivasi}</h3>
          <p className="text-sm text-muted-foreground">{t.pengantarAktivasi}</p>
          <div className="space-y-1">
            <Label htmlFor="kode-peserta">{t.labelKode}</Label>
            <Input id="kode-peserta" value={kode} maxLength={9} autoComplete="off"
              onChange={(e) => setKode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8))} />
          </div>
          <Button size="sm" onClick={aktifkan} disabled={memuat || kode.length !== 8}>
            {memuat && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {t.aktifkan}
          </Button>
        </div>
      )}

      {!boleh && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{t.modePerangkat}</p>
          <Button size="sm" variant="outline" onClick={hapus}>{t.hapusPerangkat}</Button>
        </div>
      )}
    </div>
  );
}

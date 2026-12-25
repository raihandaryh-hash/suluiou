import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Globe } from 'lucide-react';
import { distressContent as D, type BarisRujukan } from '@/data/distressContent';
import type { TingkatDistress } from '@/lib/distress';
import { useSiswa, useUserTrack, type UserTrack } from '@/hooks/useUserTrack';
import { Button } from '@/components/ui/button';

/**
 * Urutan bantuan.
 * - Siswa: Guru BK atau wali kelas ikut di daftar. Mahasiswa IOU: HSA, selama kontaknya sudah ada (isi tidak kosong).
 * - Semua: orang yang dipercaya, Healing119, SAPA 129.
 * - Dalam bahaya: dua layanan telepon paling atas.
 */
export function urutanRujukan(tingkat: TingkatDistress, track: UserTrack, siswa = true): BarisRujukan[] {
  const b = D.baris;
  const orang: BarisRujukan[] = [...(track === 'mahasiswa_iou' ? [b.hsa] : siswa ? [b.bk] : []), b.orangTua];
  const layanan: BarisRujukan[] = [b.healing119, b.sapa129];
  return (tingkat === 'bahaya_langsung' ? [...layanan, ...orang] : [...orang, ...layanan]).filter((x) => x.isi.trim() !== '');
}

export function DaftarRujukan({ urut }: { urut: BarisRujukan[] }) {
  return (
    <ol className="space-y-3">
      {urut.map((r) => (
        <li key={r.id} className="rounded-lg border border-border bg-background p-3">
          <p className="font-semibold text-sm">{r.judul}</p>
          <p className="text-sm text-muted-foreground mt-1">{r.isi}</p>
          {r.telepon && (
            <a href={`tel:${r.panggil ?? r.telepon}`} className="mt-2 flex items-center gap-2 text-sm font-medium underline">
              <Phone className="h-4 w-4" aria-hidden /> {D.labelTelepon}: {r.telepon}
            </a>
          )}
          {r.situs && (
            <a
              href={`https://${r.situs}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 flex items-center gap-2 text-sm underline"
            >
              <Globe className="h-4 w-4" aria-hidden /> {D.labelSitus}: {r.situs}
            </a>
          )}
        </li>
      ))}
    </ol>
  );
}

/** Kartu bantuan: didahulukan bila penulis dalam bahaya, di samping jawaban bila penulis sedang berat. */
export default function RujukanDistress({
  tingkat,
  onTutup,
}: {
  tingkat: TingkatDistress;
  onTutup?: () => void;
}) {
  const track = useUserTrack();
  const urut = urutanRujukan(tingkat, track, useSiswa());
  // Dalam bahaya: kartu langsung terbaca dari atas. Di samping jawaban: kartu tidak merebut layar.
  const kartu = useRef<HTMLDivElement>(null);
  useEffect(() => { if (tingkat === 'bahaya_langsung') kartu.current?.scrollIntoView?.({ block: 'start' }); }, [tingkat]);
  return (
    <div ref={kartu} role={tingkat === 'bahaya_langsung' ? 'alert' : 'status'} className="scroll-mt-32 rounded-xl border border-border bg-muted/40 p-4 space-y-3 text-left">
      <h3 className="font-semibold">{D.judul[tingkat]}</h3>
      <p className="text-sm">{D.pembuka[tingkat]}</p>
      <DaftarRujukan urut={urut} />
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Link to="/bila-tidak-baik-baik-saja" className="text-sm underline">
          {D.tautanPenjelasan}
        </Link>
        {onTutup && (
          <Button variant="outline" size="sm" onClick={onTutup}>
            {D.tombolTutup}
          </Button>
        )}
      </div>
    </div>
  );
}

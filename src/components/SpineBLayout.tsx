import { Outlet, Link, useLocation } from 'react-router-dom';
import JourneyBar from '@/components/JourneyBar';
import RequireAuth from '@/components/RequireAuth';
import { ScratchpadPanel, ScratchpadFab } from '@/components/Scratchpad';
import { cn } from '@/lib/utils';
import PintuAkun from '@/components/PintuAkun';
import { Lipat } from '@/components/alur/bagian';
import { TEKS_PINTU } from '@/data/pintuMasukContent';

type Phase = { num: number; label: string; href: string };

// Same order/data as JourneyBar
const phases: Phase[] = [
  { num: 1, label: 'Kenali Dunia', href: '/insight' },
  { num: 2, label: 'Kenali Dirimu', href: '/kenali-dirimu' },
  { num: 3, label: 'Kenali Jalan Baktimu', href: '/jalan-bakti' },
  { num: 4, label: 'Sintesis', href: '/sintesis' },
  { num: 5, label: 'Rencana Baktimu', href: '/rencana-aksi' },
];

function JourneyMap() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Peta Perjalanan" className="text-sm">
      <p className="mb-4 font-[Outfit] text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
        Peta Perjalanan
      </p>
      <ol className="space-y-1">
        {phases.map((p) => {
          const active = pathname === p.href;
          return (
            <li key={p.href}>
              <Link
                to={p.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group flex items-start gap-3 rounded-md py-2 pl-3 pr-2 transition-colors',
                  active
                    ? 'border-l-2 border-[hsl(var(--torch-gold))] bg-[hsl(var(--torch-gold))]/5 text-[hsl(var(--ink-deep))]'
                    : 'border-l-2 border-transparent text-muted-foreground hover:border-border hover:text-foreground',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] tabular-nums',
                    active
                      ? 'border-[hsl(var(--torch-gold))] bg-[hsl(var(--torch-gold))]/15 text-[hsl(var(--ink-deep))]'
                      : 'border-border bg-background',
                  )}
                >
                  {p.num}
                </span>
                <span
                  className={cn(
                    'font-[Outfit] leading-tight',
                    active ? 'font-semibold' : 'font-normal',
                  )}
                >
                  {p.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function SpineBLayout() {
  return (
    <RequireAuth>
      {/* Satu Outlet untuk semua lebar layar: halaman yang menyimpan sendiri tidak boleh terpasang dua kali.
          Mobile/tablet: JourneyBar atas + Coretan (tombol mengambang). Desktop: tiga zona baca. */}
      <div className="lg:mx-auto lg:grid lg:w-full lg:max-w-[1280px] lg:grid-cols-[220px_minmax(0,1fr)_220px] lg:gap-10 lg:px-8 lg:py-10">
        <div className="contents lg:hidden">
          <JourneyBar />
        </div>
        <aside className="sticky top-10 hidden self-start lg:block">
          <JourneyMap />
        </aside>

        {/* Ruang bawah di HP agar tombol mengambang (Coretan, Tanya Sulu) tidak menutupi teks terakhir. */}
        <div className="min-w-0 pb-28 lg:pb-0">
          <div className="lg:mx-auto lg:max-w-[68ch]">
            <Outlet />
            <div className="mx-auto mt-6 max-w-2xl px-6">
              <Lipat judul={TEKS_PINTU.judulAkun} nama="akun"><PintuAkun /></Lipat>
            </div>
          </div>
        </div>

        <aside
          className="sticky top-10 hidden max-h-[calc(100vh-5rem)] self-start lg:block"
          aria-label="Coretan"
        >
          <ScratchpadPanel />
        </aside>
        <div className="contents lg:hidden">
          <ScratchpadFab />
        </div>
      </div>
    </RequireAuth>
  );
}

import { TEKS_TUMBUH } from "@/data/tumbuhContent";
import { LangkahKu } from "@/components/pendamping/LangkahKu";
import { TEKS_LANGKAHKU as TL } from "@/data/langkahkuContent";
import { bacaHal } from "@/lib/hal";
import { bacaKakak } from "@/lib/kakak";
import { bacaLangkah, pernahDiSini, type Bacaan } from "@/lib/langkahku";
import { bacaBuku } from "@/lib/lingkar";
import { hariIni } from "@/lib/penanggalan";
import { muatPerjalanan } from "@/lib/proposalDiri";
import { TEKS_KISAH } from "@/data/kisahContent";
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TEKS_TEDUH } from "@/data/teduhContent";
import { ArrowRight, BookOpen } from 'lucide-react';
import { Nusantara } from '@/components/pendamping/Nusantara';
import { TEKS_BERANDA as B } from '@/data/cahayaContent';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { mukadimahContent as M } from '@/data/mukadimahContent';
import { useAuth } from '@/hooks/useAuth';
import { bacaTempat } from '@/lib/seratus';
import { KAMPUNG } from '@/data/kampungContent';

const Hero = () => {
  const [open, setOpen] = useState(false);
  const { user, loading } = useAuth();
  const [tempat] = useState(bacaTempat);
  // Orang yang kembali disambut dengan satu langkah, dibaca dari catatannya sendiri. Orang baru melihat pembuka biasa.
  const [x, setX] = useState<Bacaan | null>(null), [baca, setBaca] = useState(pernahDiSini), uid = user?.id ?? null;
  useEffect(() => {
    if (loading) return; let hidup = true;
    if (!uid && !pernahDiSini()) { setX(null); setBaca(false); return; }
    void muatPerjalanan(uid).then((m) => { if (hidup) setX(bacaLangkah({ m, kini: hariIni(), hal: bacaHal(), desa: Boolean(bacaTempat()), guru: bacaBuku(), kakak: bacaKakak() })); }).catch(() => undefined).finally(() => { if (hidup) setBaca(false); });
    return () => { hidup = false; };
  }, [uid, loading]);
  const tautan = 'inline-flex min-h-11 items-center text-base text-white/85 underline underline-offset-4 hover:text-white';

  return (
    <div className="bg-[#0b1a2c] text-white">
      {/* Layar pertama: Indonesia dari langit malam. Kalimat pembukanya tetap kalimat Mukadimah. */}
      <section className="relative flex min-h-[94svh] flex-col overflow-hidden">
        <header className="relative z-10 mx-auto flex w-full max-w-[1100px] items-center justify-between px-6 pt-5">
          <Link to="/" className="font-tegas text-2xl font-extrabold">Sulu<span className="ml-2 align-middle font-body text-sm font-normal text-white/75">IOU Indonesia</span></Link>
          {/* Temuan 24 Nov: pintu masuk tidak terlihat di beranda ("Saya juga gak tahu login itu di page mana"). */}
          <Link to={user ? '/kisah' : '/login'} className={tautan}>{user ? TEKS_KISAH.berandaAjak : 'Masuk'}</Link>
        </header>
        <Nusantara layang label={B.labelPeta} className="relative min-h-[34svh] flex-1" />
        <div className="relative z-10 mx-auto w-full max-w-[1100px] px-6 pb-10">
          <div className={baca ? 'invisible' : 'duration-300 animate-in fade-in motion-reduce:animate-none'}>
          <h1 className={`max-w-[17ch] font-tegas font-extrabold leading-[1.02] tracking-[-0.015em] [font-stretch:80%] [text-wrap:balance] ${x ? 'text-[2.2rem] md:text-6xl' : 'text-[2.6rem] md:text-7xl'}`}>{x ? (x.anda ? TL.haloAnda : x.lama ? TL.lama : TL.halo) : M.hook}</h1>
          {x ? <div className="mt-6"><LangkahKu x={x} /></div> : <><p className="mt-4 max-w-[46ch] text-lg leading-relaxed text-white/85">{B.langit} {B.rumah}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link to={M.ctaTo} className="flex min-h-[58px] items-center justify-between gap-8 rounded-[3px] bg-[hsl(var(--torch-gold))] px-6 text-lg font-semibold text-[hsl(var(--ink-deep))] hover:bg-[#f3c65e]">{M.ctaLabel}<ArrowRight aria-hidden /></Link>
            <Link to="/seratus" className="flex min-h-[58px] items-center justify-between gap-8 rounded-[3px] border border-white/50 px-6 text-lg font-semibold hover:bg-white/10">{tempat ? KAMPUNG.pulang(tempat.desa?.[0]) : B.cari}<ArrowRight aria-hidden /></Link>
          </div></>}
          <p className="mt-3 flex flex-wrap gap-x-6">{x && <><Link to="/seratus" className={tautan}>{tempat ? KAMPUNG.pulang(tempat.desa?.[0]) : B.cari}</Link><Link to={M.ctaTo} className={tautan}>{TL.awal}</Link></>}<Link to="/cahaya" className={tautan}>{B.peta}</Link><Link to="/teduh" className={tautan}>{TEKS_TEDUH.ajak}</Link>{!user && <Link to="/kisah" className={tautan}>{TEKS_KISAH.berandaAjak}</Link>}</p>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[680px] px-6 pb-20 pt-10">
        <h2 className="font-tegas text-3xl font-bold [font-stretch:86%]">{B.bawah}</h2>
        <p className="mt-6 text-xl leading-relaxed text-white">{M.sub}</p>
        <div className="mt-6 space-y-5 text-lg leading-[1.75] text-white/85">{M.paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
        <div className="mt-6">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 min-h-11 text-base text-white/85 underline underline-offset-4 hover:opacity-80 transition-opacity"
                >
                  <BookOpen className="w-4 h-4" />
                  {M.depthLabel}
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="font-heading text-xl">
                    {M.depthLabel}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-5 pt-2">
                  {M.dalil.map((d, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-border bg-secondary/40 px-5 py-4 space-y-2 text-left"
                    >
                      {d.arab && (
                        <p
                          dir="rtl"
                          lang="ar"
                          className="text-xl leading-loose text-foreground text-right"
                        >
                          {d.arab}
                        </p>
                      )}
                      <p className="text-sm italic text-foreground/90 leading-relaxed">
                        {d.terjemah}
                      </p>
                      <p className="text-xs text-muted-foreground">{d.ref}</p>
                    </div>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
        </div>
        <p className="mt-6 border-t border-white/20 pt-6 text-base text-white/85">Mendampingi siswa? <Link to="/guru-bk" className="underline underline-offset-4">Guru BK</Link>, <Link to="/kakak" className="underline underline-offset-4">pendamping satu kelas</Link>, <Link to="/tumbuh" className="underline underline-offset-4">{TEKS_TUMBUH.beranda}</Link>, atau <Link to="/orang-tua" className="underline underline-offset-4">orang tua</Link>. Mau lihat data dan penelitiannya? <Link to="/baca" className="underline underline-offset-4">Rumah baca</Link>.</p>
      </section>
    </div>
  );
};

export default Hero;

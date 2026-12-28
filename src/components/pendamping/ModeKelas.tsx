// Layar kelas: satu bagian per layar, huruf besar untuk proyektor, dengan sisa waktu bagian itu.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TEKS_GURU } from "@/data/pendampingContent";
import { alamatSitus } from "@/lib/alamat";
import { alurKelas, type Layanan } from "@/lib/bahanBK";

const T = TEKS_GURU.layar;
export default function ModeKelas({ L, menit, onTutup, onSelesai }: { L: Layanan; menit: number; onTutup: () => void; onSelesai: () => void }) {
  const A = useMemo(() => alurKelas(L, menit), [L, menit]);
  const [i, setI] = useState(0);
  const [kini, setKini] = useState(() => Date.now());
  const mulai = useRef(Date.now());
  const kotak = useRef<HTMLDivElement>(null);
  const pindah = useCallback((n: number) => setI((x) => { const y = Math.max(0, Math.min(A.length - 1, x + n)); if (y !== x) { mulai.current = Date.now(); setKini(Date.now()); } return y; }), [A.length]);
  useEffect(() => { const t = window.setInterval(() => setKini(Date.now()), 5000); return () => window.clearInterval(t); }, []);
  useEffect(() => {
    kotak.current?.focus();
    const lama = document.body.style.overflow; document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight" || e.key === "PageDown") pindah(1); else if (e.key === "ArrowLeft" || e.key === "PageUp") pindah(-1); else if (e.key === "Escape") onTutup(); };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = lama; };
  }, [pindah, onTutup]);
  const b = A[i], sisa = Math.ceil(b.menit - (kini - mulai.current) / 60000), akhir = i === A.length - 1;
  const judul = b.jenis === "awal" ? L.t : b.jenis === "inti" ? T.inti : b.jenis === "tanya" ? T.tanya : T.akhir;
  return (
    <div ref={kotak} tabIndex={-1} role="dialog" aria-modal="true" aria-label={L.t} className="fixed inset-0 z-[60] flex flex-col bg-[hsl(var(--brand-navy))] text-white outline-none print:hidden">
      <div className="flex items-center justify-between gap-4 px-5 py-4 text-base md:px-10">
        <span aria-live="off">{sisa > 0 ? `${sisa} ${T.sisa}` : T.lewat}</span>
        <button type="button" onClick={onTutup} className="inline-flex min-h-11 items-center gap-2 rounded-md px-3 hover:bg-white/10"><X className="h-5 w-5" aria-hidden />{T.tutup}</button>
      </div>
      <div className="flex flex-1 items-center overflow-y-auto px-6 md:px-16">
        <div className="mx-auto w-full max-w-[1100px] py-6" aria-live="polite">
          <h2 className={b.jenis === "awal" ? "font-heading text-4xl font-semibold leading-tight md:text-6xl" : "text-xl text-[hsl(var(--torch-gold))] md:text-2xl"}>{judul}</h2>
          <p className={b.jenis === "awal" ? "mt-6 text-xl leading-relaxed text-white/85 md:text-3xl" : "mt-4 font-heading text-3xl font-semibold leading-snug md:text-5xl md:leading-tight"}>{b.jenis === "akhir" ? T.akhirIsi : b.isi}</p>
          {b.jenis === "awal" && <p className="mt-6 text-lg text-white/75 md:text-2xl">{T.awalIsi}</p>}
          {b.jenis === "akhir" && <p className="mt-6 text-lg text-white/75 md:text-2xl">{T.akhirBicara}</p>}
          {b.jenis === "akhir" && <p className="mt-8 text-xl md:text-3xl">{T.hp} <b className="text-[hsl(var(--torch-gold))]">{alamatSitus(L.buka).replace(/^https?:\/\//, "")}</b></p>}
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 px-5 py-5 md:px-10">
        <Button variant="secondary" size="lg" disabled={i === 0} onClick={() => pindah(-1)}><ChevronLeft className="mr-1 h-5 w-5" aria-hidden />{T.mundur}</Button>
        <span className="tabular-nums text-white/75">{i + 1} / {A.length}</span>
        <Button variant="secondary" size="lg" onClick={() => (akhir ? onSelesai() : pindah(1))}>{akhir ? TEKS_GURU.sesudah : T.maju}{!akhir && <ChevronRight className="ml-1 h-5 w-5" aria-hidden />}</Button>
      </div>
    </div>
  );
}

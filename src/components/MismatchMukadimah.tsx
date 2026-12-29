import { ChevronDown } from 'lucide-react';
import Cite from '@/components/Cite';
import { mismatchMukadimah as M } from '@/data/mismatchContent';

/** Dari lima tebakan ke Pak Evan: kebutuhannya di mana-mana, antreannya di satu pintu. Rinciannya dibuka satu per satu. */
export default function MismatchMukadimah() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-10 text-[#22304a]">
      <h2 className="font-heading text-3xl leading-tight">{M.turnKicker}</h2>
      <p className="mt-3 max-w-[62ch] text-xl leading-snug">{M.turnLead}</p>
      <h3 className="mt-8 text-lg font-semibold">{M.realitaKicker}</h3>
      <div className="mt-2 max-w-[46rem]">
        {M.realita.map((r) => (
          <details key={r.judul} className="group border-t-2 border-[#22304a]/20 last:border-b-2">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-xl font-semibold leading-snug [&::-webkit-details-marker]:hidden">{r.judul}<ChevronDown aria-hidden className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" /></summary>
            <p className="pb-5 text-lg leading-relaxed">{r.body}{r.cite && <Cite id={r.cite} />}</p>
          </details>
        ))}
      </div>
      <p className="mt-8 max-w-[62ch] text-xl leading-snug"><b>{M.bahayaKicker}.</b> {M.bahayaLead}</p>
      <p className="mt-4 max-w-[62ch] text-xl font-semibold leading-snug">{M.bridgeLead}</p>
    </section>
  );
}

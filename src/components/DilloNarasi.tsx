import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import Cite from '@/components/Cite';
import {
  dilloIntro,
  aiSudahDiSini,
  yangKenaBukanYangKamuKira,
  pergeseranFungsi,
  jembatanKePeta,
} from '@/data/skillMapNarasiContent';

/**
 * Narasi jembatan Babak 2 (Pak Evan) → Peta Skill, mengikuti sequencing IOU Fair
 * (Evan = lanskap, Dillo = bekal/human skills). Dirender DI ATAS diagram skill-map
 * di Babak 3 Insight, memberi diagram itu konteks & alasan.
 *
 * Semua angka terverifikasi ke sumber primer (AEI + Stanford); lihat
 * skillMapNarasiContent.ts untuk catatan provenance.
 */
export default function DilloNarasi() {
  return (
    <div className="max-w-2xl space-y-8">
      {/* 3.0 — Perkenalan Pak Dillo sebagai penerus Pak Evan */}
      <section>
        <p className="text-xs font-semibold tracking-[0.2em] text-accent mb-3 uppercase">{dilloIntro.kicker}</p>
        <h3 className="font-heading font-semibold text-2xl md:text-3xl text-foreground tracking-tight leading-tight mb-4">
          {dilloIntro.headline}
        </h3>
        <p className="text-base text-foreground/80 leading-[1.75]">{dilloIntro.body}</p>
      </section>

      {/* 3.1 — AI sudah di sini (data Anthropic, terverifikasi) */}
      <details open={true} className="group rounded-2xl border border-border bg-white px-5 py-3">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-heading text-xl leading-tight text-foreground md:text-2xl [&::-webkit-details-marker]:hidden">
          {aiSudahDiSini.headline}<ChevronDown aria-hidden className="h-6 w-6 shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <div className="pb-3 pt-4">
        <p className="text-base text-foreground/80 leading-[1.75]">
          {aiSudahDiSini.body}
          <Cite id={aiSudahDiSini.cite} />
        </p>
        <p className="text-base text-foreground/80 leading-[1.75] mt-3">
          {aiSudahDiSini.augmentNote}
          <Cite id={aiSudahDiSini.augmentCite} />
        </p>
        </div>
      </details>

      {/* 3.2 — Yang kena bukan yang kamu kira (twist) */}
      <details open={undefined} className="group rounded-2xl border border-border bg-white px-5 py-3">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-heading text-xl leading-tight text-foreground md:text-2xl [&::-webkit-details-marker]:hidden">
          {yangKenaBukanYangKamuKira.headline}<ChevronDown aria-hidden className="h-6 w-6 shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <div className="pb-3 pt-4">
        <p className="text-base text-foreground/80 leading-[1.75]">
          {yangKenaBukanYangKamuKira.body}
          <Cite id={yangKenaBukanYangKamuKira.bodyCite} />
        </p>
        <p className="text-base text-foreground/80 leading-[1.75] mt-3">
          {yangKenaBukanYangKamuKira.stanford}
          <Cite id={yangKenaBukanYangKamuKira.stanfordCite} />
        </p>
        <Link
          to={yangKenaBukanYangKamuKira.link.href}
          className="inline-flex items-center gap-1.5 mt-4 text-sm text-primary underline underline-offset-4 hover:opacity-80"
        >
          {yangKenaBukanYangKamuKira.link.label}
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        </div>
      </details>

      {/* 3.3 — Pergeseran fungsi manusia */}
      <details open={undefined} className="group rounded-2xl border border-border bg-white px-5 py-3">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-heading text-xl leading-tight text-foreground md:text-2xl [&::-webkit-details-marker]:hidden">
          {pergeseranFungsi.headline}<ChevronDown aria-hidden className="h-6 w-6 shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <div className="pb-3 pt-4">
        <p className="text-base text-foreground/80 leading-[1.75] mb-6">{pergeseranFungsi.body}</p>
        <div className="space-y-4">
          {pergeseranFungsi.tersisa.map((t, i) => (
            <div key={i} className="border-l-2 border-accent/60 pl-5">
              <h4 className="font-heading font-medium text-base text-foreground mb-1">{t.label}</h4>
              <p className="text-sm text-foreground/75 leading-relaxed">{t.desc}</p>
            </div>
          ))}
        </div>
        <p className="text-base text-foreground/85 leading-[1.75] mt-6">{pergeseranFungsi.closing}</p>
        </div>
      </details>

      {/* 3.4 — Jembatan ke peta */}
      <section>
        <h3 className="font-heading font-semibold text-xl md:text-2xl text-foreground tracking-tight leading-tight mb-4">
          {jembatanKePeta.headline}
        </h3>
        <p className="text-base text-foreground/80 leading-[1.75]">{jembatanKePeta.body}</p>
      </section>
    </div>
  );
}

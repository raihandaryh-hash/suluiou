// Bahan Jalan Bakti yang sudah ada sebelum satu alur (25 Des 2026), dipindah apa adanya dari halaman lama dan dilipat di
// langkah pertama. Teksnya tetap di src/data/jalanBaktiContent.ts.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TEKS_KISAH as KISAH } from "@/data/kisahContent";
import Cite from "@/components/Cite";
import JalanBaktiOpening from "@/components/JalanBaktiOpening";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { api } from "@/services/api";
import { jalanBaktiContent as C } from "@/data/jalanBaktiContent";
import { keselamatanContent } from "@/data/keselamatanContent";
import { Chip, Lipat, SectionHeader, Touchpoint } from "@/components/alur/bagian";

type ProvinceContext = {
  economic_sectors: string[];
  opportunities_2030: string | null;
  narrative_hooks: string[];
  fardhu_kifayah_gaps: string[];
  iou_program_relevance: string | null;
  key_questions: string[];
  data_verified: boolean;
  data_year: number | null;
};

export function BacaanJalanBakti({ sdgTags, onSdg }: { sdgTags: string[]; onSdg: (id: string) => void }) {
  return (
    <>
          <JalanBaktiOpening />

          <Separator className="my-10" />

          {/* ── MURAJAAH (full-circle): recall perjalanan + namai dilema + hook posisi ── */}
          <section className="space-y-4">
            {C.murajaah.paragraphs.map((p, i) => (
              <p key={`mj-${i}`} className="text-base leading-relaxed text-foreground/90">
                {p}
              </p>
            ))}
          </section>

          <Separator className="my-10" />

          {/* ── Opener lama (narasi bakti) — kini jadi pembuka Gerakan 1: Dengar ── */}
          <section className="space-y-4">
            {C.opener.paragraphs.map((p, i) => (
              <p key={i} className="text-base leading-relaxed text-foreground/90">
                {p}
              </p>
            ))}
          </section>

          <Separator className="my-10" />

          {/* ── TP HUD 61 (jawaban atas "mau melihat lebih jauh?", kesimpulan murajaah) ── */}
          <p className="text-base leading-relaxed text-foreground/90 mb-5">{C.tpHud61.lead}</p>
          <Touchpoint
            ayat={C.tpHud61.ayat}
            rujukan={C.tpHud61.rujukan}
            framing={C.tpHud61.framing}
          />

          <Separator className="my-10" />

          {/* ── SDGs ── */}
          <section className="space-y-5">
            <SectionHeader title={C.ui.sdgSectionTitle} />
            <Touchpoint
              ayat={C.sdg.tpAyat}
              rujukan={C.sdg.tpRujukan}
              framing={C.sdg.tpFraming}
            />

            <div className="space-y-4">
              {C.sdg.sejarah.map((p, i) => (
                <p key={`sj-${i}`} className="text-base leading-relaxed text-foreground/90">{p}</p>
              ))}
            </div>
            <Separator className="my-2 opacity-60" />
            <div className="space-y-4">
              {C.sdg.urgensi.map((p, i) => (
                <p key={`ur-${i}`} className="text-base leading-relaxed text-foreground/90">{p}</p>
              ))}
            </div>
            <Separator className="my-2 opacity-60" />
            <div className="space-y-4">
              {C.sdg.agensi.map((p, i) => (
                <p key={`ag-${i}`} className="text-base leading-relaxed text-foreground/90">{p}</p>
              ))}
            </div>

            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="pasca-2030" className="border border-border rounded-lg px-4">
                <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline">
                  {C.sdg.pascaExpand.title}
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-foreground/85">
                    {C.sdg.pascaExpand.items.map((it, i) => (
                      <li key={i}>{it}</li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm text-foreground/90">{C.sdg.pascaExpand.closer}</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            <p className="text-sm text-muted-foreground pt-4">{C.sdg.lensNote}</p>
            <p className="text-sm text-muted-foreground pt-2">{C.sdg.chipPrompt}</p>
            <div className="flex flex-wrap gap-2">
              {C.sdg.items.map((s) => (
                <Chip key={s.id} active={sdgTags.includes(s.id)} onClick={() => onSdg(s.id)}>
                  {s.label}
                </Chip>
              ))}
            </div>

            <p className="text-base font-medium text-foreground/90 pt-4">{C.sdg.transisiIndonesia}</p>
          </section>
    </>
  );
}

export function GambaranDaerah({ province, judul }: { province: string; judul: string }) {
  const [provinceCtx, setProvinceCtx] = useState<ProvinceContext | null>(null);
  useEffect(() => {
    let aktif = true;
    setProvinceCtx(null);
    api.getProvinceContext(province).then((c) => { if (aktif) setProvinceCtx(c); }).catch(() => { /* blok ini pendukung */ });
    return () => { aktif = false; };
  }, [province]);
  // Tanpa isi yang sudah diperiksa, lipatannya tidak ditampilkan sama sekali.
  if (!provinceCtx?.data_verified) return null;
  return (
    <Lipat judul={judul} nama="daerah">
          {province && provinceCtx && provinceCtx.data_verified &&
            (provinceCtx.narrative_hooks.length > 0 ||
              provinceCtx.economic_sectors.length > 0 ||
              provinceCtx.opportunities_2030) && (
            <>
              <section className="space-y-5 rounded-xl border border-border bg-secondary/30 p-5">
                <SectionHeader title={`Gambaran arah daerahmu — ${province}`} />

                {provinceCtx.narrative_hooks.length > 0 && (
                  <ul className="space-y-2 list-disc pl-5 text-base leading-relaxed text-foreground/90">
                    {provinceCtx.narrative_hooks.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}

                {provinceCtx.economic_sectors.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {provinceCtx.economic_sectors.map((s, i) => (
                      <span
                        key={i}
                        className="rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground/85"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}

                {provinceCtx.opportunities_2030 && (
                  <div className="rounded-lg border border-[hsl(var(--torch-gold))]/40 bg-[hsl(var(--torch-gold))]/5 p-4">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                      Arah yang sedang tumbuh
                    </p>
                    <p className="text-sm leading-relaxed text-foreground/90">
                      {provinceCtx.opportunities_2030}
                    </p>
                  </div>
                )}

                <p className="text-xs text-muted-foreground italic">
                  Ini gambaran umum sebagai titik awal, bukan data resmi atau vonis.
                </p>

                {/* Fardhu kifayah — pilot Jawa Barat, blueprint Raihan 6 Jul */}
                {provinceCtx.fardhu_kifayah_gaps.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-border">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">
                        Yang masih kosong di daerahmu
                      </p>
                      <span className="text-[10px] rounded-full border border-border bg-secondary/50 px-2 py-0.5 text-muted-foreground">
                        {keselamatanContent.gambaranAwal}
                      </span>
                    </div>
                    <ul className="space-y-2 list-disc pl-5 text-sm leading-relaxed text-foreground/85">
                      {provinceCtx.fardhu_kifayah_gaps.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                    {provinceCtx.key_questions.length > 0 && (
                      <div className="rounded-lg border border-[hsl(var(--torch-gold))]/40 bg-[hsl(var(--torch-gold))]/5 p-4 space-y-2">
                        {provinceCtx.key_questions.map((q, i) => (
                          <p key={i} className="text-sm leading-relaxed text-foreground/90 italic">
                            {q}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </section>

              <Separator className="my-10" />
            </>
          )}
    </Lipat>
  );
}

export function ContohTantangan({ medan, subPicks, onMedan, onSub }: {
  medan: string[]; subPicks: string[]; onMedan: (id: string) => void; onSub: (id: string) => void;
}) {
  return (
          <section className="space-y-6">
            <SectionHeader title={C.ui.klasterSectionTitle} subtitle={C.klasterIntro} />
            <div className="space-y-4">
              {C.klaster.map((k) => {
                const selected = medan.includes(k.id);
                return (
                  <div
                    key={k.id}
                    className={cn(
                      "rounded-xl border bg-card p-5 space-y-3 transition-colors",
                      selected
                        ? "border-[hsl(var(--torch-gold))] bg-[hsl(var(--torch-gold))]/5"
                        : "border-border",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => onMedan(k.id)}
                      aria-pressed={selected}
                      className="w-full text-left flex items-start gap-3"
                    >
                      <span
                        className={cn(
                          "mt-1 h-4 w-4 shrink-0 rounded-full border-2 transition-colors",
                          selected
                            ? "border-[hsl(var(--torch-gold))] bg-[hsl(var(--torch-gold))]"
                            : "border-muted-foreground/40",
                        )}
                      />
                      <span className="space-y-1">
                        <span className="block font-heading text-lg font-semibold text-foreground">{k.nama}</span>
                        <span className="block text-sm leading-relaxed text-foreground/85">{k.bridge}</span>
                      </span>
                    </button>

                    {selected && (
                      <div className="flex flex-wrap gap-2 pt-2 pl-7">
                        {k.subTantangan.map((s) => {
                          const active = subPicks.includes(s.id);
                          return (
                            <div key={s.id} className="w-full">
                              <Chip active={active} onClick={() => onSub(s.id)}>
                                {s.label}
                              </Chip>
                              {active && "detail" in s && s.detail && (
                                <p className="mt-2 text-xs leading-relaxed text-muted-foreground border-l-2 border-border pl-3">
                                  {s.detail}
                                  {"detailCite" in s && s.detailCite && <Cite id={s.detailCite} />}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
  );
}

export function LensaKepedulian({ peduli, onPeduli }: { peduli: string[]; onPeduli: (id: string) => void }) {
  return (
    <>
          {(() => {
            const L = C.lensaKepedulian;
            return (
              <section className="space-y-5">
                <SectionHeader title={C.ui.lensaSectionTitle} />
                <p className="text-base leading-relaxed text-foreground/90">{L.pivot}</p>

                <Touchpoint ayat={L.hadith.teks} rujukan={L.hadith.rujukan} framing={L.hadith.framing} />

                <Link to="/seratus" className="inline-block min-h-11 text-base font-medium text-primary underline underline-offset-4">{KISAH.ajak.usik.l}</Link>
                <p className="text-base font-medium text-foreground/90 pt-2">{L.elicitation}</p>

                {/* Tier 1: Ashnaf */}
                <p className="text-sm text-muted-foreground">{L.tier1Title}</p>
                <div className="flex flex-wrap gap-2">
                  {L.tier1Items.map((s) => {
                    const active = peduli.includes(s.id);
                    return (
                      <Chip key={s.id} active={active} onClick={() => onPeduli(s.id)}>
                        <span className="font-medium">{s.label}</span>
                        <span className="ml-1.5 text-xs text-muted-foreground">— {s.desc}</span>
                      </Chip>
                    );
                  })}
                </div>

                {/* Tier 2: PPKS */}
                <p className="text-sm text-foreground/85 leading-relaxed pt-2">{L.tier2Intro}</p>
                <div className="flex flex-wrap gap-2">
                  {L.tier2Wajah.map((s) => {
                    const active = peduli.includes(s.id);
                    return (
                      <Chip key={s.id} active={active} onClick={() => onPeduli(s.id)}>
                        {s.label}
                      </Chip>
                    );
                  })}
                </div>

                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="ppks-26" className="border border-border rounded-lg px-4">
                    <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline">
                      {L.tier2ExpandTitle}
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                        {L.tier2Kategori.map((k, i) => (
                          <li key={i}>{k}</li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>

                <p className="text-sm text-muted-foreground pt-2">{L.routeback}</p>
                <p className="text-base leading-relaxed text-foreground/90 pt-2">{L.penutup}</p>
              </section>
            );
          })()}
    </>
  );
}

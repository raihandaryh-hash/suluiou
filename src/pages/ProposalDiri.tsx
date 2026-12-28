// Proposal Diri (Tonggak 2, R1): satu lembar dari isian perjalanan siswa, untuk dibaca dan dibicarakan bersama
// orang tua. Isi dan rujukan niat: src/data/proposalDiriContent.ts. Tanpa server baru; dibagikan oleh siswa sendiri.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Printer, Copy, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { asesmenTerbuka } from "@/lib/aksesAsesmen";
import { track } from "@/lib/track";
import { alurBakti } from "@/data/alurBaktiContent";
import { proposalDiriContent as T } from "@/data/proposalDiriContent";
import { JEDA_SIMPAN_MS } from "@/hooks/useSimpanOtomatis";
import { alamatBagi } from "@/lib/alamat";
import { bacaJawaban, kataOrang, kemas, selaraskanJawaban, susunKiriman, type Jawaban, type Pembaca } from "@/lib/lingkar";
import { hariIni } from "@/lib/penanggalan";
import { TEKS_CERMIN, TEKS_LINGKAR as TL } from "@/data/pendampingContent";
import IsiJawaban from "@/components/pendamping/IsiJawaban";
import { muatPerjalanan, pembacaOrangTua, simpanIsianProposal, susunProposal, teksProposal, teksProposalWa, type MentahPerjalanan } from "@/lib/proposalDiri";

function Bagian({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 print:break-inside-avoid">
      <h2 className="font-[Outfit] text-lg font-semibold tracking-tight text-[hsl(var(--ink-deep))]">{judul}</h2>
      <div className="mt-3 space-y-2 text-[15px] leading-relaxed text-[hsl(var(--ink-deep))]/85">{children}</div>
    </section>
  );
}

function Baris({ label, isi }: { label: string; isi: string }) {
  return (
    <p>
      <span className="font-medium text-[hsl(var(--ink-deep))]">{label}:</span> {isi}
    </p>
  );
}

export default function ProposalDiri() {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const [mentah, setMentah] = useState<MentahPerjalanan | null>(null);
  const [identitas, setIdentitas] = useState("");
  const [tanya, setTanya] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  const uid = user?.id ?? null;
  const meta = (user?.app_metadata ?? {}) as Record<string, unknown>;
  const untukOrangTua = pembacaOrangTua(meta);
  const namaDepan = String((user?.user_metadata as Record<string, unknown> | undefined)?.full_name ?? "").split(/\s+/)[0] ?? "";

  useEffect(() => {
    if (loading) return;
    let batal = false;
    (async () => {
      const m = await muatPerjalanan(uid);
      if (batal) return;
      setMentah(m);
      const p = susunProposal(m);
      setIdentitas(p.identitas);
      setTanya(p.tanya);
    })();
    return () => { batal = true; };
  // Per akun, bukan per objek user, supaya isian yang sedang diketik tidak tertimpa saat token disegarkan.
  }, [uid, loading]);

  const proposal = useMemo(() => {
    if (!mentah) return null;
    const p = susunProposal(mentah);
    return { ...p, identitas: identitas.trim(), tanya: tanya.trim() };
  }, [mentah, identitas, tanya]);

  const teks = useMemo(() => (proposal ? teksProposal(proposal, namaDepan, untukOrangTua) : ""), [proposal, namaDepan, untukOrangTua]);
  const teksWa = useMemo(() => (proposal ? teksProposalWa(proposal, namaDepan, untukOrangTua) : ""), [proposal, namaDepan, untukOrangTua]);
  const [jawaban, setJawaban] = useState<Jawaban[]>([]);
  const kata = useMemo(() => kataOrang(jawaban).slice(0, 6), [jawaban]);
  const balasan = jawaban.filter((j) => !j.m);
  // Tautan untuk menjawab ikut di pesan. Disiapkan lebih dulu supaya tombolnya tetap tautan biasa.
  const [tautan, setTautan] = useState<Record<Pembaca, string>>({ ortu: "", bk: "", lain: "" });
  useEffect(() => {
    if (!proposal) return;
    let hidup = true;
    const t = window.setTimeout(async () => {
      const buat = async (u: Pembaca) => alamatBagi("/lembar", await kemas(susunKiriman(proposal, namaDepan, u, hariIni(), kata.map((x) => x.apa))));
      const [ortu, bk, lain] = await Promise.all([buat("ortu"), buat("bk"), buat("lain")]);
      if (hidup) setTautan({ ortu, bk, lain });
    }, 200);
    return () => { hidup = false; window.clearTimeout(t); };
  }, [proposal, namaDepan, kata]);
  const pembaca: Pembaca = untukOrangTua ? "ortu" : "lain";
  const waUrl = `https://wa.me/?text=${encodeURIComponent(tautan[pembaca] ? `${teksWa}\n\n${TL.pesanAjakJawab[pembaca]}\n${tautan[pembaca]}` : teksWa)}`;
  const waBk = `https://wa.me/?text=${encodeURIComponent(`${TL.pesanBk(namaDepan)}\n\n${TL.pesanAjakJawab.bk}\n${tautan.bk}`)}`;
  useEffect(() => {
    if (loading) return;
    let hidup = true;
    void (async () => { if (uid) await selaraskanJawaban(uid); const j = await bacaJawaban(uid); if (hidup) setJawaban(j); })();
    return () => { hidup = false; };
  }, [uid, loading]);

  const simpan = async () => {
    setMenyimpan(true);
    const ok = await simpanIsianProposal(user?.id ?? null, identitas.trim(), tanya.trim());
    setMenyimpan(false);
    toast({ title: ok ? T.toast.tersimpan : T.toast.gagal, variant: ok ? "default" : "destructive" });
    if (ok) track("proposal_diri_simpan", {});
  };

  // Tersimpan sendiri seperti halaman lain: sesudah jeda mengetik, saat pindah aplikasi, dan saat meninggalkan halaman.
  const kini = useRef({ uid, identitas, tanya, siap: false });
  kini.current = { uid, identitas: identitas.trim(), tanya: tanya.trim(), siap: Boolean(mentah) };
  const tersimpan = useRef("");
  const simpanDiam = useCallback(async () => {
    const k = kini.current, isi = JSON.stringify([k.identitas, k.tanya]);
    if (!k.siap || isi === tersimpan.current) return;
    if (await simpanIsianProposal(k.uid, k.identitas, k.tanya)) tersimpan.current = isi;
  }, []);
  useEffect(() => {
    if (!mentah) return;
    const p = susunProposal(mentah);
    tersimpan.current = JSON.stringify([p.identitas.trim(), p.tanya.trim()]);
  }, [mentah]);
  useEffect(() => {
    const t = window.setTimeout(() => void simpanDiam(), JEDA_SIMPAN_MS);
    return () => window.clearTimeout(t);
  }, [identitas, tanya, simpanDiam]);
  useEffect(() => {
    const sembunyi = () => { if (document.visibilityState === "hidden") void simpanDiam(); };
    document.addEventListener("visibilitychange", sembunyi);
    return () => { document.removeEventListener("visibilitychange", sembunyi); void simpanDiam(); };
  }, [simpanDiam]);

  const salin = async () => {
    try {
      await navigator.clipboard.writeText(teks);
      toast({ title: T.toast.tersalin });
      track("proposal_diri_bagikan", { method: "salin" });
    } catch {
      toast({ title: T.toast.gagal, variant: "destructive" });
    }
  };

  const I = T.isian;
  const L = T.label;

  if (!proposal) {
    return (
      <div className="bg-[hsl(var(--bg-scholarly))] py-8 md:py-14">
        <p role="status" className="mx-auto max-w-[760px] px-4 text-[15px] text-[hsl(var(--ink-deep))]/70">{T.memuat}</p>
      </div>
    );
  }

  const usang = proposal.usang && (
    <p role="alert" className="rounded-md border border-[hsl(var(--torch-gold))]/60 bg-[hsl(var(--torch-gold))]/10 px-4 py-3 text-sm leading-relaxed text-[hsl(var(--ink-deep))] print:hidden">
      {T.usang} <Link to="/jalan-bakti" className="font-medium underline underline-offset-4">{T.usangTombol}</Link>
    </p>
  );
  const U = untukOrangTua ? T.untukOrangTua : T.untukPembaca;
  // Tanpa lembar, dua isian ini bahan utamanya (di atas). Dengan lembar, keduanya tambahan (di bawah).
  const isian = (
    <section className="mb-8 space-y-6 rounded-md border border-border/60 bg-white px-6 py-6 print:hidden">
      <div>
        <label htmlFor="pd-identitas" className="font-[Outfit] font-semibold text-[hsl(var(--ink-deep))]">{I.identitas.label}</label>
        <p id="pd-identitas-hint" className="mt-1 text-sm text-muted-foreground">{I.identitas.hint}</p>
        <Textarea id="pd-identitas" aria-describedby="pd-identitas-hint" className="mt-2" rows={3} placeholder={I.identitas.prompt} value={identitas} onChange={(e) => setIdentitas(e.target.value)} />
      </div>
      <div>
        <label htmlFor="pd-tanya" className="font-[Outfit] font-semibold text-[hsl(var(--ink-deep))]">{untukOrangTua ? I.tanya.label : I.tanya.labelUmum}</label>
        <p id="pd-tanya-hint" className="mt-1 text-sm text-muted-foreground">{I.tanya.hint}</p>
        <Textarea id="pd-tanya" aria-describedby="pd-tanya-hint" className="mt-2" rows={3} placeholder={untukOrangTua ? I.tanya.prompt : I.tanya.promptUmum} value={tanya} onChange={(e) => setTanya(e.target.value)} />
      </div>
      <Button onClick={simpan} disabled={menyimpan} variant="outline">
        <Save className="mr-2 h-4 w-4" /> {T.tombol.simpan}
      </Button>
    </section>
  );

  return (
    <div className="bg-[hsl(var(--bg-scholarly))] py-8 md:py-14 print:bg-white print:py-0">
      <main className="mx-auto max-w-[760px] px-4 print:max-w-none print:px-0">
        <div className="mb-8 print:hidden">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[hsl(var(--torch-gold))]">{T.kicker}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-[hsl(var(--ink-deep))]/80">{proposal.lembar ? T.pengantarLembar : untukOrangTua ? T.pengantar : T.pengantarUmum}</p>
        </div>

        {!proposal.adaIsi ? (
          <div className="rounded-md border border-border/60 bg-white px-6 py-10 text-center">
            <p className="text-[15px] text-[hsl(var(--ink-deep))]/80">{T.kosong}</p>
            <Button asChild className="mt-4">
              <Link to="/jalan-bakti">{T.kosongTombol}</Link>
            </Button>
          </div>
        ) : (
          <>
            {proposal.lembar && <Link to="/jalan-bakti" className="mb-6 inline-block text-sm text-primary underline underline-offset-4 print:hidden">{T.ubahLembar}</Link>}
            {!proposal.lembar && isian}

            <article className="rounded-md border border-border/60 bg-white px-6 py-10 shadow-[0_10px_40px_-20px_hsl(var(--brand-navy)/0.18)] md:px-12 print:border-0 print:p-0 print:shadow-none">
              <h1 className="font-[Outfit] text-2xl font-semibold leading-tight tracking-tight text-[hsl(var(--ink-deep))] md:text-3xl">
                {untukOrangTua ? T.judul : T.judulUmum}
              </h1>
              {namaDepan && <p className="mt-2 text-sm text-muted-foreground">{T.dari} {namaDepan}</p>}

              {proposal.lembar && alurBakti.lembar.bagian.map(([k, judul]) => proposal.lembar?.[k]?.trim() && (
                <Bagian key={k} judul={judul}><p>{proposal.lembar[k]}</p></Bagian>
              ))}

              {kata.length > 0 && <Bagian judul={TEKS_CERMIN.kumpulan.replace("padamu", "padaku")}><p>{kata.map((k) => `${k.apa} (${TEKS_CERMIN.oleh(k.oleh)})`).join(", ")}</p></Bagian>}

              {(proposal.identitas || proposal.diri.length > 0) && (
                <Bagian judul={T.bagian.diri}>
                  {proposal.identitas && <p className="italic">{proposal.identitas}</p>}
                  {proposal.diri.map((d) => <Baris key={d.label} label={d.label} isi={d.isi} />)}
                </Bagian>
              )}

              {(proposal.bekal.kompetensi.length > 0 || proposal.bekal.alasan || proposal.bekal.sering.length > 0) && (
                <Bagian judul={T.bagian.bekal}>
                  {proposal.bekal.kompetensi.length > 0 && <Baris label={L.kompetensi} isi={proposal.bekal.kompetensi.join(", ")} />}
                  {proposal.bekal.alasan && <Baris label={L.alasan} isi={proposal.bekal.alasan} />}
                  {proposal.bekal.sering.length > 0 && <Baris label={L.sering} isi={proposal.bekal.sering.join(", ")} />}
                </Bagian>
              )}

              {(proposal.arah.medan.length > 0 || proposal.arah.peran.length > 0 || proposal.arah.rumusan.length > 0) && (
                <Bagian judul={T.bagian.arah}>
                  {proposal.arah.medan.length > 0 && <Baris label={L.medan} isi={proposal.arah.medan.join(", ")} />}
                  {proposal.arah.peran.length > 0 && <Baris label={L.peran} isi={proposal.arah.peran.join(", ")} />}
                  {proposal.arah.rumusan.map((r) => <Baris key={r.label} label={r.label} isi={r.isi} />)}
                  <p className="text-sm text-muted-foreground">{T.bagian.arahCatatan}</p>
                </Bagian>
              )}

              {proposal.langkah.length > 0 && (
                <Bagian judul={T.bagian.langkah}>
                  {proposal.langkah.map((l) => <Baris key={l.label} label={l.label} isi={l.isi} />)}
                </Bagian>
              )}

              {proposal.tanya && (
                <Bagian judul={T.bagian.bicara}>
                  <p>{proposal.tanya}</p>
                </Bagian>
              )}

              <section className="mt-10 rounded-md bg-[hsl(var(--bg-scholarly))] px-5 py-5 print:break-inside-avoid">
                <h2 className="font-[Outfit] text-base font-semibold text-[hsl(var(--ink-deep))]">{U.judul}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[hsl(var(--ink-deep))]/80">{U.isi}</p>
                <ol role="list" className="mt-2 list-decimal space-y-1 pl-5 text-sm text-[hsl(var(--ink-deep))]/80">
                  {U.pertanyaan.map((q) => <li key={q}>{q}</li>)}
                </ol>
              </section>
            </article>

            <section className="mx-auto mt-8 flex flex-col gap-3 print:hidden">
              {usang}
              <Button asChild size="lg" className="w-full sm:w-auto sm:self-center">
                <a href={waUrl} target="_blank" rel="noopener noreferrer" onClick={() => track("proposal_diri_bagikan", { method: "wa" })}>
                  <MessageCircle className="mr-2 h-4 w-4" /> {T.tombol.wa}
                </a>
              </Button>
              {tautan.bk && untukOrangTua && (
                <Button asChild variant="outline" className="w-full sm:w-auto sm:self-center">
                  <a href={waBk} target="_blank" rel="noopener noreferrer" onClick={() => track("proposal_diri_bagikan", { method: "wa", persona: "bk" })}>
                    <MessageCircle className="mr-2 h-4 w-4" /> {TL.mintaBk}
                  </a>
                </Button>
              )}
              <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Button variant="outline" onClick={salin}>
                  <Copy className="mr-2 h-4 w-4" /> {T.tombol.salin}
                </Button>
                <Button variant="outline" onClick={() => { track("proposal_diri_bagikan", { method: "cetak" }); window.print(); }}>
                  <Printer className="mr-2 h-4 w-4" /> {T.tombol.cetak}
                </Button>
              </div>
            </section>
            <section className="mt-10 border-t border-border pt-8 print:hidden" data-uji="jawaban">
              <h2 className="font-[Outfit] text-lg font-semibold text-[hsl(var(--ink-deep))]">{TL.judulTanggapan}</h2>
              {balasan.length === 0 && <p className="mt-2 text-[15px] text-muted-foreground">{TL.belumAda}</p>}
              {balasan.map((j) => (
                <div key={j.id} className="mt-4 rounded-md border border-border/60 bg-white px-5 py-6">
                  <h3 className="mb-4 font-semibold">{TL.jawabanDari(j.n)}. {TL.sikapSiswa[j.s]}</h3>
                  <IsiJawaban j={j} />
                </div>
              ))}
            </section>
            {asesmenTerbuka() && (
              <section className="mx-auto mt-10 rounded-md border border-[hsl(var(--torch-gold))]/40 bg-white px-5 py-5 text-center print:hidden" data-uji="pintu-asesmen">
                <h2 className="font-[Outfit] font-semibold text-[hsl(var(--ink-deep))]">{T.pintuAsesmen.judul}</h2>
                <p className="mt-1 text-sm text-[hsl(var(--ink-deep))]/75">{T.pintuAsesmen.isi}</p>
                <Button asChild variant="outline" className="mt-3">
                  <Link to="/profile" onClick={() => track("asesmen_buka", { jalur: "proposal_diri" })}>{T.pintuAsesmen.tombol}</Link>
                </Button>
              </section>
            )}
            {proposal.lembar && <div className="mt-10">{isian}</div>}
          </>
        )}
      </main>
    </div>
  );
}

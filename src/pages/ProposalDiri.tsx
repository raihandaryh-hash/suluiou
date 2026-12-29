// Proposal Diri (Tonggak 2, R1): satu lembar dari isian perjalanan siswa, untuk dibaca dan dibicarakan bersama
// orang tua. Isi dan rujukan niat: src/data/proposalDiriContent.ts. Tanpa server baru; dibagikan oleh siswa sendiri.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Printer, Copy } from "lucide-react";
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
import { TEKS_TANGGA } from "@/data/tanggaContent";
import { TEKS_OBOR } from "@/data/oborContent";
import { cn } from "@/lib/utils";
import { kecil, tegas, utama } from "@/components/pendamping/gayaKampung";
import { BagianLembar as Bagian, Bukti, Jalan, Tulisan } from "@/components/pendamping/Lembar";
import LatihanBicara from "@/components/pendamping/LatihanBicara";
import { buktiRantai, type Isian } from "@/lib/rencana30";
import IsiJawaban from "@/components/pendamping/IsiJawaban";
import { buktiKerja, muatPerjalanan, pembacaOrangTua, simpanIsianProposal, susunProposal, teksProposal, teksProposalWa, type MentahPerjalanan } from "@/lib/proposalDiri";

const Baris = ({ label, isi }: { label: string; isi: string }) => <div><p className="text-base">{label}</p><Tulisan isi={isi} /></div>;

const garis = "inline-flex min-h-11 items-center text-base font-medium underline underline-offset-4";
export default function ProposalDiri() {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const [mentah, setMentah] = useState<MentahPerjalanan | null>(null);
  const [identitas, setIdentitas] = useState("");
  const [tanya, setTanya] = useState("");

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
      const buat = async (u: Pembaca) => alamatBagi("/lembar", await kemas(susunKiriman(proposal, namaDepan, u, hariIni(), kata.map((x) => x.apa), buktiKerja(proposal))));
      const [ortu, bk, lain] = await Promise.all([buat("ortu"), buat("bk"), buat("lain")]);
      if (hidup) setTautan({ ortu, bk, lain });
    }, 200);
    return () => { hidup = false; window.clearTimeout(t); };
  }, [proposal, namaDepan, kata]);
  const rantai30 = mentah ? buktiRantai(mentah.r as Isian, hariIni()) : "";
  const pembaca: Pembaca = untukOrangTua ? "ortu" : "lain";
  const waUrl = `https://wa.me/?text=${encodeURIComponent(tautan[pembaca] ? `${teksWa}\n\n${TL.pesanAjakJawab[pembaca]}\n${tautan[pembaca]}` : teksWa)}`;
  const waBk = `https://wa.me/?text=${encodeURIComponent(`${TL.pesanBk(namaDepan)}\n\n${TL.pesanAjakJawab.bk}\n${tautan.bk}`)}`;
  useEffect(() => {
    if (loading) return;
    let hidup = true;
    void (async () => { if (uid) await selaraskanJawaban(uid); const j = await bacaJawaban(uid); if (hidup) setJawaban(j); })();
    return () => { hidup = false; };
  }, [uid, loading]);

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
  const kotak = "mt-2 w-full rounded-2xl border-2 border-[#22304a] bg-white px-4 py-3 text-lg";
  const isian = (
    <section className="space-y-6 print:hidden">
      <div><label htmlFor="pd-identitas" className={cn(tegas, "text-2xl leading-tight")}>{I.identitas.label}</label><p id="pd-identitas-hint" className="mt-1 text-base">{I.identitas.hint}</p>
        <Textarea id="pd-identitas" aria-describedby="pd-identitas-hint" className={kotak} rows={2} placeholder={I.identitas.prompt} value={identitas} onChange={(e) => setIdentitas(e.target.value)} /></div>
      <div><label htmlFor="pd-tanya" className={cn(tegas, "text-2xl leading-tight")}>{untukOrangTua ? I.tanya.label : I.tanya.labelUmum}</label><p id="pd-tanya-hint" className="mt-1 text-base">{I.tanya.hint}</p>
        <Textarea id="pd-tanya" aria-describedby="pd-tanya-hint" className={kotak} rows={2} placeholder={untukOrangTua ? I.tanya.prompt : I.tanya.promptUmum} value={tanya} onChange={(e) => setTanya(e.target.value)} /></div>
    </section>
  );
  const bukti = buktiKerja(proposal), diri = proposal.diri.filter((x) => x.label !== TEKS_OBOR.proposal);
  // Yang membuat lembarnya lebih meyakinkan, satu per satu. Tidak ada yang wajib.
  const kurang = ([[!proposal.lembar, "lembar"], [!bukti.length, "bukti"], [!kata.length, "kata"], [bukti.length > 0 && !rantai30, "rantai"], [!proposal.tangga.length, "tangga"]] as Array<[boolean, keyof typeof T.kuat.butir]>).filter(([x]) => x).map(([, k]) => k);

  return (
    <div className="py-8 text-[#22304a] md:py-14 print:bg-white print:py-0">
      <main className="mx-auto max-w-[820px] px-4 print:max-w-none print:px-0">
        <header className="mb-8 print:hidden"><h1 className={cn(tegas, "text-[2.7rem] leading-[0.98] md:text-6xl")}>{T.kepala}</h1>
          <p className="mt-4 max-w-xl text-lg leading-snug md:text-xl">{untukOrangTua ? T.kepalaIsi : T.kepalaIsiUmum}</p></header>

        {!proposal.adaIsi ? (
          <div className="rounded-md border border-border/60 bg-white px-6 py-10 text-center">
            <p className="text-[15px] text-[hsl(var(--ink-deep))]/80">{T.kosong}</p>
            <Button asChild className="mt-4">
              <Link to="/jalan-bakti">{T.kosongTombol}</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-8">{isian}</div>
            <article className="overflow-hidden rounded-[28px] border-[2.5px] border-[#22304a] bg-white print:rounded-none print:border-0">
              <header className="bg-[#ffc22e] px-5 py-7 md:px-10 md:py-10 print:bg-white print:px-0 print:py-0"><p className="text-lg font-semibold">{untukOrangTua ? T.judul : T.judulUmum}{namaDepan ? `. ${T.dari} ${namaDepan}.` : ""}</p>
                {proposal.identitas ? <h2 className="mt-3 font-tulis !text-[2rem] !font-bold !leading-[1.15] md:!text-[2.9rem]">{proposal.identitas}</h2> : <h2 className={cn(tegas, "mt-2 !text-4xl !leading-none md:!text-5xl")}>{T.tanpaKalimat}</h2>}</header>
              <div className="space-y-6 px-5 py-7 md:px-10 md:py-9 print:px-0">
              {bukti.length > 0 && <Bukti judul={TEKS_OBOR.proposal} isi={bukti} />}

              {proposal.lembar && alurBakti.lembar.bagian.map(([k, judul]) => proposal.lembar?.[k]?.trim() && (
                <Bagian key={k} judul={judul}><Tulisan isi={proposal.lembar[k]} /></Bagian>
              ))}

              {kata.length > 0 && <Bagian judul={TEKS_CERMIN.kumpulan.replace("padamu", "padaku")}><Tulisan isi={kata.map((k) => `${k.apa} (${TEKS_CERMIN.oleh(k.oleh)})`).join(", ")} /></Bagian>}

              {diri.length > 0 && <Bagian judul={T.bagian.diri}>{diri.map((d) => <Baris key={d.label} label={d.label} isi={d.isi} />)}</Bagian>}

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
                  <p className="text-base">{T.bagian.arahCatatan}</p>
                </Bagian>
              )}

              {proposal.langkah.length > 0 && <Bagian judul={T.bagian.langkah}>{proposal.langkah.map((l) => <Baris key={l.label} label={l.label} isi={l.isi} />)}</Bagian>}

              {proposal.tangga.length > 0 && <Bagian judul={TEKS_TANGGA.proposalJudul}><Jalan isi={proposal.tangga} /></Bagian>}

              {proposal.tanya && <Bagian judul={T.bagian.bicara}><Tulisan isi={proposal.tanya} /></Bagian>}

              <section className="rounded-[22px] bg-[#fff3cf] p-5 print:break-inside-avoid"><h2 className="text-lg font-semibold">{U.judul}</h2><p className="mt-1.5 text-lg leading-snug">{U.isi}</p><ol className="mt-2 list-decimal space-y-1.5 pl-5 text-lg leading-snug">{U.pertanyaan.map((q) => <li key={q}>{q}</li>)}</ol></section>
              </div>
            </article>

            <section className="mt-6 print:hidden">
              {usang}
              <div className="mt-3 flex flex-wrap gap-3">
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className={cn(utama, "inline-flex w-full items-center justify-center gap-2 md:w-auto")} onClick={() => track("proposal_diri_bagikan", { method: "wa" })}><MessageCircle aria-hidden className="h-5 w-5" />{T.tombol.wa}</a>
                {tautan.bk && untukOrangTua && <a href={waBk} target="_blank" rel="noopener noreferrer" className={cn(kecil, "inline-flex items-center gap-2")} onClick={() => track("proposal_diri_bagikan", { method: "wa", persona: "bk" })}><MessageCircle aria-hidden className="h-5 w-5" />{TL.mintaBk}</a>}
                <button type="button" className={cn(kecil, "inline-flex items-center gap-2")} onClick={salin}><Copy aria-hidden className="h-5 w-5" />{T.tombol.salin}</button>
                <button type="button" className={cn(kecil, "inline-flex items-center gap-2")} onClick={() => { track("proposal_diri_bagikan", { method: "cetak" }); window.print(); }}><Printer aria-hidden className="h-5 w-5" />{T.tombol.cetak}</button>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-6">{tautan[pembaca] && <Link to={`/lembar#${tautan[pembaca].split("#")[1]}`} className={garis}>{untukOrangTua ? T.lihat : T.lihatUmum}</Link>}{proposal.lembar && <Link to="/jalan-bakti" className={garis}>{T.ubahLembar}</Link>}</div>
            </section>
            {kurang.length > 0 && <section className="mt-10 print:hidden"><h2 className={cn(tegas, "text-3xl leading-none")}>{T.kuat.judul}</h2><ul className="mt-3 divide-y-2 divide-[#22304a]/15">{kurang.map((k) => <li key={k}><Link to={T.kuat.butir[k][2]} className="block py-3 hover:bg-[#fff3cf]"><span className="block text-lg font-semibold underline underline-offset-4">{T.kuat.butir[k][0]}</span><span className="block text-lg leading-snug">{T.kuat.butir[k][1]}</span></Link></li>)}</ul></section>}
            {untukOrangTua && <div className="mt-12"><LatihanBicara /></div>}
            <section className="mt-10 border-t border-border pt-8 print:hidden" data-uji="jawaban">
              <h2 className={cn(tegas, "text-3xl leading-none")}>{TL.judulTanggapan}</h2>
              {balasan.length === 0 && <p className="mt-2 text-lg leading-snug">{TL.belumAda}</p>}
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
          </>
        )}
      </main>
    </div>
  );
}

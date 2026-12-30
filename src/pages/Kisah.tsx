// Kisahku: siswa pelaku utamanya. Satu langkah sulit pada satu waktu, dan buku yang terisi dari semua yang ia kerjakan di Sulu.
import { ORANGKU as OK } from "@/data/jendelaContent";
import { TEKS_CERITA } from "@/data/ceritaContent";
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import RujukanDistress from "@/components/RujukanDistress";
import { waBagi } from "@/components/pendamping/bagian";
import { barisGaris, H1, H2, kedua, kotak, Pilihan, Ruang, senyap, utama } from "@/components/pendamping/buku";
import { CARA, HADANG, JELAJAH, LALU, TEKS_KISAH as T, UNTUK, type IdCara, type IdHadang, type IdLalu } from "@/data/kisahContent";
import { useAuth } from "@/hooks/useAuth";
import { periksaDistress } from "@/lib/distress";
import { aktif, berikut, bukaPanggilan, hitungKerja, simpanKisah, hapusKisah, selaraskanKisah, susunBab, tingkat, TUJUAN, type Bab, type Catatan, type Hadang, type HasilHadang, type IdBab, type Panggilan } from "@/lib/kisah";
import { LS_BANGUN } from "@/lib/bangun";
import { idBaru } from "@/lib/lingkar";
import { selaraskanObor } from "@/lib/obor";
import { hariIni } from "@/lib/penanggalan";
import { muatPerjalanan, type MentahPerjalanan } from "@/lib/proposalDiri";
import { TEKS_CAHAYA } from "@/data/cahayaContent";
import { pendek } from "@/lib/seratus";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const lewatPembuka = () => { try { return Boolean(sessionStorage.getItem(LS_BANGUN)); } catch { return false; } };
const tahan = (): IdHadang | undefined => { try { const x = sessionStorage.getItem(LS_BANGUN) ?? ""; return x in HADANG ? (x as IdHadang) : undefined; } catch { return undefined; } };
const sebutan = (x: Catatan) => (x.j === "lalu" ? x.t || LALU[x.r].label : x.j === "peduli" ? pendek(x) : x.t);
type Layar = "" | "lalu" | "untuk" | "hadang";
export default function Kisah() {
  const { hash } = useLocation(), { user, loading } = useAuth(), uid = user?.id ?? null;
  const [m, setM] = useState<MentahPerjalanan | null>(null), [layar, setLayar] = useState<Layar>("");
  const [panggil, setPanggil] = useState<Panggilan | null>(null), [selesai, setSelesai] = useState<Hadang | null>(null), [lewat, setLewat] = useState(false), [ganti, setGanti] = useState<string | null>(null), [ubah, setUbah] = useState(false);
  useEffect(() => { let hidup = true; if (hash.length > 8) void bukaPanggilan(hash).then((p) => { if (hidup) setPanggil(p); }); return () => { hidup = false; }; }, [hash]);
  useEffect(() => { if (loading) return; let hidup = true; void (async () => { if (uid) { await selaraskanObor(uid); await selaraskanKisah(uid); } const x = await muatPerjalanan(uid); if (hidup) setM(x); })().catch(() => { if (hidup) setM({ a: {}, b: {}, j: {}, r: {} }); }); return () => { hidup = false; }; }, [uid, loading]);
  const K = (m?.r.kisah ?? []) as Catatan[];
  const simpan = useCallback((x: Catatan) => { setM((p) => (p ? { ...p, r: { ...p.r, kisah: [...((p.r.kisah ?? []) as Catatan[]).filter((y) => y.id !== x.id), x] } } : p)); void simpanKisah(x, uid); }, [uid]);
  const ke = (l: Layar, g: string | null = null) => { setGanti(g); setLayar(l); setSelesai(null); window.scrollTo(0, 0); };
  if (!m) return <Ruang><p role="status">Memuat…</p></Ruang>;
  const a = aktif(K), B = susunBab(m, K), baruMulai = !B.length && !a && !lewat;
  const pakaiPanggilan = panggil && !K.some((x) => x.j === "hadang" && x.dari?.id === panggil.id) ? panggil : null;
  // Tantangan yang sedang berjalan hanya tertimpa bila siswa memang menggantinya; pesan baru dan tantangan tambahan berdiri sendiri.
  const ambil = (r: IdHadang, g: number, t: string, dari?: Panggilan) => { simpan({ id: !dari && ganti ? ganti : idBaru(), d: hariIni(), j: "hadang", r, g, t, ...(dari ? { dari } : {}) }); setPanggil(null); track("kisah_ambil", { value: `${r}-${g}` }); ke(""); };
  return (
    <Ruang>
      {pakaiPanggilan && layar === "" ? <Dipanggil p={pakaiPanggilan} onTerima={() => ambil(pakaiPanggilan.r, Math.max(0, HADANG[pakaiPanggilan.r].t.indexOf(pakaiPanggilan.t)), pakaiPanggilan.t, pakaiPanggilan)} onLain={() => { setPanggil(null); ke("hadang"); }} />
        : selesai ? <Sesudah h={selesai} K={K} onLanjut={(r) => { setSelesai(null); setLayar(r ? "hadang" : ""); window.scrollTo(0, 0); }} />
        : layar === "hadang" ? <Memilih K={K} awal={(ganti ? a?.r : undefined) ?? K.filter((x): x is Hadang => x.j === "hadang").at(-1)?.r ?? tahan()} dari={ganti ? a?.dari : undefined} onAmbil={ambil} onBatal={() => ke("")} />
        : layar === "untuk" ? <UntukSiapa onSimpan={(t) => { simpan({ id: "untuk", d: hariIni(), j: "untuk", t }); ke(a || B.some((x) => x.id === "hadang") ? "" : "hadang"); }} />
        : layar === "lalu" || baruMulai ? <Lewat awal={baruMulai} onSimpan={(r, c, t) => { simpan({ id: idBaru(), d: hariIni(), j: "lalu", r, c, ...(t ? { t } : {}) }); ke(B.some((x) => x.id === "untuk") ? "" : "untuk"); }} onLewat={() => { setLewat(true); ke("untuk"); }} />
        : <>{a && <Menghadapi key={a.id + a.t} h={a} onGanti={() => ke("hadang", a.id)} onSelesai={(h) => { simpan(h); setSelesai(h); track("kisah_hasil", { value: h.hasil }); window.scrollTo(0, 0); }} />}
            <Buku ubah={ubah} onUbah={() => setUbah((x) => !x)} K={K} onHapus={(id) => { setM((p) => (p ? { ...p, r: { ...p.r, kisah: ((p.r.kisah ?? []) as Catatan[]).filter((y) => y.id !== id) } } : p)); void hapusKisah(id, uid); }} B={B} n={hitungKerja(m, K)} lanjut={berikut(B, K)} jeda={Boolean(a)} onBuka={ke} uid={uid} /></>}
    </Ruang>
  );
}

function Dipanggil({ p, onTerima, onLain }: { p: Panggilan; onTerima: () => void; onLain: () => void }) {
  return (
    <div className="space-y-8"><H1>{p.s ? `${p.s}, ` : ""}{T.dipanggil(p.n)}</H1>
      {(p.l || p.c) && <blockquote className="border-y border-[hsl(var(--garis))] py-5 font-tegas text-2xl font-medium leading-snug">{p.l && `Kamu ${p.l[0].toLowerCase()}${p.l.slice(1)}.`}{p.c && <span className="mt-2 block font-body text-lg font-normal text-[hsl(var(--ink-deep))]/80">{p.c}</span>}</blockquote>}
      <div className="space-y-3"><p className="text-lg text-[hsl(var(--brand-navy))]">{T.permintaan(p.n)}</p><p className="font-tegas text-2xl font-semibold leading-snug">{p.t}</p></div>
      <p className="text-lg leading-relaxed text-[hsl(var(--ink-deep))]/80">“{p.y || (p.m ? T.janjiTemani : T.janji)}”</p>
      <div className="flex flex-col gap-3 sm:flex-row"><Button size="lg" className={utama} onClick={onTerima}>{T.terima}</Button><Button size="lg" variant="ghost" className={senyap} onClick={onLain}>{T.pikir}</Button></div></div>
  );
}
function Lewat({ awal, onSimpan, onLewat }: { awal: boolean; onSimpan: (r: IdLalu, c: IdCara[], t: string) => void; onLewat: () => void }) {
  const [r, setR] = useState<IdLalu | "">(""), [c, setC] = useState<IdCara[]>([]), [tulis, setTulis] = useState<string | null>(null);
  const otomatis = r ? T.bekal(LALU[r].saat, c.map((x) => CARA[x].laku)) : "";
  return (
    <div className="space-y-10">
      {awal && <section className="space-y-5"><H1>{T.judul}</H1>{!lewatPembuka() && T.bara.map((x, i) => <p key={x} className={cn("leading-relaxed", i ? "text-lg text-[hsl(var(--ink-deep))]/80" : "font-tegas text-2xl font-medium text-[hsl(var(--brand-navy))]")}>{x}</p>)}</section>}
      <section className="space-y-4"><H2>{T.lalu}</H2><p className="text-[hsl(var(--ink-deep))]/80">{T.laluIsi}</p><Pilihan label={T.lalu} opsi={(Object.keys(LALU) as IdLalu[]).map((v) => ({ v, label: LALU[v].label }))} nilai={r ? [r] : []} onUbah={(v: IdLalu) => setR(v)} />
        {!r && <Button variant="ghost" className={senyap} onClick={onLewat}>{T.laluLewat}</Button>}</section>
      {r && <section className="space-y-4"><H2>{T.cara}</H2><Pilihan label={T.cara} opsi={(Object.keys(CARA) as IdCara[]).map((v) => ({ v, label: CARA[v].label }))} nilai={c} onUbah={(v: IdCara) => setC((x) => (x.includes(v) ? x.filter((y) => y !== v) : [...x, v]))} /></section>}
      {r && c.length > 0 && <section className="space-y-4 border-t border-[hsl(var(--garis))] pt-8"><Textarea aria-label={T.bekalUbah} rows={3} maxLength={300} className={kotak} value={tulis ?? otomatis} onChange={(e) => setTulis(e.target.value)} /><p className="text-[15px] text-[hsl(var(--ink-deep))]/75">{T.bekalUbah}</p><p className="font-tegas text-2xl font-bold leading-snug [font-stretch:88%]">{T.bekalKuat(c.map((x) => CARA[x].kuat))}</p><Button size="lg" className={utama} onClick={() => onSimpan(r, c, tulis && tulis.trim() !== otomatis ? tulis.trim() : "")}>{T.simpan}</Button></section>}
    </div>
  );
}
function UntukSiapa({ onSimpan }: { onSimpan: (t: string) => void }) {
  const [u, setU] = useState<string[]>([]), [lain, setLain] = useState(""), t = [...u, lain.trim()].filter(Boolean).join(", ");
  return <div className="space-y-6"><H1>{T.untuk}</H1><Pilihan label={T.untuk} opsi={UNTUK.map((v) => ({ v, label: v }))} nilai={u} onUbah={(v) => setU((x) => (x.includes(v) ? x.filter((y) => y !== v) : [...x, v]))} /><Input aria-label={T.untukLain} placeholder={T.untukLain} maxLength={80} className={cn("h-12", kotak)} value={lain} onChange={(e) => setLain(e.target.value)} /><Button size="lg" className={utama} disabled={!t} onClick={() => onSimpan(t)}>{T.simpan}</Button></div>;
}
function Memilih({ K, awal, dari, onAmbil, onBatal }: { K: Catatan[]; awal?: IdHadang; dari?: Panggilan; onAmbil: (r: IdHadang, g: number, t: string, dari?: Panggilan) => void; onBatal: () => void }) {
  const [r, setR] = useState<IdHadang | "">(awal ?? ""), [g, setG] = useState(() => (awal ? Math.max(0, tingkat(K, awal)) : 0)), [sendiri, setSendiri] = useState<string | null>(null);
  const puncak = r !== "" && tingkat(K, r) < 0;
  const t = sendiri === null ? (r ? HADANG[r].t[g] : "") : sendiri.trim();
  return (
    <div className="space-y-10">
      <section className="space-y-5"><H1>{T.hadang}</H1><Pilihan label={T.hadang} opsi={(Object.keys(HADANG) as IdHadang[]).map((v) => ({ v, label: HADANG[v].label }))} nilai={r ? [r] : []} onUbah={(v: IdHadang) => { setR(v); setG(tingkat(K, v) < 0 ? 3 : tingkat(K, v)); setSendiri(null); }} /></section>
      {r && <section className="space-y-5 border-t border-[hsl(var(--garis))] pt-8">
        {puncak && <p className="text-lg leading-relaxed text-[hsl(var(--brand-navy))]">{T.puncak} <Link to="/obor" className="underline underline-offset-4">{T.ajak.obor.t}</Link></p>}
        <H2>{T.pilih}</H2>
        {sendiri === null ? <p className="font-tegas text-2xl font-semibold leading-snug" aria-live="polite">{t}</p> : <Textarea aria-label={T.sendiri} rows={2} maxLength={200} autoFocus className={kotak} value={sendiri} onChange={(e) => setSendiri(e.target.value)} />}
        <div className="flex flex-wrap gap-x-6">{sendiri === null && g > 0 && <Button variant="ghost" className={senyap} onClick={() => setG(g - 1)}>{T.ringan}</Button>}{sendiri === null && g < 3 && <Button variant="ghost" className={senyap} onClick={() => setG(g + 1)}>{T.berat}</Button>}{sendiri === null && <Button variant="ghost" className={senyap} onClick={() => setSendiri("")}>{T.sendiri}</Button>}</div>
        <p className="leading-relaxed text-[hsl(var(--ink-deep))]/80">{T.pilihIsi}</p>
        <Button size="lg" className={utama} disabled={!t} onClick={() => onAmbil(r, g, t.replace(/\.$/, ""), awal === r ? dari : undefined)}>{T.ambil}</Button></section>}
      <Button variant="ghost" className={senyap} onClick={onBatal}>← {T.buku}</Button>
    </div>
  );
}
function Menghadapi({ h, onGanti, onSelesai }: { h: Hadang; onGanti: () => void; onSelesai: (h: Hadang) => void }) {
  const [buka, setBuka] = useState(false), [x, setX] = useState<HasilHadang | "">(""), [c, setC] = useState("");
  if (!buka) return <section className="space-y-6 pb-12"><p className="text-lg text-[hsl(var(--brand-navy))]">{h.dari ? T.permintaan(h.dari.n) : T.sedang}</p><H1>{h.t}</H1><p className="text-lg leading-relaxed text-[hsl(var(--ink-deep))]/80">{T.tutup}</p><div className="flex flex-col gap-3 sm:flex-row"><Button size="lg" className={utama} onClick={() => setBuka(true)}>{T.sudah}</Button><Button size="lg" variant="ghost" className={senyap} onClick={onGanti}>{T.ganti}</Button></div></section>;
  return (
    <section className="space-y-7 pb-12"><H1>{T.bagaimana}</H1><Pilihan label={T.bagaimana} opsi={(Object.keys(T.hasil) as HasilHadang[]).map((v) => ({ v, label: T.hasil[v] }))} nilai={x ? [x] : []} onUbah={(v: HasilHadang) => setX(v)} />
      {x && <><label htmlFor="ks-cerita" className="block font-tegas text-xl font-semibold">{T.tanya[x]} <span className="font-body text-base font-normal text-[hsl(var(--ink-deep))]/70">{T.tanyaBantu}</span></label><Textarea id="ks-cerita" rows={3} maxLength={400} className={kotak} value={c} onChange={(e) => setC(e.target.value)} /><Button size="lg" className={utama} onClick={() => onSelesai({ ...h, hasil: x, selesai: hariIni(), ...(c.trim() ? { cerita: c.trim() } : {}) })}>{T.simpan}</Button></>}</section>
  );
}
function Sesudah({ h, K, onLanjut }: { h: Hadang; K: Catatan[]; onLanjut: (r: boolean) => void }) {
  const x = h.hasil!, d = periksaDistress(h.cerita ?? ""), g = tingkat(K, h.r);
  const wa = (t: string, isi: string, pertama: boolean) => <Button asChild size="lg" variant={pertama ? "default" : "outline"} className={pertama ? utama : kedua}><a href={waBagi(isi)} target="_blank" rel="noopener noreferrer"><MessageCircle className="mr-2 h-4 w-4" aria-hidden />{t}</a></Button>;
  return (
    <div className="space-y-8"><H1>{T.jawab[x]}</H1><div className="space-y-2 border-y border-[hsl(var(--garis))] py-5"><p className="text-lg font-medium">{h.t}</p>{h.cerita && <p className="text-lg text-[hsl(var(--ink-deep))]/80"><span className="font-tulis text-xl text-[hsl(var(--pena))]">{h.cerita}</span></p>}</div>
      {d.cocok && <RujukanDistress tingkat={d.tingkat ?? "tanda_berat"} />}
      {x === "tembus" && g < 0 && <p className="text-lg leading-relaxed">{T.puncak}</p>}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {h.dari ? wa(T.kabari(h.dari.n), T.pesanKabar(h.dari.n, h.t, T.kabarHasil[x], h.cerita ?? ""), true) : x === "besar" && wa(T.panggilOrang, T.pesanTolong(h.t, h.cerita ?? ""), true)}
        {g < 0 ? <Button asChild size="lg" className={utama}><Link to="/obor">{T.ajak.obor.t}</Link></Button> : <Button size="lg" className={h.dari || x === "besar" ? kedua : utama} onClick={() => onLanjut(true)}>{T.lanjut}</Button>}
        {(x === "tembus" || x === "sebagian") && !d.cocok && <Button asChild size="lg" variant="outline" className={kedua}><Link to={`/cahaya?j=tantangan&a=${h.r}`}>{TEKS_CAHAYA.tombol}</Link></Button>}
        <Button size="lg" variant="ghost" className={senyap} onClick={() => onLanjut(false)}>{T.buku}</Button></div></div>
  );
}
function Buku({ B, n, lanjut, jeda, onBuka, uid, K, ubah, onUbah, onHapus }: { K: Catatan[]; ubah: boolean; onUbah: () => void; onHapus: (id: string) => void; B: Bab[]; n: number; lanjut: IdBab[]; jeda: boolean; onBuka: (l: Layar) => void; uid: string | null }) {
  const diam = useReducedMotion(), [pokok, ...lain] = lanjut, pilihan = [...new Set(jeda ? lanjut : lain)];
  const buka = (id: IdBab, isi: React.ReactNode, kelas: string) => TUJUAN[id] ? <Link to={TUJUAN[id]!} className={kelas}>{isi}</Link> : <button type="button" className={kelas} onClick={() => onBuka(id as Layar)}>{isi}</button>;
  return (
    <div className={cn(jeda && "border-t border-[hsl(var(--garis))] pt-10")}>
      {jeda ? <H2>{T.buku}</H2> : <H1>{T.buku}</H1>}<p className="mt-3 text-lg text-[hsl(var(--ink-deep))]/80">{T.bukti(n)}</p>{B.some((x) => x.id === "obor") && <Link to="/orangku" className="mt-4 block rounded-2xl bg-[#22304a] p-4 text-white hover:bg-[#31425f]"><span className="block font-tegas text-2xl font-bold leading-tight">{OK.ajak}</span><span className="block text-base">{OK.ajakIsi}</span></Link>}
      <ol className="mt-8 border-l-2 border-[hsl(var(--tepi))]/70 pb-8 pl-5 md:pl-7" style={barisGaris}>
        {B.map((b, i) => <motion.li key={b.id} className="relative pt-8 first:pt-0" initial={diam ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 }}>
          <h2 className="font-tegas text-xl font-bold leading-8 [font-stretch:88%]">{i + 1}. {T.bab[b.id]}</h2><ul>{b.baris.map((x) => { const [cetak, tulis] = x.includes("\n") ? x.split("\n") : ["", x]; return <li key={x} className="leading-8">{cetak && <span className="block">{cetak}</span>}<span className="block font-tulis text-[19px] leading-8 text-[hsl(var(--pena))]">{tulis}</span></li>; })}</ul></motion.li>)}
        {!jeda && pokok && <li className="pt-8"><p className="font-tegas text-xl font-bold leading-8 [font-stretch:88%]">{B.length + 1}. {T.ajak[pokok].t}</p><p className="leading-8 text-[hsl(var(--ink-deep))]/80">{T.ajak[pokok].b}</p><div className="pt-8">{buka(pokok, T.mulai, cn("inline-flex items-center", utama))}</div></li>}
      </ol>
      {pilihan.length > 0 && <div className="mt-10 border-t border-[hsl(var(--garis))] pt-6"><p className="text-[hsl(var(--ink-deep))]/80">{T.atau}</p><ul className="mt-2">{pilihan.map((id) => <li key={id}>{buka(id, T.ajak[id].l, "min-h-11 py-2 text-left underline underline-offset-4 inline-block")}</li>)}</ul></div>}
      <div className="mt-10 border-t border-[hsl(var(--garis))] pt-6"><H2>{T.jelajah}</H2><ul className="mt-3 grid gap-x-8 sm:grid-cols-2">{JELAJAH.map((x) => <li key={x.ke} className="border-b border-[hsl(var(--garis))]"><Link to={x.ke} className="block min-h-[52px] py-3 text-[17px] font-medium hover:bg-[hsl(var(--garis))]/30">{x.t}<span className="block text-[15px] font-normal text-[hsl(var(--ink-deep))]/75">{x.b}</span></Link></li>)}</ul></div>
      {K.length > 0 && <div className="mt-8"><Button variant="ghost" className={senyap} aria-expanded={ubah} onClick={onUbah}>{ubah ? T.ubahSelesai : T.ubah}</Button>
        {ubah && <ul className="mt-2 border-t border-[hsl(var(--garis))]">{K.map((x) => <li key={x.id} className="flex items-center justify-between gap-4 border-b border-[hsl(var(--garis))] py-2"><span className="leading-snug">{sebutan(x)}</span><Button variant="ghost" className={senyap} aria-label={`${T.hapus}: ${sebutan(x)}`} onClick={() => onHapus(x.id)}>{T.hapus}</Button></li>)}</ul>}</div>}
      <Link to="/tangga#cerita" className={cn("mt-8 inline-flex min-h-11 items-center text-lg font-semibold underline underline-offset-4")}>{TEKS_CERITA.depan}</Link>
      <div className="mt-8 space-y-3">{n > 0 && <p><Link to="/proposal-diri" className="underline underline-offset-4">{T.proposal}</Link></p>}{!uid && B.length > 0 && <p className="text-[hsl(var(--ink-deep))]/80">{T.masukIsi} <Link to="/login" className="underline underline-offset-4">{T.masuk}</Link></p>}</div>
    </div>
  );
}

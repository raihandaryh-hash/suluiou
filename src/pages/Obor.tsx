// Obor: satu orang, satu hal yang diringankan, lalu diteruskan. Tanpa akun, sedikit menulis.
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import Logo from "@/components/Logo";
import RujukanDistress from "@/components/RujukanDistress";
import { useAuth } from "@/hooks/useAuth";
import { ALAT, BERAT, SIAPA, TEKS_OBOR as T, type IdBerat } from "@/data/oborContent";
import { alamatBagi } from "@/lib/alamat";
import { periksaDistress } from "@/lib/distress";
import { hariIni } from "@/lib/penanggalan";
import { idBaru } from "@/lib/lingkar";
import { bacaObor, benang, bibit, bukaRantai, kemasRantai, LS_BIBIT, pesanWa, sambung, selaraskanObor, selesai, simpanObor, type Hasil, type Kebaikan, type Rantai } from "@/lib/obor";
import { track } from "@/lib/track";
import { waBagi } from "@/components/pendamping/bagian";

/** Pilihan di atas latar gelap. */
function Pilihan<V extends string>({ opsi, nilai, onUbah, label }: { opsi: Array<{ v: V; label: string }>; nilai: V[]; onUbah: (v: V) => void; label: string }) {
  return <div role="group" aria-label={label} className="flex flex-wrap gap-2">{opsi.map((o) => { const on = nilai.includes(o.v); return <button key={o.v} type="button" aria-pressed={on} onClick={() => onUbah(o.v)} className={cn("min-h-12 rounded-md border px-4 py-2 text-left text-base transition-colors", on ? "border-[hsl(var(--torch-gold))] bg-[hsl(var(--torch-gold))] font-medium text-[hsl(var(--ink-deep))]" : "border-white/25 text-white hover:border-white/60")}>{o.label}</button>; })}</div>;
}
/** Rantai orang yang sudah dilewati; titik terakhir milik pembaca, menyala sesudah ia mengerjakannya. */
function Barisan({ r, menyala }: { r: Rantai | undefined; menyala: boolean }) {
  const diam = useReducedMotion(), R = r?.r.slice(-5) ?? [];
  const lebih = (r?.t ?? 0) - R.length;
  return (
    <ol className="flex items-start gap-0" aria-label="Orang-orang yang dilewati obor ini">
      {[...R.map((x) => ({ n: x.n || T.tanpaNama, on: true, aku: false })), { n: T.aku, on: menyala, aku: true }].map((x, i, A) => (
        <li key={i} className="relative flex min-w-0 flex-1 flex-col items-center">
          {i > 0 && <span aria-hidden className={cn("absolute right-1/2 top-[13px] h-px w-full", x.on ? "bg-[hsl(var(--torch-gold))]" : "bg-white/25")} />}
          <motion.span aria-hidden className={cn("relative z-10 h-7 w-7 rounded-full border-2", x.on ? "border-[hsl(var(--torch-gold))] bg-[hsl(var(--torch-gold))]" : "border-white/40 bg-[hsl(var(--brand-navy))]")}
            initial={false} animate={x.aku && menyala && !diam ? { scale: [1, 1.5, 1], boxShadow: ["0 0 0px 0px hsl(var(--torch-gold) / 0)", "0 0 60px 24px hsl(var(--torch-gold) / .75)", "0 0 26px 8px hsl(var(--torch-gold) / .5)"] } : { boxShadow: x.on ? "0 0 18px 4px hsl(var(--torch-gold) / .35)" : "none" }} transition={{ duration: 1.4 }} />
          <span className={cn("mt-2 w-full truncate px-1 text-center text-sm", x.on ? "text-white" : "text-white/70")}>{i === 0 && lebih > 0 ? `+${lebih}, ${x.n}` : x.n}</span>
          <span className="sr-only">{A[i].on ? "menyala" : "belum menyala"}</span>
        </li>
      ))}
    </ol>
  );
}

export default function Obor() {
  const { hash } = useLocation(), navigate = useNavigate();
  const { user, loading } = useAuth(), uid = user?.id ?? null;
  const [K, setK] = useState<Kebaikan[] | null>(null);
  const [masuk, setMasuk] = useState<Rantai | undefined>();
  const [baru, setBaru] = useState(false);
  useEffect(() => { let hidup = true; if (hash.length > 8) void bukaRantai(hash).then((r) => { if (hidup && r) setMasuk(r); }); return () => { hidup = false; }; }, [hash]);
  useEffect(() => { if (loading) return; let hidup = true; void (async () => { if (uid) await selaraskanObor(uid); const x = await bacaObor(uid); if (hidup) setK(x); })(); return () => { hidup = false; }; }, [uid, loading]);
  const simpan = (k: Kebaikan) => { setK((a) => [k, ...(a ?? []).filter((x) => x.id !== k.id)]); void simpanObor(k, uid); };
  const [aktif, setAktif] = useState<string | null>(null);
  const jalan = K?.find((k) => !k.hasil), tuntas = aktif ? K?.find((k) => k.id === aktif) : undefined;
  // Obor yang baru diterima didahulukan, kecuali sudah pernah dikerjakan dari tautan yang sama.
  const sudahDari = masuk && K?.some((k) => k.dari?.id === masuk.id && k.dari.t === masuk.t);

  return (
    <div className="min-h-screen bg-[hsl(var(--brand-navy))] text-white">
      <header className="mx-auto max-w-[640px] px-5 py-5"><span className="inline-block rounded-md bg-white px-3 py-2"><Logo size="sm" linkTo="/" /></span></header>
      <main className="mx-auto max-w-[640px] px-5 pb-24">
        {K === null ? <p role="status">Memuat…</p>
          : tuntas?.hasil ? <Menyala key={tuntas.id} k={tuntas} K={K} simpan={simpan} uid={uid} onLagi={() => { setAktif(null); setBaru(true); }} onJalan={(k) => { try { localStorage.setItem(LS_BIBIT, bibit(k)); } catch { /* tetap dibuka */ } track("obor_ke_jalan", { value: k.berat }); navigate("/jalan-bakti"); }} />
          : jalan && !baru ? <Berjalan key={jalan.id} k={jalan} onGanti={() => setBaru(true)} onSelesai={(k) => { simpan(k); setAktif(k.id); }} />
          : <Memilih masuk={sudahDari ? undefined : masuk} ganti={jalan} K={K} onMulai={(k) => { simpan(k); setBaru(false); track("obor_mulai", { value: k.berat }); window.scrollTo(0, 0); }} onBuka={(id) => setAktif(id)} />}
      </main>
    </div>
  );
}
const H1 = ({ children }: { children: React.ReactNode }) => <h1 className="font-heading text-3xl font-semibold leading-tight tracking-tight md:text-4xl">{children}</h1>;
const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="font-heading text-xl font-semibold">{children}</h2>;
const emas = "bg-[hsl(var(--torch-gold))] text-[hsl(var(--ink-deep))] hover:bg-[hsl(var(--torch-gold))]/90";
const kotak = "border-white/25 bg-white/10 text-base text-white placeholder:text-white/60";

function Memilih({ masuk, ganti, K, onMulai, onBuka }: { masuk?: Rantai; ganti?: Kebaikan; K: Kebaikan[]; onMulai: (k: Kebaikan) => void; onBuka: (id: string) => void }) {
  const [mau, setMau] = useState(false), buka = mau || !masuk; // tautan terbaca sesudah layar pertama
  const [siapa, setSiapa] = useState(""), [lain, setLain] = useState("");
  const [berat, setBerat] = useState<IdBerat | "">(""), [aksi, setAksi] = useState(""), [sendiri, setSendiri] = useState("");
  const s = lain.trim() || siapa, a = sendiri.trim() || aksi, akhir = masuk?.r.at(-1), S = selesai(K);
  return (
    <div className="space-y-10">
      {masuk ? (
        <section className="space-y-7">
          <H1>{T.diterima(masuk.t)}</H1>
          <Barisan r={masuk} menyala={false} />
          {akhir && (akhir.a || akhir.p) && <div className="space-y-3">{akhir.a && <p className="text-lg leading-relaxed text-white/85">{akhir.n || T.tanpaNama}: {akhir.a[0].toLowerCase() + akhir.a.slice(1)}.</p>}
            {akhir.p && <blockquote><p className="font-heading text-2xl font-medium leading-snug">“{akhir.p}”</p><footer className="mt-2 text-white/75">{T.pesanDari(akhir.n)}</footer></blockquote>}</div>}
          <p className="text-lg">{T.giliran}</p>
          {!buka && <Button size="lg" className={emas} onClick={() => setMau(true)}>{T.mulai}</Button>}
        </section>
      ) : <section className="space-y-4"><H1>{T.judul}</H1><p className="text-lg leading-relaxed text-white/85">{T.pengantar}</p></section>}
      {buka && (
        <>
          <section className="space-y-4"><H2>{T.siapa}</H2>
            <Pilihan label={T.siapa} opsi={SIAPA.map((v) => ({ v, label: v }))} nilai={lain.trim() ? [] : [siapa]} onUbah={(v) => { setSiapa(v); setLain(""); }} />
            <Input aria-label={T.siapaLain} placeholder={T.siapaLain} maxLength={40} className={cn("h-12", kotak)} value={lain} onChange={(e) => setLain(e.target.value)} /></section>
          {s && <section className="space-y-4"><H2>{T.berat(s)}</H2>
            <Pilihan label={T.berat(s)} opsi={(Object.keys(BERAT) as IdBerat[]).map((v) => ({ v, label: BERAT[v].label }))} nilai={berat ? [berat] : []} onUbah={(v) => { setBerat(v); setAksi(""); }} />
            {berat === "sedih" && <p className="leading-relaxed text-white/85">{T.sedih} <Link to="/bila-tidak-baik-baik-saja" className="underline underline-offset-4">{T.sedihTombol}</Link></p>}</section>}
          {s && berat && <section className="space-y-4"><H2>{T.aksi}</H2>
            <Pilihan label={T.aksi} opsi={BERAT[berat].aksi.map((v) => ({ v, label: v }))} nilai={sendiri.trim() ? [] : [aksi]} onUbah={(v) => { setAksi(v); setSendiri(""); }} />
            <Input aria-label={T.aksiSendiri} placeholder={T.aksiSendiri} maxLength={140} className={cn("h-12", kotak)} value={sendiri} onChange={(e) => setSendiri(e.target.value)} />
            <Button size="lg" className={emas} disabled={!a} onClick={() => onMulai({ id: ganti?.id ?? idBaru(), d: hariIni(), siapa: s, berat, aksi: a, ...(masuk ? { dari: masuk } : ganti?.dari ? { dari: ganti.dari } : {}) })}>{T.berangkat}</Button></section>}
        </>
      )}
      {S.length > 0 && <section className="border-t border-white/20 pt-8"><H2>{T.riwayat}</H2><ul className="mt-4 divide-y divide-white/15">{S.slice(0, 20).map((k) => <li key={k.id}><button type="button" className="w-full py-3 text-left leading-relaxed underline-offset-4 hover:underline" onClick={() => onBuka(k.id)}>{T.untuk(k.siapa)}: {k.aksi[0].toLowerCase() + k.aksi.slice(1)}</button></li>)}</ul></section>}
    </div>
  );
}

function Berjalan({ k, onSelesai, onGanti }: { k: Kebaikan; onSelesai: (k: Kebaikan) => void; onGanti: () => void }) {
  const [h, setH] = useState<Hasil | "">(""), [buka, setBuka] = useState(false);
  const [cerita, setCerita] = useState(""), [alat, setAlat] = useState<string[]>([]);
  if (!buka) return (
    <div className="space-y-8">
      <p className="text-lg text-white/85">{T.sedang}</p>
      <div><p className="text-lg text-[hsl(var(--torch-gold))]">{T.untuk(k.siapa)}</p><H1>{k.aksi}</H1></div>
      <p className="text-lg leading-relaxed text-white/85">{T.tinggalkan}</p>
      <div className="flex flex-col gap-3 sm:flex-row"><Button size="lg" className={emas} onClick={() => setBuka(true)}>{T.sudah}</Button><Button size="lg" variant="ghost" className="text-white hover:bg-white/10 hover:text-white" onClick={onGanti}>{T.ganti}</Button></div>
    </div>
  );
  return (
    <div className="space-y-9">
      <div className="space-y-5"><H1>{T.bagaimana}</H1><Pilihan label={T.bagaimana} opsi={(Object.keys(T.hasil) as Hasil[]).map((v) => ({ v, label: T.hasil[v] }))} nilai={h ? [h] : []} onUbah={(v: Hasil) => setH(v)} /></div>
      {h && <>
        <div><label htmlFor="ob-cerita" className="font-heading text-xl font-semibold">{T.cerita[h]}</label><Textarea id="ob-cerita" rows={3} maxLength={400} className={cn("mt-3", kotak)} placeholder={T.ceritaContoh[h]} value={cerita} onChange={(e) => setCerita(e.target.value)} /></div>
        <div className="space-y-4"><H2>{T.pakai}</H2><Pilihan label={T.pakai} opsi={ALAT.map((v) => ({ v, label: v }))} nilai={alat} onUbah={(v) => setAlat((x) => (x.includes(v) ? x.filter((y) => y !== v) : [...x, v]))} /></div>
        <Button size="lg" className={emas} onClick={() => { track("obor_selesai", { value: h }); onSelesai({ ...k, hasil: h, selesai: hariIni(), ...(cerita.trim() ? { cerita: cerita.trim() } : {}), ...(alat.length ? { alat } : {}) }); window.scrollTo(0, 0); }}>{T.simpan}</Button>
      </>}
    </div>
  );
}

function Menyala({ k, K, simpan, uid, onLagi, onJalan }: { k: Kebaikan; K: Kebaikan[]; simpan: (k: Kebaikan) => void; uid: string | null; onLagi: () => void; onJalan: (k: Kebaikan) => void }) {
  const [pesan, setPesan] = useState(""), [nama, setNama] = useState(() => { try { return localStorage.getItem("sulu_obor_nama") ?? ""; } catch { return ""; } });
  const [sebut, setSebut] = useState(true), [kabar, setKabar] = useState("");
  const B = useMemo(() => benang(K), [K]);
  const tertekan = periksaDistress(`${k.cerita ?? ""} ${pesan}`);
  const kirim = () => {
    if (!pesan.trim()) { setKabar(T.perluPesan); document.getElementById("ob-pesan")?.focus(); return; }
    // Jendela dibuka lebih dulu supaya tidak ditahan peramban, karena tautannya disusun sesudahnya.
    const j = window.open("", "_blank");
    try { localStorage.setItem("sulu_obor_nama", nama.trim()); } catch { /* abaikan */ }
    void kemasRantai(sambung(k.dari, { n: nama.trim().split(/\s+/)[0] ?? "", a: sebut ? k.aksi : "", p: pesan.trim() })).then((x) => {
      const u = waBagi(pesanWa(pesan.trim(), alamatBagi("/obor", x)));
      if (j) { j.opener = null; j.location.href = u; } else window.location.href = u;
      simpan({ ...k, diteruskan: (k.diteruskan ?? 0) + 1 }); setKabar(T.terkirim); track("obor_diteruskan", { value: String((k.dari?.t ?? 0) + 1) });
    });
  };
  return (
    <div className="space-y-12">
      <section className="space-y-8 pt-2"><Barisan r={k.dari} menyala /><div className="space-y-4"><H1>{T.nyala[k.hasil!]}</H1>{Boolean(k.alat?.length) && <p className="text-xl leading-relaxed">{T.punya(k.alat!.join(", ").toLowerCase())}</p>}{k.cerita && <p className="text-lg leading-relaxed text-white/85">“{k.cerita}”</p>}</div></section>
      {tertekan.cocok && <RujukanDistress tingkat={tertekan.tingkat ?? "tanda_berat"} />}
      <section className="space-y-5 border-t border-white/20 pt-8"><H2>{T.teruskan}</H2><p className="leading-relaxed text-white/85">{T.teruskanAjak}</p>
        <Textarea id="ob-pesan" aria-label={T.teruskanAjak} rows={2} maxLength={240} className={kotak} placeholder={T.teruskanContoh} value={pesan} onChange={(e) => { setPesan(e.target.value); setKabar(""); }} />
        <Input aria-label={T.nama} placeholder={T.nama} maxLength={30} className={cn("h-12", kotak)} value={nama} onChange={(e) => setNama(e.target.value)} />
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-[hsl(var(--torch-gold))]" checked={sebut} onChange={(e) => setSebut(e.target.checked)} /><span>{T.sebut}: “{k.aksi}”</span></label>
        <p className="text-sm text-white/75">{T.sebutCatatan}</p>
        <Button size="lg" className={emas} onClick={kirim}><MessageCircle className="mr-2 h-4 w-4" aria-hidden />{T.kirim}</Button><p role="status" className="min-h-6">{kabar}</p></section>
      <section className="space-y-5 border-t border-white/20 pt-8">
        {B.length > 0 && <div className="space-y-2 pb-3"><H2>{T.benang}</H2>{B.map((x) => <p key={x} className="text-lg leading-relaxed">{x}</p>)}</div>}
        {k.berat !== "tanya" && <><H2>{T.orangLain}</H2><Pilihan label={T.orangLain} opsi={(Object.keys(T.banyak) as Array<keyof typeof T.banyak>).map((v) => ({ v, label: T.banyak[v] }))} nilai={k.banyak ? [k.banyak] : []} onUbah={(v) => simpan({ ...k, banyak: v })} />
          {k.banyak && <p className="text-lg leading-relaxed text-white/85">{k.banyak === "satu" ? T.jalanSatu : T.jalanAjak}</p>}</>}
        <div className="flex flex-col gap-3 sm:flex-row">
          {k.banyak && k.banyak !== "satu" && <Button size="lg" className={emas} onClick={() => onJalan(k)}>{T.jalan}</Button>}
          <Button size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white" onClick={onLagi}>{T.lagi}</Button>
        </div>
        {!uid && <p className="text-white/80">{T.masukIsi} <Link to="/login" className="underline underline-offset-4">{T.masuk}</Link></p>}
      </section>
    </div>
  );
}

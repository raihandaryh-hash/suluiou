// Obor: satu orang, satu hal yang diringankan, lalu diteruskan. Tanpa akun, sedikit menulis.
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import RujukanDistress from "@/components/RujukanDistress";
import { useAuth } from "@/hooks/useAuth";
import { ALAT, BERAT, SIAPA, TEKS_OBOR as T, type IdBerat } from "@/data/oborContent";
import { TEKS_KISAH } from "@/data/kisahContent";
import { alamatBagi } from "@/lib/alamat";
import { periksaDistress } from "@/lib/distress";
import { hariIni } from "@/lib/penanggalan";
import { idBaru } from "@/lib/lingkar";
import { bacaObor, benang, bibit, bukaRantai, kemasRantai, LS_BIBIT, pesanWa, sambung, selaraskanObor, selesai, simpanObor, hapusObor, sudahDikerjakan, type Hasil, type Kebaikan, type Rantai } from "@/lib/obor";
import { TEKS_CAHAYA } from "@/data/cahayaContent";
import { LS_AWAL_OBOR } from "@/lib/seratus";
import { track } from "@/lib/track";
import { waBagi } from "@/components/pendamping/bagian";
import { H1, H2, kedua, kotak, Pilihan, Ruang, senyap, utama } from "@/components/pendamping/buku";

/** Rantai orang yang sudah dilewati; titik terakhir milik pembaca, menyala sesudah ia mengerjakannya. */
function Barisan({ r, menyala }: { r: Rantai | undefined; menyala: boolean }) {
  const diam = useReducedMotion(), R = r?.r.slice(-5) ?? [];
  const lebih = (r?.t ?? 0) - R.length;
  return (
    <ol className="flex items-start gap-0" aria-label="Orang-orang yang dilewati obor ini">
      {[...R.map((x) => ({ n: x.n || T.tanpaNama, on: true, aku: false })), { n: T.aku, on: menyala, aku: true }].map((x, i, A) => (
        <li key={i} className="relative flex min-w-0 flex-1 flex-col items-center">
          {i > 0 && <span aria-hidden className={cn("absolute right-1/2 top-[13px] h-[3px] w-full", x.on ? "bg-[hsl(var(--brand-navy))]" : "bg-[hsl(var(--garis))]")} />}
          <motion.span aria-hidden className={cn("relative z-10 h-7 w-7 rounded-full border-[3px]", x.on ? "border-[hsl(var(--brand-navy))] bg-[hsl(var(--torch-gold))]" : "border-dashed border-[hsl(var(--brand-navy))]/50 bg-white")}
            initial={false} animate={x.aku && menyala && !diam ? { scale: [0.6, 1.35, 1] } : {}} transition={{ duration: 0.7 }} />
          <span className={cn("mt-2 w-full truncate px-1 text-center text-sm", x.on ? "font-semibold" : "text-[hsl(var(--ink-deep))]/80")}>{i === 0 && lebih > 0 ? `+${lebih}, ${x.n}` : x.n}</span>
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
    <Ruang>
        {K === null ? <p role="status">Memuat…</p>
          : tuntas?.hasil ? <Menyala key={tuntas.id} k={tuntas} K={K} simpan={simpan} onHapus={(id) => { setK((a) => (a ?? []).filter((x) => x.id !== id)); setAktif(null); void hapusObor(id, uid); }} uid={uid} onLagi={() => { setAktif(null); setBaru(true); }} onJalan={(k) => { try { localStorage.setItem(LS_BIBIT, bibit(k)); } catch { /* tetap dibuka */ } track("obor_ke_jalan", { value: k.berat }); navigate("/jalan-bakti"); }} />
          : jalan && !baru ? <Berjalan key={jalan.id} k={jalan} onGanti={() => setBaru(true)} onSelesai={(k) => { simpan(k); setAktif(k.id); }} />
          : <Memilih masuk={sudahDari ? undefined : masuk} ganti={jalan} K={K} onMulai={(k) => { simpan(k); setBaru(false); track("obor_mulai", { value: k.berat }); window.scrollTo(0, 0); }} onBuka={(id) => setAktif(id)} />}
    </Ruang>
  );
}
function Memilih({ masuk, ganti, K, onMulai, onBuka }: { masuk?: Rantai; ganti?: Kebaikan; K: Kebaikan[]; onMulai: (k: Kebaikan) => void; onBuka: (id: string) => void }) {
  const [awal] = useState(() => { try { const x = JSON.parse(localStorage.getItem(LS_AWAL_OBOR) ?? "null") as { berat: IdBerat; aksi: string } | null; return x && x.berat in BERAT ? x : null; } catch { return null; } });
  const [mau, setMau] = useState(false), buka = mau || !masuk; // tautan terbaca sesudah layar pertama
  const [siapa, setSiapa] = useState(""), [lain, setLain] = useState("");
  const [berat, setBerat] = useState<IdBerat | "">(awal?.berat ?? ""), [aksi, setAksi] = useState(""), [sendiri, setSendiri] = useState(awal?.aksi ?? "");
  const s = lain.trim() || siapa, a = sendiri.trim() || aksi, akhir = masuk?.r.at(-1), S = selesai(K);
  return (
    <div className="space-y-10">
      {masuk ? (
        <section className="space-y-7">
          <H1>{T.diterima(masuk.t)}</H1>
          <Barisan r={masuk} menyala={false} />
          {akhir && (akhir.a || akhir.p) && <div className="space-y-3">{akhir.a && <p className="text-lg leading-relaxed text-[hsl(var(--ink-deep))]/80">{akhir.n || T.tanpaNama}: {akhir.a[0].toLowerCase() + akhir.a.slice(1)}.</p>}
            {akhir.p && <blockquote><p className="font-tegas text-2xl font-medium leading-snug"><span className="font-tulis text-3xl leading-snug text-[hsl(var(--pena))]">{akhir.p}</span></p><footer className="mt-2 text-[hsl(var(--ink-deep))]/80">{T.pesanDari(akhir.n)}</footer></blockquote>}</div>}
          <p className="text-lg">{T.giliran}</p>
          {!buka && <Button size="lg" className={utama} onClick={() => setMau(true)}>{T.mulai}</Button>}
        </section>
      ) : <section className="space-y-4"><H1>{T.judul}</H1><p className="text-lg leading-relaxed text-[hsl(var(--ink-deep))]/80">{T.pengantar}</p></section>}
      {buka && (
        <>
          <section className="space-y-4"><H2>{T.siapa}</H2>
            <Pilihan label={T.siapa} opsi={SIAPA.map((v) => ({ v, label: v }))} nilai={lain.trim() ? [] : [siapa]} onUbah={(v) => { setSiapa(v); setLain(""); }} />
            <Input aria-label={T.siapaLain} placeholder={T.siapaLain} maxLength={40} className={cn("h-12", kotak)} value={lain} onChange={(e) => setLain(e.target.value)} /></section>
          {s && <section className="space-y-4"><H2>{T.berat(s)}</H2>
            <Pilihan label={T.berat(s)} opsi={(Object.keys(BERAT) as IdBerat[]).map((v) => ({ v, label: BERAT[v].label }))} nilai={berat ? [berat] : []} onUbah={(v) => { setBerat(v); setAksi(""); }} />
            {berat === "sedih" && <p className="leading-relaxed text-[hsl(var(--ink-deep))]/80">{T.sedih} <Link to="/bila-tidak-baik-baik-saja" className="underline underline-offset-4">{T.sedihTombol}</Link></p>}</section>}
          {s && berat && <section className="space-y-4"><H2>{T.aksi}</H2>
            <Pilihan label={T.aksi} opsi={BERAT[berat].aksi.map((v) => ({ v, label: v }))} nilai={sendiri.trim() ? [] : [aksi]} onUbah={(v) => { setAksi(v); setSendiri(""); }} />
            <Input aria-label={T.aksiSendiri} placeholder={T.aksiSendiri} maxLength={200} className={cn("h-12", kotak)} value={sendiri} onChange={(e) => setSendiri(e.target.value)} />
            <Button size="lg" className={utama} disabled={!a} onClick={() => { try { localStorage.removeItem(LS_AWAL_OBOR); } catch { /* abaikan */ } onMulai({ id: ganti?.id ?? idBaru(), d: hariIni(), siapa: s, berat, aksi: a, ...(masuk ? { dari: masuk } : ganti?.dari ? { dari: ganti.dari } : {}) }); }}>{T.berangkat}</Button></section>}
        </>
      )}
      {S.length > 0 && <section className="border-t border-[hsl(var(--garis))] pt-8"><H2>{T.riwayat}</H2><ul className="mt-4 divide-y divide-[hsl(var(--garis))]">{S.slice(0, 20).map((k) => <li key={k.id}><button type="button" className="w-full py-3 text-left leading-relaxed underline-offset-4 hover:underline" onClick={() => onBuka(k.id)}>{T.untuk(k.siapa)}: {sudahDikerjakan(k.aksi).replace(/^./, (h) => h.toLowerCase())}</button></li>)}</ul></section>}
    </div>
  );
}

function Berjalan({ k, onSelesai, onGanti }: { k: Kebaikan; onSelesai: (k: Kebaikan) => void; onGanti: () => void }) {
  const [h, setH] = useState<Hasil | "">(""), [buka, setBuka] = useState(false);
  const [cerita, setCerita] = useState(""), [alat, setAlat] = useState<string[]>([]);
  if (!buka) return (
    <div className="space-y-8">
      <p className="text-lg text-[hsl(var(--ink-deep))]/80">{T.sedang}</p>
      <div><p className="text-lg text-[hsl(var(--brand-navy))]">{T.untuk(k.siapa)}</p><H1>{k.aksi}</H1></div>
      <p className="text-lg leading-relaxed text-[hsl(var(--ink-deep))]/80">{T.tinggalkan}</p>
      <div className="flex flex-col gap-3 sm:flex-row"><Button size="lg" className={utama} onClick={() => setBuka(true)}>{T.sudah}</Button><Button size="lg" variant="ghost" className={senyap} onClick={onGanti}>{T.ganti}</Button></div>
    </div>
  );
  return (
    <div className="space-y-9">
      <div className="space-y-5"><H1>{T.bagaimana}</H1><Pilihan label={T.bagaimana} opsi={(Object.keys(T.hasil) as Hasil[]).map((v) => ({ v, label: T.hasil[v] }))} nilai={h ? [h] : []} onUbah={(v: Hasil) => setH(v)} /></div>
      {h && <>
        <div><label htmlFor="ob-cerita" className="font-tegas text-xl font-semibold">{T.cerita[h]}</label><Textarea id="ob-cerita" rows={3} maxLength={400} className={cn("mt-3", kotak)} placeholder={T.ceritaContoh[h]} value={cerita} onChange={(e) => setCerita(e.target.value)} /></div>
        <div className="space-y-4"><H2>{T.pakai}</H2><Pilihan label={T.pakai} opsi={ALAT.map((v) => ({ v, label: v }))} nilai={alat} onUbah={(v) => setAlat((x) => (x.includes(v) ? x.filter((y) => y !== v) : [...x, v]))} /></div>
        <Button size="lg" className={utama} onClick={() => { track("obor_selesai", { value: h }); onSelesai({ ...k, hasil: h, selesai: hariIni(), ...(cerita.trim() ? { cerita: cerita.trim() } : {}), ...(alat.length ? { alat } : {}) }); window.scrollTo(0, 0); }}>{T.simpan}</Button>
      </>}
    </div>
  );
}

function Menyala({ k, K, simpan, onHapus, uid, onLagi, onJalan }: { k: Kebaikan; K: Kebaikan[]; simpan: (k: Kebaikan) => void; onHapus: (id: string) => void; uid: string | null; onLagi: () => void; onJalan: (k: Kebaikan) => void }) {
  const [pesan, setPesan] = useState(""), [nama, setNama] = useState(() => { try { return localStorage.getItem("sulu_obor_nama") ?? ""; } catch { return ""; } });
  const [sebut, setSebut] = useState(true), [kabar, setKabar] = useState("");
  const B = useMemo(() => benang(K), [K]);
  const tertekan = periksaDistress(`${k.cerita ?? ""} ${pesan}`);
  const kirim = () => {
    // Jendela dibuka lebih dulu supaya tidak ditahan peramban, karena tautannya disusun sesudahnya.
    const j = window.open("", "_blank");
    try { localStorage.setItem("sulu_obor_nama", nama.trim()); } catch { /* abaikan */ }
    void kemasRantai(sambung(k.dari, { n: nama.trim().split(/\s+/)[0] ?? "", a: sebut ? sudahDikerjakan(k.aksi) : "", p: pesan.trim() })).then((x) => {
      const u = waBagi(pesanWa(pesan.trim(), alamatBagi("/obor", x)));
      if (j) { j.opener = null; j.location.href = u; } else window.location.href = u;
      simpan({ ...k, diteruskan: (k.diteruskan ?? 0) + 1 }); setKabar(T.terkirim); track("obor_diteruskan", { value: String((k.dari?.t ?? 0) + 1) });
    });
  };
  return (
    <div className="space-y-12">
      <section className="space-y-8 pt-2"><Barisan r={k.dari} menyala /><div className="space-y-4"><H1>{T.nyala[k.hasil!]}</H1>{Boolean(k.alat?.length) && <p className="text-xl leading-relaxed">{T.punya(k.alat!.join(", ").toLowerCase())}</p>}{k.cerita && <p className="text-lg leading-relaxed text-[hsl(var(--ink-deep))]/80"><span className="font-tulis text-xl text-[hsl(var(--pena))]">{k.cerita}</span></p>}</div></section>
      {tertekan.cocok && <RujukanDistress tingkat={tertekan.tingkat ?? "tanda_berat"} />}
      <section className="space-y-5 border-t border-[hsl(var(--garis))] pt-8"><H2>{T.teruskan}</H2><p className="leading-relaxed text-[hsl(var(--ink-deep))]/80">{T.teruskanAjak}</p>
        <Textarea id="ob-pesan" aria-label={T.teruskanAjak} rows={2} maxLength={240} className={kotak} placeholder={T.teruskanContoh} value={pesan} onChange={(e) => { setPesan(e.target.value); setKabar(""); }} />
        <Input aria-label={T.nama} placeholder={T.nama} maxLength={30} className={cn("h-12", kotak)} value={nama} onChange={(e) => setNama(e.target.value)} />
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-[hsl(var(--brand-navy))]" checked={sebut} onChange={(e) => setSebut(e.target.checked)} /><span>{T.sebut}: “{sudahDikerjakan(k.aksi)}”</span></label>
        <p className="text-sm text-[hsl(var(--ink-deep))]/80">{T.sebutCatatan}</p>
        <Button size="lg" className={utama} onClick={kirim}><MessageCircle className="mr-2 h-4 w-4" aria-hidden />{T.kirim}</Button><p role="status" className="min-h-6">{kabar}</p></section>
      <section className="space-y-5 border-t border-[hsl(var(--garis))] pt-8">
        {B.length > 0 && <div className="space-y-2 pb-3"><H2>{T.benang}</H2>{B.map((x) => <p key={x} className="text-lg leading-relaxed">{x}</p>)}</div>}
        {k.berat !== "tanya" && <><H2>{T.orangLain}</H2><Pilihan label={T.orangLain} opsi={(Object.keys(T.banyak) as Array<keyof typeof T.banyak>).map((v) => ({ v, label: T.banyak[v] }))} nilai={k.banyak ? [k.banyak] : []} onUbah={(v) => simpan({ ...k, banyak: v })} />
          {k.banyak && <p className="text-lg leading-relaxed text-[hsl(var(--ink-deep))]/80">{k.banyak === "satu" ? T.jalanSatu : T.jalanAjak}</p>}</>}
        <div className="flex flex-col gap-3 sm:flex-row">
          {k.banyak && k.banyak !== "satu" && <Button size="lg" className={utama} onClick={() => onJalan(k)}>{T.jalan}</Button>}
          <Button size="lg" variant="outline" className={kedua} onClick={onLagi}>{T.lagi}</Button>
          {k.hasil !== "belum" && !tertekan.cocok && <Button asChild size="lg" variant="outline" className={kedua}><Link to={`/cahaya?j=obor&a=${k.berat}`}>{TEKS_CAHAYA.tombol}</Link></Button>}
          <Button asChild size="lg" variant="ghost" className={senyap}><Link to="/kisah">{TEKS_KISAH.dariObor}</Link></Button>
        </div>
        <Button variant="ghost" className={senyap} onClick={() => onHapus(k.id)}>{T.hapus}</Button>
        {!uid && <p className="text-[hsl(var(--ink-deep))]/80">{T.masukIsi} <Link to="/login" className="underline underline-offset-4">{T.masuk}</Link></p>}
      </section>
    </div>
  );
}

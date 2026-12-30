// Lembar siswa yang dibuka orang tua, Guru BK, atau orang lain yang ia percaya, beserta tempat menjawabnya.
// Tanpa akun dan tanpa server: isinya ada di dalam tautan (src/lib/lingkar.ts).
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Copy, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { alurBakti } from "@/data/alurBaktiContent";
import { BANTUAN, KHAWATIR, SIFAT, TEKS_CERMIN as C, TEKS_LINGKAR as T, type IdKhawatir } from "@/data/pendampingContent";
import { TEKS_TANGGA } from "@/data/tanggaContent";
import { BagianLembar, Bukti, Jalan, Tulisan } from "@/components/pendamping/Lembar";
import { alamatBagi } from "@/lib/alamat";
import { yangDigali } from "@/lib/bahanBK";
import { hariIni } from "@/lib/penanggalan";
import { bacaBuku, buka, idBaru, kemas, tulisBuku, type Jawaban, type KirimanLembar, type Sikap } from "@/lib/lingkar";
import { track } from "@/lib/track";
import { Bingkai, Judul, Pilih, useSalin, waBagi } from "@/components/pendamping/bagian";

const ganti = <V,>(a: V[], v: V) => (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]);

export default function LembarDibaca() {
  const { hash } = useLocation();
  const [k, setK] = useState<KirimanLembar | null | undefined>(undefined);
  useEffect(() => { let hidup = true; void buka(hash).then((x) => { if (hidup) setK(x?.j === "lembar" ? x : null); }); return () => { hidup = false; }; }, [hash]);
  if (k === undefined) return <Bingkai><p role="status" className="text-muted-foreground">Membuka lembar…</p></Bingkai>;
  if (!k) return <Bingkai><Judul>{T.rusak}</Judul><Button asChild variant="outline"><Link to="/">{T.rusakLembar}</Link></Button></Bingkai>;
  return k.m ? <Cermin key={k.id} k={k} /> : <Baca key={k.id} k={k} />;
}

/** Orang terdekat menyebut kelebihan yang ia lihat; jawabannya menjadi bekal siswa. */
function Cermin({ k }: { k: KirimanLembar }) {
  const [a, setA] = useState<string[]>([]);
  const [cerita, setCerita] = useState("");
  const [n, setN] = useState("");
  const [kabar, setKabar] = useState("");
  const [id] = useState(idBaru);
  const salin = useSalin(T.tersalin, T.gagalSalin);
  const kirim = async (cara: "wa" | "salin") => {
    if (!a.length && !cerita.trim()) { setKabar(C.perlu); return; }
    const jendela = cara === "wa" ? window.open("", "_blank") : null;
    const url = alamatBagi("/jawaban", await kemas({ v: 1, j: "jawab", m: 1, id, ke: k.id, u: "lain", n: n.trim(), s: "dukung", d: hariIni(), a, ...(cerita.trim() ? { k: cerita.trim() } : {}) }));
    const t = `${C.jawab("aku")}: ${a.join(", ").toLowerCase()}${a.length ? "." : ""}${cerita.trim() ? `\n\n${cerita.trim()}` : ""}\n\n${C.simpan}\n${url}`;
    track("cermin_dijawab", { method: cara });
    if (cara === "salin") { await salin(t); return; }
    if (jendela) { jendela.opener = null; jendela.location.href = waBagi(t); } else window.location.href = waBagi(t);
    setKabar(T.terkirim);
  };
  return (
    <Bingkai>
      <Judul sub={C.pengantar}>{C.judul(k.n)}</Judul>
      <div className="space-y-8">
        <div className="space-y-3"><h2 className="font-semibold">{C.pilih}</h2><Pilih label={C.pilih} opsi={SIFAT.map((v) => ({ v, label: v }))} nilai={a} onUbah={(v) => { setA((x) => ganti(x, v)); setKabar(""); }} /></div>
        <div><label htmlFor="cm-cerita" className="font-semibold">{C.cerita}</label><Textarea id="cm-cerita" className="mt-2 bg-white text-base" rows={3} placeholder={C.ceritaContoh} value={cerita} onChange={(e) => setCerita(e.target.value)} /></div>
        <div><label htmlFor="cm-nama" className="font-semibold">{T.namaOrtu}</label><Input id="cm-nama" className="mt-2 h-11 bg-white text-base" maxLength={60} placeholder="Misal: Bibi, Pak Ahmad" value={n} onChange={(e) => setN(e.target.value)} /></div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button size="lg" onClick={() => void kirim("wa")}><MessageCircle className="mr-2 h-4 w-4" aria-hidden />{T.kirim}</Button>
          <Button size="lg" variant="outline" onClick={() => void kirim("salin")}><Copy className="mr-2 h-4 w-4" aria-hidden />{T.salin}</Button>
        </div>
        <p role="status" className="min-h-6 text-[15px]">{kabar}</p>
      </div>
    </Bingkai>
  );
}

function Baca({ k }: { k: KirimanLembar }) {
  const bk = k.u === "bk", ortu = k.u === "ortu";
  const lama = useMemo(() => (bk ? bacaBuku().siswa.find((s) => s.k.id === k.id) : undefined), [bk, k.id]);
  const [s, setS] = useState<Sikap | "">(lama?.jawab?.s ?? "");
  const [kekuatan, setKekuatan] = useState(lama?.jawab?.k ?? "");
  const [w, setW] = useState<IdKhawatir[]>(lama?.jawab?.w ?? []);
  const [q, setQ] = useState<string[]>(lama?.jawab?.q ?? []);
  const [tanya, setTanya] = useState("");
  const [b, setB] = useState<string[]>(lama?.jawab?.b ?? []);
  const [c, setC] = useState(lama?.jawab?.c ?? "");
  const [kp, setKp] = useState(lama?.jawab?.kp ?? "");
  const [n, setN] = useState(lama?.jawab?.n ?? (bk ? bacaBuku().nama : ""));
  const [kabar, setKabar] = useState("");
  const [tersimpan, setTersimpan] = useState(Boolean(lama));
  const salin = useSalin(T.tersalin, T.gagalSalin);

  const saran = bk ? yangDigali(k) : w.map((i) => KHAWATIR[i].tanya);
  const susun = (): Jawaban => {
    const semua = [...new Set([...q, ...(tanya.trim() ? [tanya.trim()] : [])])];
    return { v: 1, j: "jawab", id: lama?.jawab?.id ?? idJawab, ke: k.id, u: k.u, n: n.trim(), s: s || "tanya", d: hariIni(), ...(kekuatan.trim() ? { k: kekuatan.trim() } : {}), ...(w.length && s === "khawatir" ? { w } : {}), ...(semua.length ? { q: semua } : {}), ...(b.length ? { b } : {}), ...(c.trim() ? { c: c.trim() } : {}), ...(kp ? { kp } : {}) };
  };
  const [idJawab] = useState(idBaru);
  const simpanBk = (j?: Jawaban) => {
    const buku = bacaBuku(), ada = buku.siswa.find((x) => x.k.id === k.id);
    const baris = { kabar: [], diterima: hariIni(), ...ada, k, ...(j ? { jawab: j } : {}) };
    const ok = tulisBuku({ ...buku, nama: buku.nama || n.trim(), siswa: [baris, ...buku.siswa.filter((x) => x.k.id !== k.id)] });
    setTersimpan(ok);
    return ok;
  };
  const pesan = async (): Promise<string> => {
    const j = susun(), url = alamatBagi("/jawaban", await kemas(j));
    const baris = [T.pesanJawab(k.n, j.n), T.sikapSiswa[j.s], j.w?.length ? `${T.pesanKhawatir}: ${j.w.map((x) => KHAWATIR[x].label.toLowerCase()).join(", ")}.` : "", j.k, j.q?.length ? j.q.map((x) => `• ${x}`).join("\n") : "", j.b?.length ? `${T.pesanBantu}: ${j.b.join(", ").toLowerCase()}.` : "", j.c, j.kp ? `${T.janji}: ${j.kp.toLowerCase()}.` : ""].filter(Boolean);
    if (bk) simpanBk(j);
    return `${baris.join("\n\n")}\n\n${T.pesanKeSiswa}\n${url}`;
  };
  const kirim = async (cara: "wa" | "salin") => {
    if (!s) { setKabar(T.pilihDulu); document.getElementById("lb-sikap")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    // Jendela dibuka lebih dulu supaya tidak ditahan peramban, karena tautannya disusun sesudahnya.
    const jendela = cara === "wa" ? window.open("", "_blank") : null;
    const t = await pesan();
    track("lembar_dijawab", { persona: k.u, method: cara });
    if (cara === "salin") { await salin(t); return; }
    if (jendela) { jendela.opener = null; jendela.location.href = waBagi(t); } else window.location.href = waBagi(t);
    setKabar(T.terkirim);
  };
  const isi = alurBakti.lembar.bagian.filter(([x]) => k.l[x]?.trim());

  return (
    <Bingkai>
      <Judul sub={T.pengantar[k.u]}>{ortu ? T.dari(k.n) : T.dariUmum(k.n)}</Judul>
      <article className="overflow-hidden rounded-[28px] border-[2.5px] border-[#22304a] bg-white text-[#22304a]">
        {k.i && <header className="bg-[#ffc22e] px-5 py-7 md:px-10 md:py-9"><p className="text-lg font-semibold">{T.tentangku}</p><h2 className="mt-2 font-tulis !text-[1.9rem] !font-bold !leading-[1.15] md:!text-[2.6rem]">{k.i}</h2></header>}
        <div className="space-y-6 px-5 py-7 md:px-10">
          {Boolean(k.y?.length) && <Bukti judul={T.sudahDikerjakan} isi={k.y!} />}
          {isi.map(([x, judul]) => <BagianLembar key={x} judul={judul}><Tulisan isi={k.l[x]!} /></BagianLembar>)}
          {Boolean(k.p?.length) && <BagianLembar judul={TEKS_TANGGA.lembarJudul}><Jalan isi={k.p!.filter((x) => x.includes(": "))} /></BagianLembar>}
          {Boolean(k.o?.length) && <BagianLembar judul={T.kataOrang}><Tulisan isi={k.o!.join(", ")} /></BagianLembar>}
          {k.t && <BagianLembar judul={T.bicara}><Tulisan isi={k.t} /></BagianLembar>}
        </div>
      </article>
      <p className="mt-3 text-sm text-muted-foreground">{T.catatanAman}</p>

      <section className="mt-12" aria-labelledby="lb-jawab">
        <h2 id="lb-jawab" className="font-heading text-xl font-semibold text-[hsl(var(--ink-deep))]">{T.jawab(k.n)}</h2>
        <p className="mt-1 text-[15px] text-muted-foreground">{T.jawabAjak}</p>
        <div className="mt-6 space-y-8">
          <div id="lb-sikap"><Pilih label={T.jawab(k.n)} opsi={(Object.keys(T.sikap) as Sikap[]).map((v) => ({ v, label: T.sikap[v] }))} nilai={s ? [s] : []} onUbah={(v) => { setS(v); setKabar(""); }} /></div>
          {s === "khawatir" && !bk && (
            <div className="space-y-3"><h3 className="font-semibold">{T.khawatir}</h3>
              <Pilih label={T.khawatir} opsi={(Object.keys(KHAWATIR) as IdKhawatir[]).map((v) => ({ v, label: KHAWATIR[v].label }))} nilai={w} onUbah={(v) => setW((a) => ganti(a, v))} /></div>
          )}
          {s && (
            <>
              <div><label htmlFor="lb-kuat" className="font-semibold">{T.kekuatan}</label>
                <Textarea id="lb-kuat" className="mt-2 bg-white text-base" rows={2} placeholder={T.kekuatanContoh} value={kekuatan} onChange={(e) => setKekuatan(e.target.value)} /></div>
              {(s !== "dukung" || bk) && (
                <div className="space-y-3"><h3 className="font-semibold">{bk ? T.gali : T.tanyakan}</h3>
                  {saran.length > 0 && <Pilih label={T.tanyakan} opsi={saran.map((v) => ({ v, label: v }))} nilai={q} onUbah={(v) => setQ((a) => ganti(a, v))} />}
                  <Textarea aria-label={T.tanyakan} className="bg-white text-base" rows={2} value={tanya} onChange={(e) => setTanya(e.target.value)} /></div>
              )}
              <div className="space-y-3"><h3 className="font-semibold">{T.bantu}</h3>
                <Pilih label={T.bantu} opsi={BANTUAN[k.u].map((v) => ({ v, label: v }))} nilai={b} onUbah={(v) => setB((a) => ganti(a, v))} /></div>
              <div className="space-y-3"><h3 className="font-semibold">{T.kapan}</h3>
                <Pilih label={T.kapan} opsi={T.kapanPilihan.map((v) => ({ v, label: v }))} nilai={[kp]} onUbah={(v) => setKp(v === kp ? "" : v)} /></div>
              <div><label htmlFor="lb-pesan" className="font-semibold">{T.catatan}</label>
                <Textarea id="lb-pesan" className="mt-2 bg-white text-base" rows={3} value={c} onChange={(e) => setC(e.target.value)} /></div>
              <div><label htmlFor="lb-nama" className="font-semibold">{ortu ? T.namaOrtu : T.namaLain}</label>
                <Input id="lb-nama" className="mt-2 h-11 bg-white text-base" maxLength={60} placeholder={T.namaContoh[k.u]} value={n} onChange={(e) => setN(e.target.value)} /></div>
            </>
          )}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={() => void kirim("wa")}><MessageCircle className="mr-2 h-4 w-4" aria-hidden />{T.kirim}</Button>
            <Button size="lg" variant="outline" onClick={() => void kirim("salin")}><Copy className="mr-2 h-4 w-4" aria-hidden />{T.salin}</Button>
          </div>
          <p role="status" className="min-h-6 text-[15px] text-[hsl(var(--ink-deep))]">{kabar}</p>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-6 text-[15px]">
        {bk && (tersimpan ? <span className="text-muted-foreground">{T.sudahBk}</span> : <button type="button" className="font-medium text-primary underline underline-offset-4" onClick={() => simpanBk()}>{T.simpanBk}</button>)}
        {bk ? <Link to="/guru-bk#siswa" className="font-medium text-primary underline underline-offset-4">{T.bukaBk}</Link> : <Link to="/orang-tua#bicara" className="font-medium text-primary underline underline-offset-4">{T.sesudahOrtu}</Link>}
      </div>
    </Bingkai>
  );
}

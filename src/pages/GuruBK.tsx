// Ruang Guru BK: kegiatan yang pas untuk saat ini, layar kelas, laporan otomatis, siswa yang membagikan lembarnya,
// tema yang mereka lihat, dan panduan bicara. Catatannya tinggal di perangkat guru (src/lib/lingkar.ts).
import { TEKS_TUMBUH as TU } from "@/data/tumbuhContent";
import { EmpatBk } from "@/components/pendamping/EmpatBk";
import { KAHFI, TEKS_TEDUH } from "@/data/teduhContent";
import { TEKS_TANGGA } from "@/data/tanggaContent";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Copy, MessageCircle, Presentation, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { BATAS, DASAR, LAIN, TEKS_GURU as T, TEKS_LINGKAR, TEMA } from "@/data/pendampingContent";
import { alamatSitus } from "@/lib/alamat";
import { TEKS_OBOR } from "@/data/oborContent";
import { TEKS_PANGGIL as TP } from "@/data/kisahContent";
import { TEKS_TIRAI as TT } from "@/data/tiraiContent";
import { KAKAK as TKK } from "@/data/kakakContent";
import { KAL, hariIni } from "@/lib/penanggalan";
import { hitungTema, kelasPas, KELAS, laporKegiatan, laporSemester, layanan, lembarSiswa, momenKini, programSetahun, punyaLayanan, rancangan, rancanganProyek, sumberTema, tgl, type Kelas, type Momen } from "@/lib/bahanBK";
import { bacaBuku, BUKU_KOSONG, gabungBuku, idBaru, kabarBerikut, kemas, tulisBuku, type BukuGuru, type CatatanKelas, type SiswaBerbagi } from "@/lib/lingkar";
import { track } from "@/lib/track";
import { Bagian, Bingkai, Isi, Judul, Pilih, useSalin, waBagi } from "@/components/pendamping/bagian";
import TahunGuru from "@/components/pendamping/TahunGuru";
import ModeKelas from "@/components/pendamping/ModeKelas";
import PanduanBicara from "@/components/pendamping/PanduanBicara";

const tautan = "font-medium text-primary underline underline-offset-4 py-1 text-left";
export default function GuruBK() {
  const d = hariIni();
  const { hash } = useLocation();
  const { toast } = useToast();
  const salin = useSalin(T.tersalin, T.gagal);
  const [buku, setBuku] = useState<BukuGuru>(bacaBuku);
  const [K, setK] = useState<Kelas>(() => kelasPas(d));
  const [pilih, setPilih] = useState<Momen | null>(null);
  const [menit, setMenit] = useState(60);
  const [layar, setLayar] = useState(false);
  const [yakin, setYakin] = useState(false);
  const berkas = useRef<HTMLInputElement>(null);
  const ubah = (b: BukuGuru) => { setBuku(b); if (!tulisBuku(b)) toast({ title: T.gagal, variant: "destructive" }); };
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  useEffect(() => { track("ruang_guru_bk", {}); }, []);

  const bk = momenKini("bk", d), m0 = momenKini(K, d), m = pilih ?? m0, L = layanan(m.id);
  const lain = (KAL.semuaM(K, m0.T) as Momen[]).filter((x) => punyaLayanan(x.id));
  const tambah = KAL.tambah as (x: string, n: number) => string;
  const jatuh = buku.siswa.filter((s) => { const k = kabarBerikut(s, tambah); return k !== null && k <= d; });
  const tema = hitungTema(buku);

  return (
    <Bingkai lebar="max-w-[820px]">
      <div className="print:hidden">
        <Judul sub={T.pengantar}>{T.judul}</Judul>
        <div className="rounded-lg bg-[hsl(var(--brand-navy))] px-5 py-6 text-white">
          <p className="font-heading text-lg font-semibold">{bk.mulai > d ? `Mulai ${tgl(bk.mulai)}` : T.sekarang}: {bk.n[0].toLowerCase() + bk.n.slice(1)}</p>
          <p className="mt-1 leading-relaxed text-white/85">{bk.keadaan} {bk.bantu}</p>
          <button type="button" className="mt-3 min-h-11 text-left font-medium underline underline-offset-4" onClick={() => void salin(programSetahun(d, buku))}>{T.salinProgram}</button>
        </div>
        {jatuh.length > 0 && <a href="#siswa" className="mt-4 block rounded-lg border border-[hsl(var(--torch-gold))] bg-white px-5 py-4 font-medium">{T.jatuh}: {jatuh.map((s) => s.k.n || "Siswa").slice(0, 4).join(", ")}{jatuh.length > 4 ? ` dan ${jatuh.length - 4} lainnya` : ""}</a>}

        <div className="mt-10"><TahunGuru d={d} /></div>

        <Bagian judul={T.kegiatan} ajak={T.kegiatanAjak} id="kegiatan">
          <Pilih label={T.kegiatan} opsi={KELAS.map((k) => ({ v: k, label: T.pilihan[k] }))} nilai={[K]} onUbah={(k) => { setK(k); setPilih(null); }} />
          <div className="space-y-5 rounded-lg border border-border bg-white px-5 py-6 md:px-8">
            <div><h3 className="font-heading text-2xl font-semibold leading-tight">{L.t}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{m.keadaan} {m.mulai > d ? `Mulai ${tgl(m.mulai)}.` : `Sampai ${tgl(m.akhir)}.`}</p></div>
            <Isi label="Di kelas"><ol className="list-decimal space-y-1 pl-5">{L.i.map((x) => <li key={x}>{x}</li>)}</ol></Isi>
            <Isi label="Di lembar siswa"><ol className="list-decimal space-y-1 pl-5">{L.q.map((x) => <li key={x}>{x}</li>)}</ol></Isi>
            <Pilih label="Lama kegiatan" opsi={[45, 60, 90].map((v) => ({ v, label: `${v} ${T.menit}` }))} nilai={[menit]} onUbah={(v) => setMenit(v)} />
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button size="lg" onClick={() => { setLayar(true); track("kegiatan_kelas", { value: m.id }); }}><Presentation className="mr-2 h-4 w-4" aria-hidden />{T.tampilkan}</Button>
              <Button size="lg" variant="outline" onClick={() => void salin(rancangan(m, menit, buku))}><Copy className="mr-2 h-4 w-4" aria-hidden />{T.salinRancangan}</Button>
              <Button size="lg" variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" aria-hidden />{T.cetak}</Button>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
              <button type="button" className={tautan} onClick={() => void salin(lembarSiswa(L))}>{T.salinLembar}</button>
              <a className={tautan} target="_blank" rel="noopener noreferrer" href={waBagi(`${T.grupPesan(L.t)}\n${alamatSitus(L.buka)}`)}>{T.grup}</a>
              <Link className={tautan} to={L.buka}>{T.pakaiSulu}</Link>
            </div>
          </div>
          {lain.length > 1 && <details className="rounded-lg border border-border bg-white px-5 py-4"><summary className="cursor-pointer font-medium">{T.lain}</summary>
            <ul className="mt-3 space-y-2">{lain.map((x) => <li key={x.id}><button type="button" className={tautan} aria-current={x.id === m.id} onClick={() => { setPilih(x); document.getElementById("kegiatan")?.scrollIntoView({ behavior: "smooth" }); }}>{layanan(x.id).t}</button><span className="block text-sm text-muted-foreground">{tgl(x.mulai)} sampai {tgl(x.akhir)}</span></li>)}</ul></details>}
        </Bagian>

        <Bagian judul={TEKS_TEDUH.guruJudul} ajak={TEKS_TEDUH.guruAjak} id="wali">
          <p className="leading-relaxed"><span dir="rtl" lang="ar" className="text-2xl [font-family:Amiri,serif]">{KAHFI.wali}</span> <a className={tautan} href={KAHFI.waliU} target="_blank" rel="noopener noreferrer">{KAHFI.waliDari}</a></p><p className="leading-relaxed">{KAHFI.waliIsi}</p><EmpatBk untuk="guru" /></Bagian>
        <Bagian judul={TT.judul} ajak={TT.dewasaIsi} id="tirai"><Button asChild size="lg"><Link to="/tirai">{TT.tarik}</Link></Button></Bagian>
        <Bagian judul={TU.dariGuru} ajak={TU.dariGuruIsi} id="tumbuh"><Button asChild size="lg"><Link to="/tumbuh">{TU.dariGuruTombol}</Link></Button></Bagian>
        <Bagian judul={TKK.dariGuru} ajak={TKK.dariGuruAjak} id="kakak"><Button asChild size="lg"><Link to="/kakak">{TKK.dariGuruTombol}</Link></Button></Bagian>
        <Bagian judul={TP.guruJudul} ajak={TP.guruAjak} id="panggil"><Button asChild size="lg"><Link to="/panggil">{TP.guruTombol}</Link></Button></Bagian>
        <Bagian judul={TEKS_OBOR.guru} ajak={TEKS_OBOR.guruAjak} id="obor">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild size="lg"><Link to="/obor">{TEKS_OBOR.guruMulai}</Link></Button>
            <Button asChild size="lg" variant="outline"><a target="_blank" rel="noopener noreferrer" href={waBagi(`${TEKS_OBOR.guruPesan}\n${alamatSitus("/obor")}`)}><MessageCircle className="mr-2 h-4 w-4" aria-hidden />{TEKS_OBOR.guruGrup}</a></Button>
          </div></Bagian>

        <Catat key={m.id} m={m} menit={menit} d={d} buku={buku} ubah={ubah} salin={salin} />
        <Siswa buku={buku} ubah={ubah} d={d} tambah={tambah} />

        {tema.length > 0 && <Bagian judul={T.tema2} ajak={T.temaAjak} id="tema">
          <ul className="divide-y divide-border rounded-lg border border-border bg-white px-5">
            {tema.map((h) => <li key={h.id} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between"><span><b className="font-semibold">{h.label}</b><span className="block text-sm text-muted-foreground">{sumberTema(h)}</span></span><button type="button" className={tautan + " text-[15px]"} onClick={() => { void salin(rancanganProyek(h, buku)); track("tema_jadi_proyek", { value: h.id }); }}>{T.jadikan}</button></li>)}
          </ul></Bagian>}

        <Bagian judul={T.bicara2} ajak="Pilih keadaan yang paling mirip." id="bicara"><PanduanBicara untuk="bk" />
          <a className={tautan + " inline-block text-[15px]"} target="_blank" rel="noopener noreferrer" href={waBagi(`${T.undangPesan}\n${alamatSitus("/orang-tua")}`)}>{T.undangOrtu}</a></Bagian>

        <Bagian judul={T.dasar} id="dasar">
          {DASAR.map((x) => <p key={x.url} className="leading-relaxed">{x.isi} <a className="text-primary underline underline-offset-4" href={x.url} target="_blank" rel="noopener noreferrer">{x.sumber}</a></p>)}
          <p className="leading-relaxed text-muted-foreground">{BATAS}</p>
          <Link className={tautan + " inline-block"} to="/insight">Data kondisi BK dan dunia kerja</Link>
          <Link className={tautan + " block"} to="/tangga">{TEKS_TANGGA.judul}</Link><p className="leading-relaxed">{TEKS_TANGGA.dewasa}</p>
          <Link className={tautan + " block"} to="/jalan-bakti">{T.sendiri}</Link>
        </Bagian>

        <Bagian judul={T.data} ajak={T.dataIsi}>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button variant="outline" onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(buku, null, 1)], { type: "application/json" })); a.download = `ruang-guru-bk-${d}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }}>{T.unduh}</Button>
            <Button variant="outline" onClick={() => berkas.current?.click()}>{T.pulihkan}</Button>
            <Button variant="outline" onClick={() => { if (!yakin) { setYakin(true); return; } ubah(BUKU_KOSONG); setYakin(false); }}>{yakin ? T.hapusYakin : T.hapus}</Button>
            <input ref={berkas} type="file" accept="application/json,.json" className="hidden" aria-label={T.pulihkan} onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; try { const x = JSON.parse(await f.text()); if (x?.v !== 1 || !Array.isArray(x.siswa) || !Array.isArray(x.kelas)) throw new Error("bentuk"); ubah(gabungBuku(buku, x)); toast({ title: T.pulih }); } catch { toast({ title: T.gagalPulih, variant: "destructive" }); } }} />
          </div>
        </Bagian>
      </div>
      <pre className="hidden whitespace-pre-wrap font-body text-[12pt] leading-relaxed print:block">{rancangan(m, menit, buku)}</pre>
      {layar && <ModeKelas L={L} menit={menit} onTutup={() => setLayar(false)} onSelesai={() => { setLayar(false); setTimeout(() => document.getElementById("sesudah")?.scrollIntoView({ behavior: "smooth" }), 50); }} />}
    </Bingkai>
  );
}

function Catat({ m, menit, d, buku, ubah, salin }: { m: Momen; menit: number; d: string; buku: BukuGuru; ubah: (b: BukuGuru) => void; salin: (t: string) => Promise<boolean> }) {
  const { toast } = useToast();
  const [x, setX] = useState({ rombel: "", tgl: d, hadir: "", menulis: "", bicara: "", catatan: "" });
  const [tema, setTema] = useState<string[]>([]);
  const isi = (k: keyof typeof x) => (e: { target: { value: string } }) => setX((a) => ({ ...a, [k]: e.target.value }));
  const angka = (s: string) => Math.max(0, Math.min(2000, Math.round(Number(s) || 0)));
  const simpan = () => {
    const hadir = Math.max(angka(x.hadir), angka(x.menulis), angka(x.bicara));
    const c: CatatanKelas = { id: idBaru(), tgl: x.tgl || d, momen: m.id, rombel: x.rombel.trim(), hadir, menulis: angka(x.menulis), bicara: angka(x.bicara), menit, tema, catatan: x.catatan.trim() };
    ubah({ ...buku, kelas: [c, ...buku.kelas] });
    setX({ rombel: "", tgl: d, hadir: "", menulis: "", bicara: "", catatan: "" }); setTema([]);
    toast({ title: T.tersimpan }); track("kegiatan_dicatat", { value: m.id });
  };
  const kolom = (id: keyof typeof x, label: string, p: Record<string, unknown> = {}) => <div><label htmlFor={`gk-${id}`} className="text-sm font-semibold">{label}</label><Input id={`gk-${id}`} className="mt-1 h-11 bg-white text-base" value={x[id]} onChange={isi(id)} {...p} /></div>;
  return (
    <Bagian judul={T.sesudah} ajak={T.sesudahAjak} id="sesudah">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="gk-sekolah" className="text-sm font-semibold">Sekolah</label><Input id="gk-sekolah" className="mt-1 h-11 bg-white text-base" value={buku.sekolah} onChange={(e) => ubah({ ...buku, sekolah: e.target.value })} /></div>
        <div><label htmlFor="gk-nama" className="text-sm font-semibold">Nama Anda</label><Input id="gk-nama" className="mt-1 h-11 bg-white text-base" value={buku.nama} onChange={(e) => ubah({ ...buku, nama: e.target.value })} /></div>
        {kolom("rombel", T.rombel, { placeholder: T.rombelContoh })}{kolom("tgl", T.tanggal, { type: "date" })}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">{kolom("hadir", T.hadir, { type: "number", min: 0, inputMode: "numeric" })}{kolom("menulis", T.menulis, { type: "number", min: 0, inputMode: "numeric" })}{kolom("bicara", T.bicara, { type: "number", min: 0, inputMode: "numeric" })}</div>
      <div className="space-y-2"><p className="text-sm font-semibold">{T.tema}</p><Pilih label={T.tema} opsi={[...TEMA, LAIN].map((t) => ({ v: t.id, label: t.label }))} nilai={tema} onUbah={(v) => setTema((a) => (a.includes(v) ? a.filter((y) => y !== v) : [...a, v]))} /></div>
      <div><label htmlFor="gk-catatan" className="text-sm font-semibold">{T.catatan}</label><Textarea id="gk-catatan" className="mt-1 bg-white text-base" rows={2} value={x.catatan} onChange={isi("catatan")} /></div>
      <div className="flex flex-col gap-3 sm:flex-row"><Button size="lg" disabled={!angka(x.hadir)} onClick={simpan}>{T.simpanKelas}</Button><Button size="lg" variant="outline" onClick={() => void salin(laporSemester(buku, d))}>{T.laporSemester}</Button></div>
      {buku.kelas.length === 0 ? <p className="text-muted-foreground">{T.belumKelas}</p> : (
        <ul className="divide-y divide-border rounded-lg border border-border bg-white px-5">
          {buku.kelas.slice(0, 12).map((c) => <li key={c.id} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between"><span><b className="font-semibold">{c.rombel || `Kelas ${c.momen.slice(0, 2)}`}, {tgl(c.tgl)}</b><span className="block text-sm text-muted-foreground">{layanan(c.momen).t}. {c.menulis} dari {c.hadir} siswa menulis langkahnya.</span></span><button type="button" className={tautan + " text-[15px]"} onClick={() => void salin(laporKegiatan(c, buku))}>{T.laporKegiatan}</button></li>)}
        </ul>
      )}
    </Bagian>
  );
}

function Siswa({ buku, ubah, d, tambah }: { buku: BukuGuru; ubah: (b: BukuGuru) => void; d: string; tambah: (x: string, n: number) => string }) {
  const [url, setUrl] = useState<Record<string, string>>({});
  const n = buku.siswa.length;
  useEffect(() => { let hidup = true; void Promise.all(buku.siswa.map(async (s) => [s.k.id, await kemas(s.k)] as const)).then((x) => { if (hidup) setUrl(Object.fromEntries(x)); }); return () => { hidup = false; }; }, [buku.siswa, n]);
  const ganti = (s: SiswaBerbagi) => ubah({ ...buku, siswa: buku.siswa.map((x) => (x.k.id === s.k.id ? s : x)) });
  const urut = (s: SiswaBerbagi) => (s.selesai ? "z" : !s.jawab ? "0" : kabarBerikut(s, tambah) ?? "y");
  return (
    <Bagian judul={T.siswa} id="siswa" ajak={n ? undefined : T.siswaKosong}>
      {n > 0 && <ul className="divide-y divide-border rounded-lg border border-border bg-white px-5">
        {[...buku.siswa].sort((a, b) => (urut(a) < urut(b) ? -1 : 1)).map((s) => {
          const k = kabarBerikut(s, tambah), waktu = k !== null && k <= d;
          return (
            <li key={s.k.id} className="space-y-2 py-4">
              <p><b className="font-semibold">{s.k.n || "Siswa"}</b><span className="block text-sm text-muted-foreground">{s.selesai ? T.tuntas : !s.jawab ? T.belumJawab : waktu ? T.jatuh : k ? `${T.nantiKabar}: ${tgl(k)}` : TEKS_LINGKAR.sikap[s.jawab.s]}</span></p>
              {s.k.l.kubangun && <p className="leading-relaxed">{s.k.l.kubangun.length > 160 ? s.k.l.kubangun.slice(0, 159).trimEnd() + "…" : s.k.l.kubangun}</p>}
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
                {url[s.k.id] && <Link className={tautan} to={`/lembar#${url[s.k.id]}`}>{T.siswaBaca}</Link>}
                {s.jawab && !s.selesai && <a className={tautan} target="_blank" rel="noopener noreferrer" href={waBagi(T.siswaKabarPesan(s.k.n, s.k.l.mingguini ?? ""))} onClick={() => ganti({ ...s, kabar: waktu ? [...s.kabar, d] : s.kabar })}><MessageCircle className="mr-1 inline h-4 w-4" aria-hidden />{T.siswaKabar}</a>}
                <button type="button" className={tautan} aria-pressed={Boolean(s.selesai)} onClick={() => ganti({ ...s, selesai: !s.selesai })}>{s.selesai ? "Dampingi lagi" : T.tuntas}</button>
              </div>
            </li>
          );
        })}
      </ul>}
    </Bagian>
  );
}

// Halaman orang tua: apa yang sedang dihadapi anak menurut kelas dan tanggalnya, dan cara membicarakannya. Tanpa akun.
import { TEKS_TUMBUH as TU } from "@/data/tumbuhContent";
import { TEKS_TIRAI as TT } from "@/data/tiraiContent";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { TEKS_GURU, TEKS_ORTU as T } from "@/data/pendampingContent";
import { alamatSitus } from "@/lib/alamat";
import { TEKS_PANGGIL as TP } from "@/data/kisahContent";
import { Button } from "@/components/ui/button";
import { KAL, hariIni } from "@/lib/penanggalan";
import { KELAS, momenKini, tgl, type Kelas, type Momen } from "@/lib/bahanBK";
import { catatTanda } from "@/lib/menara";
import { track } from "@/lib/track";
import { Bagian, Bingkai, Isi, Judul, Pilih, waBagi } from "@/components/pendamping/bagian";
import PanduanBicara from "@/components/pendamping/PanduanBicara";

type Acara = { k: string; n: string; d: string; st: string; g: number };
// Tanggal yang berarti bagi keluarga tiap kelas; penanggalan lainnya untuk sekolah.
const PERLU: Record<number, string[]> = { 10: ["smt2", "ta"], 11: ["smt2", "ta", "tkad0", "tkad1"], 12: ["tkad1", "tka0", "kuota", "snbp0", "snbp1", "snbpU", "spanU", "utbk0", "snbtU", "umU", "lulus"] };
const kunci = "sulu_ortu_kelas";
export default function OrangTua() {
  const d = hariIni(), { hash } = useLocation();
  const [K, setK] = useState<Kelas | 0>(() => { try { return (Number(localStorage.getItem(kunci)) || 0) as Kelas | 0; } catch { return 0; } });
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  useEffect(() => { track("halaman_orang_tua", {}); }, []);
  const m = K ? momenKini(K, d) : null, nanti = K && m ? (KAL.berikut(K, m.akhir > d ? m.akhir : d) as Momen | undefined) : undefined;
  const acara = K ? (KAL.agenda(d, 330) as Acara[]).filter((a) => PERLU[K].includes(a.k)).slice(0, 6) : [];
  return (
    <Bingkai>
      <Judul sub={T.pengantar}>{T.judul}</Judul>
      <h2 className="mb-3 font-semibold">{T.kelas}</h2>
      <Pilih label={T.kelas} opsi={KELAS.map((v) => ({ v: v as Kelas | 0, label: `Kelas ${v}` }))} nilai={[K]} onUbah={(v) => { setK(v); catatTanda("momen"); try { localStorage.setItem(kunci, String(v)); } catch { /* abaikan */ } }} />
      {m && (
        <div className="mt-6 space-y-5 rounded-lg border border-border bg-white px-5 py-7 md:px-9">
          <div><h2 className="font-heading text-xl font-semibold">{m.n}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{m.mulai > d ? `Mulai ${tgl(m.mulai)}` : `Sampai ${tgl(m.akhir)}`}</p></div>
          <Isi label={T.sedang}>{m.keadaan}</Isi>
          <Isi label={T.membantu}>{m.bantu}</Isi>
          {m.hindari && <Isi label={T.hindari}>{m.hindari}</Isi>}
          {nanti && <Isi label={T.berikut}>{nanti.n}, mulai {tgl(nanti.mulai)}.</Isi>}
          {acara.length > 0 && <Isi label={T.tanggal}><ul className="space-y-1">{acara.map((a) => <li key={a.k + a.d}>{tgl(a.d, true)}: {a.n}{a.st === "hitung" ? ` (perkiraan, bisa bergeser ${a.g} hari)` : ""}</li>)}</ul></Isi>}
        </div>
      )}
      <Bagian judul={T.bicara} ajak={T.bicaraAjak} id="bicara"><PanduanBicara untuk="ortu" /></Bagian>
      <Bagian judul={TU.dariOrtu} ajak={TU.dariGuruIsi} id="tumbuh"><Button asChild size="lg"><Link to="/tumbuh">{TU.dariGuruTombol}</Link></Button></Bagian>
      <Bagian judul={TT.judul} ajak={TT.dewasaIsi} id="tirai"><Button asChild size="lg"><Link to="/tirai">{TT.tarik}</Link></Button></Bagian>
      <Bagian judul={TP.guruJudul} ajak={TP.guruAjak} id="panggil"><Button asChild size="lg"><Link to="/panggil">{TP.guruTombol}</Link></Button></Bagian>
      <Bagian judul={T.lembar} id="lembar"><p className="leading-relaxed">{T.lembarIsi}</p>
        <a className="inline-block py-1 font-medium text-primary underline underline-offset-4" target="_blank" rel="noopener noreferrer" href={waBagi(`${T.ajakPesan}\n${alamatSitus("/jalan-bakti")}`)}>{T.ajak}</a></Bagian>
      <Bagian judul={T.berat}><p className="leading-relaxed">{T.beratIsi}</p><Link className="inline-block py-1 font-medium text-primary underline underline-offset-4" to="/bila-tidak-baik-baik-saja">{T.beratTombol}</Link></Bagian>
      <p className="mt-10"><Link className="font-medium text-primary underline underline-offset-4" to="/insight">{T.data}</Link></p>
      <p className="mt-3"><Link className="font-medium text-primary underline underline-offset-4" to="/jalan-bakti">{TEKS_GURU.sendiri}</Link></p>
    </Bingkai>
  );
}

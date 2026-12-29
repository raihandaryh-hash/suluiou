// Peta cahaya: perbuatan nyata menyalakan daerahnya. Datang dari Obor atau Kisahku membawa ?j=&a=, tanpa itu hanya melihat.
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Nusantara, type Nyala } from "@/components/pendamping/Nusantara";
import { PilihTempat, tombolCahaya } from "@/components/pendamping/PilihTempat";
import { TEKS_BERANDA, TEKS_CAHAYA as T } from "@/data/cahayaContent";
import { dikenal, kalimat, lihat, nyalakan, type Cahaya } from "@/lib/cahaya";
import { bacaTempat, muatData, ribu, simpanTempat, type Data } from "@/lib/seratus";
import { track } from "@/lib/track";

const besar = "font-tegas text-[2.2rem] font-extrabold leading-[1.04] tracking-[-0.01em] [font-stretch:82%] [text-wrap:balance] md:text-5xl";
const tautan = "inline-flex min-h-11 items-center text-base text-white/85 underline underline-offset-4 hover:text-white";
export default function PetaCahaya() {
  const [q] = useSearchParams(), j = q.get("j") ?? "", a = q.get("a") ?? "", bawa = dikenal(j, a) ? { jenis: j, apa: a } : null;
  const [D, setD] = useState<Data | null>(null), [kode, setKode] = useState(bacaTempat()?.kode ?? ""), [R, setR] = useState<{ C: Cahaya[]; bersama: boolean } | null>(null);
  const [tahap, setTahap] = useState<"siap" | "sudah" | "lihat">(bawa ? "siap" : "lihat"), [sibuk, setSibuk] = useState(false);
  useEffect(() => { let h = true; void muatData().then((x) => { if (h) setD(x); }, () => {}); void lihat().then((x) => { if (h) setR(x); }); return () => { h = false; }; }, []);
  const nyala = useMemo(() => { const m = new Map<string, Nyala>(); for (const c of R?.C ?? []) { const x = m.get(c.kab) ?? { kab: c.kab, n: 0 }; m.set(c.kab, { ...x, n: x.n + c.n, aku: x.aku || c.aku }); } return [...m.values()]; }, [R]);
  const nama = (k: string) => D?.kab[k]?.[0] ?? "", total = nyala.reduce((s, x) => s + x.n, 0);
  const kirim = async () => { if (!bawa) return; setSibuk(true); await nyalakan(kode, bawa.jenis, bawa.apa); setR(await lihat()); setSibuk(false); setTahap("sudah"); track("cahaya_nyala", { value: `${bawa.jenis}-${bawa.apa}` }); window.scrollTo(0, 0); };
  return (
    <main className="min-h-screen bg-[#0b1a2c] text-white"><div className="mx-auto max-w-[760px] px-6 pb-20 pt-4">
      <div className="flex min-h-12 items-center justify-between"><Link to="/" className="font-tegas text-2xl font-extrabold">Sulu</Link><Link to="/kisah" className={tautan}>{T.kisah}</Link></div>
      <Nusantara layang={tahap === "lihat"} dingin redup={0.6} nyala={nyala} sorot={tahap !== "lihat" && kode ? { kab: kode } : undefined} label={TEKS_BERANDA.labelPeta} className="relative -mx-6 h-[46svh]" />
      {tahap === "siap" && bawa && D && (kode && D.kab[kode] ? <section className="space-y-5 pt-4"><h1 className={besar}>{T.siap}</h1><p className="text-lg leading-relaxed text-white/85">{T.siapIsi(nama(kode)).replace("%", kalimat(bawa))}</p>
        <Button size="lg" disabled={sibuk} className={tombolCahaya} onClick={() => void kirim()}>{T.nyalakan}<ArrowRight aria-hidden /></Button><button type="button" className={tautan} onClick={() => setTahap("lihat")}>{T.nanti}</button></section>
        : <PilihTempat D={D} hanyaKab judul={T.tempat} onPilih={(t) => { if (t) { simpanTempat(t); setKode(t.kode); } }} />)}
      {tahap === "sudah" && <section className="space-y-5 pt-4" aria-live="polite"><h1 className={besar}>{T.sudah(nama(kode))}</h1><p className="text-lg text-white/85">{T.sudahIsi}</p><Button asChild size="lg" className={tombolCahaya}><Link to="/kisah">{T.kisah}<ArrowRight aria-hidden /></Link></Button><button type="button" className={tautan} onClick={() => setTahap("lihat")}>{TEKS_BERANDA.peta}</button></section>}
      {tahap === "lihat" && R && <section className="space-y-5 pt-4"><h1 className={besar}>{total ? T.hidup(ribu(total), ribu(nyala.length)) : T.gelap}</h1><p className="text-lg leading-relaxed text-white/85">{total ? T.hidupIsi : T.gelapIsi}{!R.bersama && total ? ` ${T.sendiri}` : ""}</p>
        <Button asChild size="lg" className={tombolCahaya}><Link to="/obor">{T.mulai}<ArrowRight aria-hidden /></Link></Button>
        {D && total > 0 && <div className="pt-4"><h2 className="font-tegas text-2xl font-bold [font-stretch:88%]">{T.daftar}</h2><ul className="mt-3 border-t border-white/20">{R.C.slice(0, 12).map((c) => <li key={`${c.kab}${c.jenis}${c.apa}${c.akhir}`} className="border-b border-white/20 py-4 text-lg leading-snug">{T.baris(nama(c.kab), c.n, kalimat(c))}{c.aku && <span className="ml-2 text-[hsl(var(--torch-gold))]">{T.aku}</span>}</li>)}</ul></div>}</section>}
    </div></main>
  );
}

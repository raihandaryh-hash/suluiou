// Jawaban orang tua, Guru BK, atau orang lain, dibuka oleh siswa. Tersimpan ke Proposal Dirinya, lalu diantar ke langkah berikutnya.
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { TEKS_CERMIN as C, TEKS_LINGKAR as T } from "@/data/pendampingContent";
import { buka, simpanJawaban, type Jawaban as J } from "@/lib/lingkar";
import { track } from "@/lib/track";
import { Bingkai, Judul } from "@/components/pendamping/bagian";
import IsiJawaban from "@/components/pendamping/IsiJawaban";

export default function Jawaban() {
  const { hash } = useLocation();
  const { user, loading } = useAuth();
  const [j, setJ] = useState<J | null | undefined>(undefined);
  const [simpan, setSimpan] = useState<boolean | null>(null);
  useEffect(() => { let hidup = true; void buka(hash).then((x) => { if (hidup) setJ(x?.j === "jawab" ? x : null); }); return () => { hidup = false; }; }, [hash]);
  const uid = user?.id ?? null;
  useEffect(() => { if (!j || loading) return; void simpanJawaban(j, uid).then(setSimpan); track("jawaban_dibuka", { persona: j.u, value: j.s }); }, [j, uid, loading]);
  if (j === undefined) return <Bingkai><p role="status" className="text-muted-foreground">Membuka jawaban…</p></Bingkai>;
  if (!j) return <Bingkai><Judul>{T.rusak}</Judul><Button asChild variant="outline"><Link to="/">{T.rusakLembar}</Link></Button></Bingkai>;
  if (j.m) return (
    <Bingkai>
      <Judul>{C.diterima(j.n)}</Judul>
      <div className="rounded-lg border border-border bg-white px-5 py-7 md:px-9">
        {Boolean(j.a?.length) && <p className="font-heading text-2xl font-semibold leading-snug">{j.a!.join(", ")}</p>}
        {j.k && <p className={j.a?.length ? "mt-4 leading-relaxed" : "text-lg leading-relaxed"}>{j.k}</p>}
      </div>
      <p role="status" className="mt-3 text-sm text-muted-foreground">{simpan === null ? "" : simpan ? C.tersimpan : T.gagalSimpan}</p>
      <p className="mt-8 leading-relaxed">{C.lanjut}</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg"><Link to="/jalan-bakti">{C.bukaJalan}</Link></Button>
        <Button asChild size="lg" variant="outline"><Link to="/kenali-dirimu#cermin">{C.tanyaLagi}</Link></Button>
      </div>
    </Bingkai>
  );
  return (
    <Bingkai>
      <Judul sub={T.sikapSiswa[j.s]}>{T.jawabanDari(j.n)}</Judul>
      <div className="rounded-lg border border-border bg-white px-5 py-7 md:px-9"><IsiJawaban j={j} /></div>
      <p role="status" className="mt-3 text-sm text-muted-foreground">{simpan === null ? "" : simpan ? T.tersimpan : T.gagalSimpan}</p>
      <p className="mt-8 text-base leading-relaxed">{T.lanjut[j.s]}</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg"><Link to="/jalan-bakti?langkah=4">{T.bukaLangkah}</Link></Button>
        <Button asChild size="lg" variant="outline"><Link to="/proposal-diri">{T.bukaProposal}</Link></Button>
      </div>
    </Bingkai>
  );
}

// Peta bekal untuk yang ingin kamu bangun (mesin AI di /skill-map). Logika: src/lib/petaBekalAI.ts.
// Isi awal dari rumusan Jalan Bakti (siapa, masalah, bangun) bila ada. Hasil disimpan di perangkat saja.
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import RujukanDistress from "@/components/RujukanDistress";
import { useAuth } from "@/hooks/useAuth";
import type { TingkatDistress } from "@/lib/distress";
import { muatPerjalanan } from "@/lib/proposalDiri";
import { mintaPetaBekal, bacaSimpanan, simpanDiPerangkat, type PetaBekalRancangan } from "@/lib/petaBekalAI";
import { rancangBekalContent as T } from "@/data/skillMapGel3Content";
import { track } from "@/lib/track";

export default function RancangBekal({ onSorot }: { onSorot: (s: { ids: string[]; n: number }) => void }) {
  const { user, loading } = useAuth();
  const { hash } = useLocation();
  // Dari alur Jalan Bakti: langsung ke isian ini, bukan ke puncak halaman peta.
  useEffect(() => {
    if (hash !== "#bekalku") return;
    const t = setTimeout(() => document.getElementById("bekalku")?.scrollIntoView({ block: "start" }), 100);
    return () => clearTimeout(t);
  }, [hash]);
  const [bangun, setBangun] = useState("");
  const [untuk, setUntuk] = useState("");
  const [peta, setPeta] = useState<PetaBekalRancangan | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [distress, setDistress] = useState<TingkatDistress | null>(null);

  // Muat simpanan milik akun ini; bila belum ada, isi awal dari rumusan Jalan Bakti.
  useEffect(() => {
    if (loading) return;
    setPeta(null);
    setBangun("");
    setUntuk("");
    const awal = bacaSimpanan(user?.id);
    if (awal) {
      setBangun(awal.bangun);
      setUntuk(awal.untuk);
      setPeta(awal.peta);
      return;
    }
    if (!user) return;
    let batal = false;
    muatPerjalanan(user?.id ?? null)
      .then((m) => {
        if (batal) return;
        const alur = m.j.alur as { rumusan?: string; bantu?: string; lihat?: string } | undefined;
        const r = alur?.rumusan ? { siapa: alur.bantu, masalah: alur.lihat, bangun: alur.rumusan } : Object.values((m.j.rumusanByMedan ?? {}) as Record<string, { siapa?: string; masalah?: string; bangun?: string }>)[0];
        if (r?.bangun) setBangun(r.bangun);
        const u = [r?.siapa, r?.masalah].filter(Boolean).join(", ");
        if (u) setUntuk(u);
      })
      .catch(() => undefined);
    return () => { batal = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loading]);

  const susun = async () => {
    if (!bangun.trim() || sibuk) return;
    setDistress(null);
    setGalat(null);
    setSibuk(true);
    const h = await mintaPetaBekal(bangun, untuk);
    setSibuk(false);
    if (h.pertolongan) setDistress(h.pertolongan);
    if (h.jenis === "ok") {
      setPeta(h.peta);
      simpanDiPerangkat(user?.id, { bangun, untuk, peta: h.peta, pada: Date.now() });
      track("peta_bekal_ai", { method: "ok" });
    } else if (h.jenis === "distress") {
      setDistress(h.tingkat);
    } else {
      setGalat(h.pesan === "kuota" ? T.galatKuota : h.pesan === "laju" ? T.galatLaju : T.galat);
      track("peta_bekal_ai", { method: h.pesan });
    }
  };

  const cari = (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q)}`;

  return (
    <section id="bekalku" aria-labelledby="judul-rancang-bekal" className="mt-4 scroll-mt-16 rounded-2xl border border-[hsl(var(--torch-gold))]/40 bg-card px-5 py-4">
      <h2 id="judul-rancang-bekal" className="font-heading font-semibold text-lg text-foreground">{T.judul}</h2>
      <p className="text-sm text-foreground/75 mt-1 leading-relaxed">{T.pengantar}</p>

      {!loading && !user ? (
        <div className="mt-3 text-sm text-foreground/80">
          {T.masuk}{" "}
          <Link to="/login" className="font-medium text-primary underline underline-offset-2">{T.masukTombol}</Link>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <div>
            <label htmlFor="rb-bangun" className="text-sm font-semibold text-foreground/85">{T.labelBangun}</label>
            <Textarea id="rb-bangun" rows={2} className="mt-1" placeholder={T.phBangun} value={bangun} onChange={(e) => setBangun(e.target.value)} maxLength={300} />
          </div>
          <div>
            <label htmlFor="rb-untuk" className="text-sm font-semibold text-foreground/85">{T.labelUntuk}</label>
            <Textarea id="rb-untuk" rows={2} className="mt-1" placeholder={T.phUntuk} value={untuk} onChange={(e) => setUntuk(e.target.value)} maxLength={300} />
          </div>
          <Button onClick={susun} disabled={sibuk || !bangun.trim()}>
            {sibuk ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden /> {T.memuat}</> : peta ? T.ulang : T.tombol}
          </Button>
          {galat && <p role="alert" className="text-sm text-destructive">{galat}</p>}
          {distress && <RujukanDistress tingkat={distress} onTutup={() => setDistress(null)} />}
        </div>
      )}

      <div aria-live="polite" className="sr-only">{sibuk ? T.memuat : peta ? T.judulDariPeta : ""}</div>
      {user && peta && (
        <div className="mt-5 space-y-4">
          {peta.dariPeta.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-foreground/85">{T.judulDariPeta}</h3>
              <ul className="mt-1 space-y-1">
                {peta.dariPeta.map((b, i) => (
                  <li key={`${i}-${b.skill}`} className="text-sm text-foreground/80">
                    <span className="font-medium">{b.skill}</span>: {b.kenapa}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onSorot({ ids: peta.dariPeta.map((b) => b.simpul).filter((x): x is string => !!x), n: Date.now() })}
                className="mt-1 text-xs font-medium text-primary underline underline-offset-2"
              >
                {T.sorot} →
              </button>
            </div>
          )}
          {peta.diLuarPeta.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-foreground/85">{T.judulLuar}</h3>
              <ul className="mt-1 space-y-2">
                {peta.diLuarPeta.map((b, i) => (
                  <li key={`${i}-${b.skill}`} className="rounded-lg border border-border px-3 py-2 text-sm text-foreground/80">
                    <p className="font-medium text-foreground">{b.skill}</p>
                    {b.kenapa && <p>{b.kenapa}</p>}
                    {b.caraMulai && <p className="text-xs text-muted-foreground mt-1"><span className="font-semibold">{T.caraMulai}:</span> {b.caraMulai}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {peta.urutan.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-foreground/85">{T.judulUrutan}</h3>
              <ol className="mt-1 list-decimal pl-5 space-y-1 text-sm text-foreground/80">
                {peta.urutan.map((u, i) => <li key={`${i}-${u}`}>{u}</li>)}
              </ol>
            </div>
          )}
          {peta.tanyaSiapa.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-foreground/85">{T.judulTanya}</h3>
              <p className="text-sm text-foreground/80">{peta.tanyaSiapa.join(" · ")}</p>
            </div>
          )}
          {peta.kataKunci.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-foreground/85">{T.judulCari}</h3>
              <div className="mt-1 flex flex-wrap gap-2">
                {peta.kataKunci.map((k, i) => (
                  <a key={`${i}-${k}`} href={cari(k)} target="_blank" rel="noopener noreferrer" className="text-xs px-3 py-1 rounded-full border border-border hover:border-primary/50">{k} ↗</a>
                ))}
              </div>
            </div>
          )}
          {peta.cekRealita && (
            <div className="rounded-lg bg-secondary/40 px-3 py-2">
              <h3 className="text-sm font-semibold text-foreground/85">{T.judulRealita}</h3>
              <p className="text-xs text-muted-foreground">{T.realitaHint}</p>
              <a href={cari(peta.cekRealita)} target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm text-primary underline underline-offset-2">{peta.cekRealita} ↗</a>
            </div>
          )}
          <p className="text-xs text-muted-foreground">{T.catatan}</p>
        </div>
      )}
    </section>
  );
}

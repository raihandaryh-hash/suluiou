// "Apa kelebihanku menurutmu?": siswa bertanya ke orang terdekat, dan jawaban mereka terkumpul di sini sebagai bekal.
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TEKS_CERMIN as C } from "@/data/pendampingContent";
import { useAuth } from "@/hooks/useAuth";
import { alamatBagi } from "@/lib/alamat";
import { bacaJawaban, kataOrang, kemas, susunCermin, type Jawaban } from "@/lib/lingkar";
import { hariIni } from "@/lib/penanggalan";
import { track } from "@/lib/track";
import { waBagi } from "./bagian";

export default function MintaCermin() {
  const { user, loading } = useAuth();
  const { hash } = useLocation();
  const [url, setUrl] = useState("");
  const [J, setJ] = useState<Jawaban[]>([]);
  const nama = String((user?.user_metadata as Record<string, unknown> | undefined)?.full_name ?? "").split(/\s+/)[0] ?? "";
  const uid = user?.id ?? null;
  useEffect(() => { let hidup = true; void kemas(susunCermin(nama, hariIni())).then((x) => { if (hidup) setUrl(alamatBagi("/lembar", x)); }); return () => { hidup = false; }; }, [nama]);
  useEffect(() => { if (loading) return; let hidup = true; void bacaJawaban(uid).then((x) => { if (hidup) setJ(x.filter((y) => y.m)); }); return () => { hidup = false; }; }, [uid, loading]);
  useEffect(() => { if (hash === "#cermin") document.getElementById("cermin")?.scrollIntoView(); }, [hash]);
  const K = kataOrang(J);
  return (
    <div id="cermin" className="mt-4 scroll-mt-72">
      <Button asChild><a href={waBagi(`${C.pesan}\n${url}`)} target="_blank" rel="noopener noreferrer" onClick={() => track("cermin_diminta", {})}><MessageCircle className="mr-2 h-4 w-4" aria-hidden />{J.length ? C.tanyaLagi : C.tombol}</a></Button>
      {J.length > 0 && (
        <div className="mt-6 border-t border-border pt-5" data-uji="kata-orang">
          <h3 className="font-semibold">{C.kumpulan}</h3>
          <ul className="mt-2 space-y-1">{K.map((k) => <li key={k.apa}><b className="font-semibold">{k.apa}</b>, {C.oleh(k.oleh)}</li>)}</ul>
          {J.filter((j) => j.k).map((j) => <p key={j.id} className="mt-3 leading-relaxed">“{j.k}” <span className="text-muted-foreground">{j.n}</span></p>)}
        </div>
      )}
    </div>
  );
}

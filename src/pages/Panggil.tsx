// Panggilan: orang dewasa yang dipercaya mengatakan apa yang ia lihat pada seorang anak, lalu meminta satu hal yang sulit.
import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Bagian, Bingkai, Judul, Pilih, waBagi } from "@/components/pendamping/bagian";
import { HADANG, LIHAT, TEKS_KISAH as K, TEKS_PANGGIL as T, type IdHadang } from "@/data/kisahContent";
import { alamatBagi } from "@/lib/alamat";
import { kemasPanggilan } from "@/lib/kisah";
import { idBaru } from "@/lib/lingkar";
import { catatTanda } from "@/lib/menara";
import { track } from "@/lib/track";

export default function Panggil() {
  const [s, setS] = useState(""), [L, setL] = useState<string[]>([]), [c, setC] = useState(""), [r, setR] = useState<IdHadang | "">(""), [t, setT] = useState(""), [temani, setTemani] = useState(false), [penutup, setPenutup] = useState<string | null>(null);
  const l = L.map((x, i) => (i ? x[0].toLowerCase() + x.slice(1) : x)).join(", ").replace(/, ([^,]*)$/, " dan $1"), y = penutup ?? (temani ? K.janjiTemani : K.janji);
  const [n, setN] = useState(() => { try { return localStorage.getItem("sulu_panggil_nama") ?? ""; } catch { return ""; } }), [kabar, setKabar] = useState("");
  const lengkap = Boolean(s.trim() && (l || c.trim()) && t.trim() && n.trim());
  const kirim = () => {
    if (!lengkap) return setKabar(T.kurang);
    const j = window.open("", "_blank");
    try { localStorage.setItem("sulu_panggil_nama", n.trim()); } catch { /* abaikan */ }
    void kemasPanggilan({ v: 1, j: "panggil", id: idBaru(), s: s.trim(), n: n.trim(), l, c: c.trim(), t: t.trim(), r: r || "arah", ...(temani ? { m: 1 as const } : {}), ...(penutup?.trim() ? { y: penutup.trim() } : {}) }).then((x) => {
      const u = waBagi(`${T.wa(s.trim(), n.trim())}\n${alamatBagi("/kisah", x)}`);
      if (j) { j.opener = null; j.location.href = u; } else window.location.href = u;
      setKabar(T.terkirim); catatTanda("panggil"); track("panggilan_dikirim", { value: r || "arah" });
    });
  };
  return (
    <Bingkai>
      <Judul sub={T.sub}>{T.judul}</Judul>
      <label className="block font-semibold" htmlFor="pg-nama">{T.nama}</label><Input id="pg-nama" className="mt-2 h-12 bg-white text-base" maxLength={40} value={s} onChange={(e) => setS(e.target.value)} />
      <Bagian judul={T.lihat} ajak={T.lihatIsi}><Pilih label={T.lihat} opsi={LIHAT.map((v) => ({ v, label: v }))} nilai={L} onUbah={(v) => setL((x) => (x.includes(String(v)) ? x.filter((z) => z !== v) : [...x, String(v)]))} />
        <label className="block font-semibold" htmlFor="pg-cerita">{T.cerita}</label><Textarea id="pg-cerita" rows={2} maxLength={300} className="bg-white text-base" placeholder={T.ceritaContoh} value={c} onChange={(e) => setC(e.target.value)} /></Bagian>
      <Bagian judul={T.hadang}><Pilih label={T.hadang} opsi={(Object.keys(HADANG) as IdHadang[]).map((v) => ({ v, label: HADANG[v].label }))} nilai={r ? [r] : []} onUbah={(v) => { setR(v); setT(""); }} /></Bagian>
      <Bagian judul={T.minta} ajak={T.mintaIsi}>
        {r && <Pilih label={T.minta} opsi={HADANG[r].t.map((v) => ({ v, label: v }))} nilai={[t]} onUbah={(v) => setT(String(v))} />}
        <Textarea aria-label={T.minta} rows={2} maxLength={200} className="bg-white text-base" value={t} onChange={(e) => setT(e.target.value)} />
        <label className="flex min-h-11 items-start gap-3"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[hsl(var(--brand-navy))]" checked={temani} onChange={(e) => setTemani(e.target.checked)} /><span><b className="font-semibold">{T.temani}</b><span className="block text-[15px] text-muted-foreground">{T.temaniIsi}</span></span></label></Bagian>
      <Bagian judul={T.pesan}><Textarea aria-label={T.pesan} rows={3} maxLength={300} className="bg-white text-base" value={y} onChange={(e) => setPenutup(e.target.value)} /></Bagian>
      <Bagian judul={T.dari}><Input aria-label={T.dari} className="h-12 bg-white text-base" placeholder={T.dariContoh} maxLength={40} value={n} onChange={(e) => setN(e.target.value)} /></Bagian>
      {lengkap && <Bagian judul={T.baca}><div className="space-y-3 rounded-lg bg-[hsl(var(--brand-navy))] px-5 py-6 leading-relaxed text-white"><p>{s.trim()}{l ? `, kamu ${l[0].toLowerCase()}${l.slice(1)}.` : ","}{c.trim() ? ` ${c.trim()}` : ""}</p><p className="font-semibold">{t.trim()}.</p><p>{y}</p><p>{n.trim()}</p></div></Bagian>}
      <Button size="lg" className="mt-8" onClick={kirim}><MessageCircle className="mr-2 h-4 w-4" aria-hidden />{T.kirim}</Button><p role="status" className="mt-3 min-h-6">{kabar}</p>
    </Bingkai>
  );
}

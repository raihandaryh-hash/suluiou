// Lapisan di atas adegan kampung: ucapan warga, tiga cara melihat, lembar satu orang, dan perubahan yang dibawa siswa.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Clapperboard, Calculator, GraduationCap, MessageCircle, Sprout, Store, Users, Volume2, VolumeX, Wrench, X, type LucideIcon } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { KAMPUNG as K, SAPA, SETAHUN, UCAP } from "@/data/kampungContent";
import { jalanBaktiContent as JB } from "@/data/jalanBaktiContent";
import { SUKA, TEKS_SERATUS as T, URUTAN, WAJAH, type IdSuka, type IdWajah } from "@/data/seratusContent";
import { angka, cahaya, hitungWarga, namaTempat, ribu, type Data, type Tempat } from "@/lib/seratus";
import type { Kampung } from "@/kampung/adegan";
import type { Suara } from "@/kampung/suara";
import { cn } from "@/lib/utils";

const IKON: Record<IdSuka, LucideIcon> = { ngobrol: MessageCircle, gambar: Clapperboard, ngoprek: Wrench, jualan: Store, hitung: Calculator, ajar: GraduationCap, alam: Sprout, kumpul: Users };
const tinta = "border-[2.5px] border-[#22304a] text-[#22304a]", tegas = "font-tegas font-extrabold [font-stretch:86%]";
const utama = cn(tinta, tegas, "min-h-12 rounded-full bg-[#ffc22e] px-6 text-lg leading-tight transition-transform active:scale-95 hover:bg-[#ffd15c] motion-reduce:transition-none"), kecil = cn(tinta, "min-h-11 rounded-full bg-white px-4 text-base font-semibold hover:bg-[#fff3cf]");
const L = JB.lensaKepedulian; type Lensa = "zakat" | "negara" | "dunia"; interface Butir { nama: string; w: IdWajah[]; isi?: string }
const punya = (id: string) => URUTAN.filter((w) => WAJAH[w].peduli.includes(id));
const BUTIR: Record<Lensa, Butir[]> = {
  zakat: L.tier1Items.map((x) => ({ nama: x.label, isi: x.desc, w: punya(x.id) })),
  negara: L.tier2Wajah.map((x) => ({ nama: x.label, w: punya(x.id) })),
  dunia: [...new Set(URUTAN.map((w) => WAJAH[w].sdg.no))].sort((a, b) => a - b).map((n) => { const w = URUTAN.filter((x) => WAJAH[x].sdg.no === n); return { nama: `${n}. ${WAJAH[w[0]].sdg.nama}`, w }; }),
};
const lihatDari = (w: IdWajah): Array<[Lensa, string]> => { const z = BUTIR.zakat.find((x) => x.w.includes(w)), n = BUTIR.negara.find((x) => x.w.includes(w)), H: Array<[Lensa, string]> = []; if (z) H.push(["zakat", z.nama]); if (n) H.push(["negara", n.nama]); H.push(["dunia", `SDG ${WAJAH[w].sdg.no}: ${WAJAH[w].sdg.nama}`]); return H; };

export interface Prop { D: Data; t: Tempat | null; awal?: IdWajah | null; sukaAwal?: IdSuka | ""; onPilih: (w: IdWajah, s: IdSuka) => void; onLanjut: (ke: "obor" | "jalan") => void; onLain: (o: string) => void; onTulisan: () => void; onKembali: () => void }
export default function KampungSeratus({ D, t, awal, sukaAwal, onPilih, onLanjut, onLain, onTulisan, onKembali }: Prop) {
  const diam = Boolean(useReducedMotion()), kanvas = useRef<HTMLCanvasElement>(null), adegan = useRef<Kampung | null>(null), suara = useRef<Suara | null>(null), gelembung = useRef<Partial<Record<IdWajah, HTMLButtonElement | null>>>({}), tandaAku = useRef<HTMLSpanElement>(null), lembar = useRef<HTMLDivElement>(null);
  const [siap, setSiap] = useState(false), [cerita, setCerita] = useState(awal ? -1 : 0), [w, setW] = useState<IdWajah | null>(null), [langkah, setLangkah] = useState<"dengar" | "suka" | "ubah" | "jadi">("dengar"), [s, setS] = useState<IdSuka | "">(""), [masa, setMasa] = useState(0);
  const [lensa, setLensa] = useState<Lensa | null>(null), [butir, setButir] = useState<Butir | null>(null), [sapa, setSapa] = useState<{ x: number; y: number; k: string } | null>(null), [bunyi, setBunyi] = useState(false);
  const H = useMemo(() => hitungWarga(D, t), [D, t]), nama = namaTempat(D, t) || "Indonesia", jiwa = t?.desa ? t.desa[2] : ((t && D.kab[t.kode]) || D.nas)[1];
  const C = useMemo(() => [{ ...K.buka(nama, ribu(jiwa)), w: null }, { ...K.lansia(String(H.warga.lansia)), w: ["lansia"] as IdWajah[] }, { ...K.uang(String(H.warga.uang)), w: ["uang"] as IdWajah[] }, { ...K.kamu, w: null }], [H, nama, jiwa]);
  const buka = useCallback((x: IdWajah) => { suara.current?.ketuk(); setCerita(-1); setLensa(null); setButir(null); setSapa(null); setW(x); setLangkah("dengar"); setS(""); setMasa(0); adegan.current?.lensa(null); adegan.current?.ubah(null); adegan.current?.dekati(x); }, []);
  const jauh = useRef(true); jauh.current = !w;
  const mulai = useRef(buka); mulai.current = buka;
  useEffect(() => {
    let hidup = true; const c = kanvas.current!; const pilih = (e: Event) => mulai.current((e as CustomEvent<IdWajah>).detail); c.addEventListener("tokoh", pilih);
    void import("@/kampung/adegan").then(({ Kampung }) => {
      if (!hidup) return; let jam = 0;
      try {
        adegan.current = new Kampung(c, { warga: H.warga, anak: H.anak, lansia: H.warga.lansia, benih: nama, diam, onSiap: () => { setSiap(true); if (awal) mulai.current(awal); }, onSapa: (x, y) => { window.clearTimeout(jam); setSapa({ x, y, k: SAPA[Math.floor(Math.random() * SAPA.length)] }); jam = window.setTimeout(() => setSapa(null), 1700); } }, (P, a) => {
          const G: Array<[number, number, number]> = []; // Yang paling bawah dulu; yang bertumpuk didorong naik.
          for (const x of [...URUTAN].sort((m, n) => (P[n]?.y ?? 0) - (P[m]?.y ?? 0))) { const b = gelembung.current[x], p = P[x]; if (!b || !p) continue; const l = b.offsetWidth / 2, sx = Math.min(Math.max(p.x, l + 6), c.clientWidth - l - 6); let sy = Math.max(b.tabIndex === 0 && jauh.current ? 118 : 62, p.y); if (b.tabIndex === 0) { for (const [gx, gy, gl] of G) if (Math.abs(gx - sx) < gl + l && Math.abs(gy - sy) < 36) sy = gy - 36; G.push([sx, sy, l]); } b.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-100%)`; b.style.visibility = p.depan ? "visible" : "hidden"; }
          if (tandaAku.current && a) tandaAku.current.style.transform = `translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px) translate(-50%,-100%)`;
        });
      } catch { onTulisan(); }
    }, () => { if (hidup) onTulisan(); });
    return () => { hidup = false; c.removeEventListener("tokoh", pilih); adegan.current?.buang(); adegan.current = null; suara.current?.buang(); suara.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { const e = lembar.current, ukur = () => { const b = e?.getBoundingClientRect(); if (!b || !w) adegan.current?.geser(0); else if (window.innerWidth >= 900) adegan.current?.geser(0, b.width); else adegan.current?.geser(b.height); }; ukur(); if (!e) return; const r = new ResizeObserver(ukur); r.observe(e); return () => r.disconnect(); }, [w, siap]);
  useEffect(() => { if (cerita < 0 || !siap) return; const x = C[cerita].w; adegan.current?.lensa(x); if (cerita === 3) adegan.current?.keAku(); else adegan.current?.pulang(); }, [cerita, siap, C]);
  const pulang = () => { setW(null); adegan.current?.ubah(null); adegan.current?.lensa(null); adegan.current?.pulang(); }, sorot = (b: Butir | null) => { setButir(b); adegan.current?.lensa(b?.w.length ? b.w : null); if (b) adegan.current?.pulang(); }, bukaLensa = (x: Lensa | null) => { setLensa(x); sorot(null); };
  const suka = (x: IdSuka) => { setS(x); setMasa(0); setLangkah("ubah"); suara.current?.ketuk(); if (w) adegan.current?.ubah(w, 0); }, ubahMasa = (n: number) => { setMasa(n); if (w) adegan.current?.ubah(w, n); suara.current?.tumbuh(n); };
  const gantiSuara = () => { if (suara.current) { suara.current.buang(); suara.current = null; setBunyi(false); } else { setBunyi(true); void import("@/kampung/suara").then((m) => { suara.current ??= new m.Suara(); }); } };
  const mundur = () => { if (w && langkah === "jadi") { setMasa(2); setLangkah("ubah"); } else if (w && langkah !== "dengar") { setLangkah(langkah === "ubah" ? "suka" : "dengar"); adegan.current?.ubah(null); } else if (w) pulang(); else if (lensa) bukaLensa(null); else onKembali(); };
  const tampil = (x: IdWajah) => (w ? w === x && langkah === "dengar" : cerita < 0 && (!butir || butir.w.includes(x)));
  return <main className="fixed inset-0 z-40 select-none overflow-hidden bg-[#bfe6f5] text-[#22304a]" style={{ background: "linear-gradient(#a9dcf2, #e4f5ec 78%)" }}>
    <h1 className="sr-only">{nama}</h1>
    <canvas ref={kanvas} aria-hidden className={cn("absolute inset-0 h-full w-full touch-none transition-opacity duration-700", siap ? "opacity-100" : "opacity-0")} />
    {!siap && <p role="status" className={cn(tegas, "absolute inset-0 grid place-items-center text-3xl")}>{nama}</p>}
    <div className={cn("pointer-events-none absolute inset-0 transition-opacity duration-500", siap ? "" : "opacity-0")}>
      {URUTAN.map((x) => <button key={x} type="button" ref={(e) => { gelembung.current[x] = e; }} tabIndex={tampil(x) ? 0 : -1} aria-label={`${UCAP[x]}. ${WAJAH[x].label}`} aria-hidden={!tampil(x)} onClick={() => buka(x)} className={cn("absolute left-0 top-0 whitespace-nowrap pb-2.5 focus-visible:outline-none", tampil(x) ? "pointer-events-auto" : "pointer-events-none")}>
        <span className={cn("ekor block origin-bottom rounded-2xl bg-white px-2.5 py-1 font-tulis text-[1.05rem] font-bold leading-tight transition-transform duration-300 hover:bg-[#fff3cf] md:text-xl", tinta, "border-2", tampil(x) ? "scale-100" : "scale-0")}>{UCAP[x]}</span></button>)}
      <span ref={tandaAku} className={cn("absolute left-0 top-0 pb-2.5", (cerita === 3 || (w && (langkah === "ubah" || langkah === "jadi"))) ? "" : "hidden")}><span className={cn(tinta, tegas, "ekor block rounded-full border-2 bg-[#ffc22e] px-3 py-0.5 text-base")}>kamu</span></span>
      {sapa && <span className="absolute left-0 top-0 pb-6" style={{ transform: `translate(${sapa.x}px,${sapa.y}px) translate(-50%,-100%)` }}><span className={cn(tinta, "ekor block whitespace-nowrap rounded-2xl border-2 bg-white px-2.5 py-1 font-tulis text-lg font-bold leading-tight duration-200 animate-in zoom-in-50")}>{sapa.k}</span></span>}
    </div>
    <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 [&>*]:pointer-events-auto">
      <button type="button" aria-label={K.kembali} onClick={mundur} className={cn(kecil, "grid w-11 place-items-center px-0")}><ArrowLeft aria-hidden className="h-5 w-5" /></button>
      {cerita < 0 && !w && <div className="!pointer-events-none flex-1 pt-0.5"><p className={cn(tegas, "text-2xl leading-none md:text-3xl")}>{nama}</p><p className="mt-1 text-base font-medium leading-snug">{K.petunjuk}</p></div>}
      <button type="button" aria-label={K.suara} aria-pressed={bunyi} onClick={gantiSuara} className={cn(kecil, "grid w-11 shrink-0 place-items-center px-0")}>{bunyi ? <Volume2 aria-hidden className="h-5 w-5" /> : <VolumeX aria-hidden className="h-5 w-5" />}</button>
    </header>
    {siap && cerita >= 0 && <Lembar><p className={cn(tegas, "text-[2rem] leading-[1.02] md:text-4xl")}>{C[cerita].besar}</p><p className="mt-2 text-lg leading-snug">{C[cerita].isi}</p><div className="mt-5 flex items-center justify-between gap-4"><button type="button" className={utama} onClick={() => { suara.current?.ketuk(); if (cerita < 3) setCerita(cerita + 1); else { setCerita(-1); adegan.current?.lensa(null); adegan.current?.pulang(); } }}>{cerita < 3 ? K.lanjut : K.keliling}</button>{cerita < 3 && <button type="button" className="min-h-11 text-base font-semibold underline underline-offset-4" onClick={() => { setCerita(-1); adegan.current?.lensa(null); adegan.current?.pulang(); }}>{K.lewati}</button>}</div></Lembar>}
    {siap && cerita < 0 && !w && <footer className="absolute inset-x-0 bottom-0 space-y-2 p-3 min-[900px]:bottom-3 min-[900px]:left-5 min-[900px]:right-auto min-[900px]:w-[440px]">
      {lensa && <div className={cn(tinta, "rounded-3xl bg-white p-4 pb-3 duration-300 animate-in slide-in-from-bottom-4 motion-reduce:animate-none")}><div className="flex items-start justify-between gap-3"><p aria-live="polite" className="text-base font-medium leading-snug">{butir ? (butir.w.length ? K.nyala(butir.isi ? `${butir.nama}: ${butir.isi}` : butir.nama) : `${butir.nama}${butir.isi ? `: ${butir.isi}` : ""}. ${K.belum}`) : K.lensaIsi[lensa]}</p><button type="button" aria-label={K.tutup} className="-m-2 grid h-11 w-11 shrink-0 place-items-center" onClick={() => bukaLensa(null)}><X aria-hidden className="h-5 w-5" /></button></div>
        {butir && !butir.w.length && <button type="button" className={cn(utama, "mt-3 min-h-11 text-base")} onClick={() => onLain(butir.nama)}>{K.kenal}</button>}
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">{[...BUTIR[lensa], ...(lensa === "negara" ? L.tier2Kategori.map((x) => ({ nama: x, w: [] as IdWajah[] })) : [])].map((b) => <button key={b.nama} type="button" aria-pressed={butir?.nama === b.nama} onClick={() => sorot(butir?.nama === b.nama ? null : b)} className={cn(tinta, "min-h-11 shrink-0 rounded-full border-2 px-3.5 text-base font-semibold", butir?.nama === b.nama ? "bg-[#ffc22e]" : b.w.length ? "bg-[#dff3ea]" : "bg-white font-medium")}>{b.nama}</button>)}</div></div>}
      <div className={cn(tinta, "rounded-3xl bg-white p-4 pb-1.5")}><p className="text-base font-semibold">{K.lihat}</p><div role="group" aria-label={K.lihat} className={cn(tinta, "mt-2 flex overflow-hidden rounded-full border-2")}>{(["zakat", "negara", "dunia"] as Lensa[]).map((x, i) => <button key={x} type="button" aria-pressed={lensa === x} onClick={() => bukaLensa(lensa === x ? null : x)} className={cn("min-h-11 flex-1 text-base font-bold hover:bg-[#fff3cf]", i && "border-l-2 border-[#22304a]", lensa === x && "bg-[#ffc22e]")}>{K.lensa[x]}</button>)}</div>
        <div className="mt-1 flex flex-wrap justify-between gap-x-5 text-base"><button type="button" className="min-h-11 underline underline-offset-4" onClick={() => onLain("")}>{K.lain}</button><button type="button" className="min-h-11 underline underline-offset-4" onClick={onTulisan}>{K.tulisan}</button></div></div></footer>}
    {w && <Lembar isi={lembar} samping>{langkah === "dengar" ? <div key={w}>
        {WAJAH[w].rasa.map((k, i) => <p key={k} className="mb-2 font-tulis text-[1.45rem] font-bold leading-[1.25] fill-mode-both duration-700 animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none" style={{ animationDelay: `${350 + i * 1500}ms` }}>{k}</p>)}
        <p className="mt-4 text-base font-medium leading-snug">{angka(D, t, w)}.</p>
        <p className="mt-4 text-base">{K.sama}</p><div className="mt-2 flex flex-wrap gap-1.5">{lihatDari(w).map(([l, n]) => <button key={l} type="button" onClick={() => { const b = BUTIR[l].find((x) => x.w.includes(w)) ?? null; setW(null); setLensa(l); sorot(b); }} className={cn(tinta, "min-h-10 rounded-full border-2 bg-[#dff3ea] px-3 text-left text-base font-semibold leading-tight")}>{n}</button>)}</div>
        {(w === "nikah" || w === "kerja") && <Link to="/bila-tidak-baik-baik-saja" className="mt-3 flex min-h-11 items-center text-base font-medium underline underline-offset-4">Kalau ini kamu, ada yang bisa membantu</Link>}
        <div className="sticky -bottom-6 -mx-1 mt-2 bg-white px-1 pb-6 pt-3"><button type="button" className={cn(utama, "w-full")} onClick={() => (sukaAwal ? suka(sukaAwal) : setLangkah("suka"))}>{K.bantu}</button></div></div>
      : langkah === "suka" ? <div><p className={cn(tegas, "text-3xl leading-none")}>{K.suka}</p><div className="mt-4 grid grid-cols-2 gap-2">{(Object.keys(SUKA) as IdSuka[]).map((x) => { const I = IKON[x]; return <button key={x} type="button" onClick={() => suka(x)} className={cn(tinta, "flex min-h-14 items-center gap-2.5 rounded-2xl border-2 bg-white px-3 py-1.5 text-left text-base font-semibold leading-tight hover:bg-[#fff3cf]", s === x && "bg-[#ffc22e]")}><I aria-hidden className="h-6 w-6 shrink-0" />{SUKA[x].label}</button>; })}</div></div>
      : langkah === "jadi" && s ? <div><p className="font-tulis text-[1.45rem] font-bold leading-[1.25]">{T.tulisan(WAJAH[w].pendek, namaTempat(D, t), SUKA[s].label)}</p><p className="mt-3 text-base font-medium leading-snug">{T.kecil}: {WAJAH[w].ide[s][0]}</p>
        <blockquote className="mt-4 text-base leading-relaxed">“{L.hadith.teks}” <cite className="not-italic">{L.hadith.rujukan}</cite></blockquote>
        <div className="mt-4 grid gap-2.5"><button type="button" className={utama} onClick={() => onLanjut("obor")}>{T.mulai}</button><button type="button" className={cn(utama, "bg-white hover:bg-[#fff3cf]")} onClick={() => onLanjut("jalan")}>{T.rancang}</button></div>
        <div className="mt-1 flex flex-wrap justify-between gap-x-5 text-base"><Link to="/kisah" className="flex min-h-11 items-center underline underline-offset-4">{T.kisah}</Link><button type="button" className="min-h-11 underline underline-offset-4" onClick={pulang}>{T.ulang}</button></div></div>
      : s && <div><div role="group" aria-label="Waktu" className={cn(tinta, "flex overflow-hidden rounded-full border-2 bg-white")}>{K.masa.map((x, i) => <button key={x} type="button" aria-pressed={masa === i} onClick={() => ubahMasa(i)} className={cn("min-h-11 flex-1 px-1.5 text-[0.95rem] font-bold leading-tight", i && "border-l-2 border-[#22304a]", masa === i && "bg-[#ffc22e]")}>{x}</button>)}</div>
        <div aria-live="polite" key={masa} className="min-h-[6.5rem] pt-4 duration-500 animate-in fade-in motion-reduce:animate-none">{masa > 0 && <p className="text-base">{K.bayang}</p>}<p className={cn(tegas, "text-[1.4rem] leading-[1.18]")}>{masa === 1 ? SETAHUN[s] : WAJAH[w].ide[s][masa ? 1 : 0]}</p></div>
        <div className="mt-4 flex items-center gap-4"><button type="button" className={cn(utama, "flex-1")} onClick={() => { onPilih(w, s); if (masa < 2) adegan.current?.ubah(w, 2); suara.current?.tumbuh(2); setLangkah("jadi"); }}>{K.jalan}</button><button type="button" className="min-h-11 text-base font-semibold underline underline-offset-4" onClick={() => { setLangkah("suka"); adegan.current?.ubah(null); }}>{K.ganti}</button></div></div>}</Lembar>}
  </main>;
}
function Lembar({ children, isi, samping }: { children: ReactNode; isi?: React.Ref<HTMLDivElement>; samping?: boolean }) {
  return <div ref={isi} className={cn(tinta, "absolute inset-x-0 bottom-0 max-h-[62svh] select-text overflow-y-auto rounded-t-[28px] border-x-0 border-b-0 bg-white p-5 pb-6 duration-300 animate-in slide-in-from-bottom-8 motion-reduce:animate-none min-[900px]:rounded-[28px] min-[900px]:border-[2.5px] min-[900px]:p-7", samping ? "min-[900px]:bottom-6 min-[900px]:left-auto min-[900px]:right-6 min-[900px]:top-auto min-[900px]:max-h-[calc(100svh-7rem)] min-[900px]:w-[410px]" : "min-[900px]:bottom-8 min-[900px]:left-8 min-[900px]:right-auto min-[900px]:w-[440px]")}>{children}</div>;
}

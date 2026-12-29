// Lapisan di atas adegan kampung: ucapan warga, tiga cara melihat, lembar satu orang, dan perubahan yang dibawa siswa.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Clapperboard, Calculator, GraduationCap, MessageCircle, Moon, Sprout, Store, Sun, Users, Volume2, VolumeX, Wrench, X, type LucideIcon } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { HIDUP, IDE_LAIN, KAMPUNG as K, SAPA, SETAHUN, UCAP } from "@/data/kampungContent";
import { jalanBaktiContent as JB } from "@/data/jalanBaktiContent";
import { SUKA, TEKS_SERATUS as T, URUTAN, WAJAH, type IdSuka, type IdWajah } from "@/data/seratusContent";
import { angka, bentangDari, hitungWarga, idePeduli, namaTempat, pendek, ribu, type Data, type Peduli, type Tempat } from "@/lib/seratus";
import { mintaKampung, type JalanKampung } from "@/lib/alurBakti";
import { hitungSkill, janji as cariJanji, nyata, RUPA_SUKA, SKILL, tebakSuka, tinggiSkill } from "@/lib/kampungku";
import { bacaKisah, type Catatan } from "@/lib/kisah";
import { bacaObor, simpanObor, type Hasil, type Kebaikan } from "@/lib/obor";
import { hariIni } from "@/lib/penanggalan";
import RujukanDistress from "@/components/RujukanDistress";
import type { TingkatDistress } from "@/lib/distress";
import { gayaDari } from "@/kampung/gaya";
import { RUPA, type Rupa } from "@/kampung/rupa";
import { Ceritakan, KebunSkill, Lapor, Rumah, TulisSendiri } from "./KampungHidup";
import { kecil, tegas, tinta, utama } from "./gayaKampung";
import type { IdTokoh, Kampung, Waktu } from "@/kampung/adegan";
import type { Suara } from "@/kampung/suara";
import { cn } from "@/lib/utils";

const IKON: Record<IdSuka, LucideIcon> = { ngobrol: MessageCircle, gambar: Clapperboard, ngoprek: Wrench, jualan: Store, hitung: Calculator, ajar: GraduationCap, alam: Sprout, kumpul: Users };
const L = JB.lensaKepedulian; type Lensa = "zakat" | "negara" | "dunia"; interface Butir { nama: string; w: IdWajah[]; isi?: string }
const punya = (id: string) => URUTAN.filter((w) => WAJAH[w].peduli.includes(id));
const BUTIR: Record<Lensa, Butir[]> = {
  zakat: L.tier1Items.map((x) => ({ nama: x.label, isi: x.desc, w: punya(x.id) })),
  negara: L.tier2Wajah.map((x) => ({ nama: x.label, w: punya(x.id) })),
  dunia: [...new Set(URUTAN.map((w) => WAJAH[w].sdg.no))].sort((a, b) => a - b).map((n) => { const w = URUTAN.filter((x) => WAJAH[x].sdg.no === n); return { nama: `${n}. ${WAJAH[w[0]].sdg.nama}`, w }; }),
};
const lihatDari = (w: IdWajah): Array<[Lensa, string]> => { const z = BUTIR.zakat.find((x) => x.w.includes(w)), n = BUTIR.negara.find((x) => x.w.includes(w)), H: Array<[Lensa, string]> = []; if (z) H.push(["zakat", z.nama]); if (n) H.push(["negara", n.nama]); H.push(["dunia", `SDG ${WAJAH[w].sdg.no}: ${WAJAH[w].sdg.nama}`]); return H; };

type IdGelembung = IdTokoh | "rumahku" | "kebun";
type Panel = "rumah" | "kebun" | "lapor" | "berubah" | "siapa";
const GELEMBUNG: IdGelembung[] = [...URUTAN, "lain", "rumahku", "kebun"], LANGIT: Record<Waktu, string> = { pagi: "linear-gradient(#ffd9c0, #e9f3ee 78%)", siang: "linear-gradient(#a9dcf2, #e4f5ec 78%)", sore: "linear-gradient(#f4a37e, #ffe3bd 78%)", malam: "linear-gradient(#0f1940, #31477f 78%)" };
const jamKini = (): Waktu => { const j = new Date().getHours() + new Date().getMinutes() / 60; return j >= 5 && j < 9 ? "pagi" : j >= 9 && j < 16.5 ? "siang" : j >= 16.5 && j < 18.3 ? "sore" : "malam"; };
const SS_LANJUT = "sulu_kampung_lanjut";
export interface Prop { D: Data; t: Tempat | null; awal?: IdWajah | null; sukaAwal?: IdSuka | ""; uid: string | null; kenal: boolean; onPilih: (p: Pick<Peduli, "w" | "s"> & Partial<Peduli>) => void; onLanjut: (ke: "obor" | "jalan") => void; onTulisan: () => void; onKembali: () => void }
export default function KampungSeratus({ D, t, awal, sukaAwal, uid, kenal, onPilih, onLanjut, onTulisan, onKembali }: Prop) {
  const diam = Boolean(useReducedMotion()), kanvas = useRef<HTMLCanvasElement>(null), adegan = useRef<Kampung | null>(null), suara = useRef<Suara | null>(null), gelembung = useRef<Partial<Record<IdGelembung, HTMLButtonElement | null>>>({}), tandaAku = useRef<HTMLSpanElement>(null), lembar = useRef<HTMLDivElement>(null);
  const [siap, setSiap] = useState(false), [cerita, setCerita] = useState(awal || kenal ? -1 : 0), [w, setW] = useState<IdTokoh | null>(null), [langkah, setLangkah] = useState<"dengar" | "suka" | "ubah" | "jadi">("dengar"), [s, setS] = useState<IdSuka | "">(""), [masa, setMasa] = useState(0);
  const [lensa, setLensa] = useState<Lensa | null>(null), [butir, setButir] = useState<Butir | null>(null), [sapa, setSapa] = useState<{ x: number; y: number; k: string } | null>(null), [bunyi, setBunyi] = useState(false);
  // Di layar sempit warga bersahutan bergantian, supaya kampungnya tetap kelihatan. Semua orang tetap bisa diketuk.
  const [sempit] = useState(() => window.innerWidth < 700), [putar, setPutar] = useState(0), giliran = URUTAN.filter((_, i) => i % 3 === putar % 3);
  useEffect(() => { if (!sempit) return; const j = window.setInterval(() => setPutar((x) => x + 1), 4200); return () => window.clearInterval(j); }, [sempit]);
  const [panel, setPanel] = useState<Panel | null>(null), [skill, setSkill] = useState<string | null>(null), [lainO, setLainO] = useState(""), [waktu, setWaktu] = useState<Waktu>(jamKini), [khas, setKhas] = useState<{ j: JalanKampung | null; a: string; galat: string; tolong: TingkatDistress | null; tunggu: boolean } | null>(null), nomor = useRef(0);
  const [KC, setKC] = useState<Catatan[]>([]), [O, setO] = useState<Kebaikan[]>([]), [gagalJuga, setGagalJuga] = useState(false);
  const NS = useMemo(() => hitungSkill(KC, O), [KC, O]), N = useMemo(() => nyata(KC, O), [KC, O]), P = useMemo(() => cariJanji(KC, O), [KC, O]), isiKini = useRef({ N, S: SKILL.map((x) => tinggiSkill(NS[x])) }); isiKini.current = { N, S: SKILL.map((x) => tinggiSkill(NS[x])) };
  useEffect(() => { let hidup = true; void Promise.all([bacaKisah(uid), bacaObor(uid)]).then(([k, o]) => { if (hidup) { setKC(k); setO(o); } }); return () => { hidup = false; }; }, [uid, langkah]);
  useEffect(() => { if (siap) adegan.current?.isiNyata(isiKini.current.N, isiKini.current.S); }, [N, NS, siap]);
  const H = useMemo(() => hitungWarga(D, t), [D, t]), nama = namaTempat(D, t) || "Indonesia", jiwa = t?.desa ? t.desa[2] : ((t && D.kab[t.kode]) || D.nas)[1];
  const C = useMemo(() => [{ ...K.buka(nama, ribu(jiwa)), w: null }, { ...K.lansia(String(H.warga.lansia)), w: ["lansia"] as IdWajah[] }, { ...K.uang(String(H.warga.uang)), w: ["uang"] as IdWajah[] }, { ...K.kamu, w: null }], [H, nama, jiwa]);
  const buka = useCallback((x: IdTokoh) => { suara.current?.ketuk(); nomor.current++; setKhas(null); setPanel(null); setCerita(-1); setLensa(null); setButir(null); setSapa(null); setW(x); setLangkah("dengar"); setS(""); setMasa(0); adegan.current?.lensa(null); adegan.current?.ubah(null); adegan.current?.dekati(x); }, []);
  const jauh = useRef(true); jauh.current = !w;
  const mulai = useRef(buka); mulai.current = buka;
  const bukaPanel = (x: Panel | null, sk: string | null = null) => { suara.current?.ketuk(); setSapa(null); setW(null); setLensa(null); setButir(null); adegan.current?.lensa(null); adegan.current?.ubah(null); setCerita(-1); setPanel(x); setSkill(sk); if (x === "rumah") adegan.current?.keRumah(); else if (x === "kebun") adegan.current?.keKebun(); else if (!x) adegan.current?.pulang(); };
  const keTanaman = useRef<(i: number) => void>(() => {}); keTanaman.current = (i) => bukaPanel("kebun", SKILL[i]);
  useEffect(() => {
    let hidup = true; const c = kanvas.current!; const pilih = (e: Event) => mulai.current((e as CustomEvent<IdTokoh>).detail), petik = (e: Event) => keTanaman.current((e as CustomEvent<number>).detail); c.addEventListener("tokoh", pilih); c.addEventListener("tanaman", petik);
    void import("@/kampung/adegan").then(({ Kampung }) => {
      if (!hidup) return; let jam = 0;
      try {
        adegan.current = new Kampung(c, { warga: H.warga, anak: H.anak, lansia: H.warga.lansia, benih: nama, diam, bentang: { gaya: gayaDari(t?.kode ?? null), ...bentangDari(D, t) }, waktu, nyata: isiKini.current.N, skill: isiKini.current.S, onSiap: () => { setSiap(true); if (awal) mulai.current(awal); }, onSapa: (x, y) => { window.clearTimeout(jam); setSapa({ x, y, k: SAPA[Math.floor(Math.random() * SAPA.length)] }); jam = window.setTimeout(() => setSapa(null), 1700); } }, (P, a) => {
          const G: Array<[number, number, number]> = []; // Yang paling bawah dulu; yang bertumpuk didorong naik.
          for (const x of [...GELEMBUNG].sort((m, n) => (P[n]?.y ?? 0) - (P[m]?.y ?? 0))) { const b = gelembung.current[x], p = P[x]; if (!b || !p) continue; const l = b.offsetWidth / 2, sx = Math.min(Math.max(p.x, l + 6), c.clientWidth - l - 6); let sy = Math.max(b.tabIndex === 0 && jauh.current ? 118 : 62, p.y); if (b.tabIndex === 0) { for (const [gx, gy, gl] of G) if (Math.abs(gx - sx) < gl + l && Math.abs(gy - sy) < 36) sy = gy - 36; G.push([sx, sy, l]); } b.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-100%)`; b.style.visibility = p.depan ? "visible" : "hidden"; }
          if (tandaAku.current && a) tandaAku.current.style.transform = `translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px) translate(-50%,-100%)`;
        });
      } catch { onTulisan(); }
    }, () => { if (hidup) onTulisan(); });
    return () => { hidup = false; c.removeEventListener("tokoh", pilih); c.removeEventListener("tanaman", petik); adegan.current?.buang(); adegan.current = null; suara.current?.buang(); suara.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { const e = lembar.current, ukur = () => { const b = e?.getBoundingClientRect(); if (!b || !(w || panel)) adegan.current?.geser(0); else if (window.innerWidth >= 900) adegan.current?.geser(0, b.width); else adegan.current?.geser(b.height); }; ukur(); if (!e) return; const r = new ResizeObserver(ukur); r.observe(e); return () => r.disconnect(); }, [w, panel, siap]);
  useEffect(() => { if (cerita < 0 || !siap) return; const x = C[cerita].w; adegan.current?.lensa(x); if (cerita === 3) adegan.current?.keAku(); else adegan.current?.pulang(); }, [cerita, siap, C]);
  const pulang = () => { nomor.current++; setKhas(null); setPanel(null); setW(null); adegan.current?.ubah(null); adegan.current?.lensa(null); adegan.current?.pulang(); }, sorot = (b: Butir | null) => { setButir(b); adegan.current?.lensa(b?.w.length ? b.w : null); if (b) adegan.current?.pulang(); }, bukaLensa = (x: Lensa | null) => { setLensa(x); sorot(null); };
  const suka = (x: IdSuka) => { nomor.current++; setKhas(null); setS(x); setMasa(0); setLangkah("ubah"); suara.current?.ketuk(); if (w) adegan.current?.ubah(w, 0); }, ubahMasa = (n: number) => { setMasa(n); if (w) adegan.current?.ubah(w, n, n ? rupaKini : null); suara.current?.tumbuh(n); };
  const rupaKini: Rupa = (RUPA as readonly string[]).includes(khas?.j?.rupa ?? "") ? (khas!.j!.rupa as Rupa) : s ? RUPA_SUKA[s] : "saung", info = (x: IdTokoh) => (x === "lain" ? lainO : WAJAH[x].pendek), ide = w === "lain" && s ? IDE_LAIN[s] : w && s ? idePeduli(w, s) : ["", ""];
  const bunyiIde = (n: number) => (khas?.j ? [khas.j.minggu, khas.j.tahun, khas.j.sepuluh][n] : n === 1 && s ? SETAHUN[s] : ide[n ? 1 : 0]);
  /** Tulisan siswa sendiri disambungkan ke orangnya. Bila AI tidak bisa, ide yang paling dekat tetap diberikan. */
  const sambung = async (a: string) => {
    if (!w) return; const n = ++nomor.current; setS(tebakSuka(a)); setMasa(0); setLangkah("ubah"); setKhas({ j: null, a, galat: "", tolong: null, tunggu: true }); adegan.current?.ubah(w, 0);
    const r = await mintaKampung({ tempat: [...new Set([nama, t && (D.kab[t.kode]?.[0] ?? "")])].filter(Boolean).join(", "), lihat: w === "lain" ? lainO : WAJAH[w].label, punya: a, angka: w !== "lain" && angka(D, t, w) ? [`${angka(D, t, w)}.`] : [] });
    if (n !== nomor.current) return; const tolong = "distress" in r ? r.distress : r.pertolongan ?? null;
    setKhas({ j: "hasil" in r ? r.hasil : null, a, galat: "galat" in r ? r.galat : "", tolong, tunggu: false }); if ("hasil" in r) suara.current?.tumbuh(1);
  };
  // Sesudah masuk, tulisan yang tadi langsung disambungkan.
  const lanjutkan = useRef<(x: { w: IdTokoh; a: string; o: string }) => void>(() => {}), [menunggu, setMenunggu] = useState("");
  lanjutkan.current = (x) => { if (x.w === "lain") { setLainO(x.o); adegan.current?.hadirkan(true); } buka(x.w); setMenunggu(x.a); };
  useEffect(() => { if (!siap || !uid) return; try { const x = JSON.parse(sessionStorage.getItem(SS_LANJUT) ?? "null") as { w: IdTokoh; a: string; o: string } | null; sessionStorage.removeItem(SS_LANJUT); if (x?.a && (x.w === "lain" || x.w in WAJAH)) lanjutkan.current(x); } catch { /* mulai seperti biasa */ } }, [siap, uid]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (menunggu && w) { setMenunggu(""); void sambung(menunggu); } }, [menunggu, w]);
  const catat = (h: Hasil, c: string) => {
    if (!P) return; const x: Kebaikan = { id: `janji-${P.w}-${Date.now().toString(36)}`, d: hariIni(), siapa: pendek(P).slice(0, 60), berat: P.w === "lain" ? "tanya" : WAJAH[P.w].berat, aksi: P.k, hasil: h, selesai: hariIni(), ...(c ? { cerita: c } : {}) }, tujuan = P.w;
    setO((o) => [x, ...o]); void simpanObor(x, uid); setGagalJuga(h === "belum"); setPanel("berubah"); suara.current?.tumbuh(h === "belum" ? 0 : 2); if (h === "belum") adegan.current?.keKebun(); else { if (tujuan === "lain") adegan.current?.hadirkan(true); adegan.current?.dekati(tujuan); }
  };
  const gantiWaktu = () => { const x: Waktu = waktu === "malam" ? "siang" : "malam"; setWaktu(x); adegan.current?.gantiWaktu(x); }, hadir = (o: string) => { setLainO(o); setPanel(null); adegan.current?.hadirkan(true); buka("lain"); setLangkah("suka"); };
  const gantiSuara = () => { if (suara.current) { suara.current.buang(); suara.current = null; setBunyi(false); } else { setBunyi(true); void import("@/kampung/suara").then((m) => { suara.current ??= new m.Suara(); }); } };
  const mundur = () => { if (w && langkah === "jadi") { setMasa(2); setLangkah("ubah"); } else if (w && langkah !== "dengar") { setLangkah(langkah === "ubah" ? "suka" : "dengar"); adegan.current?.ubah(null); } else if (w || panel) pulang(); else if (lensa) bukaLensa(null); else onKembali(); };
  const tampil = (x: IdGelembung) => (panel ? false : w ? w === x && langkah === "dengar" : cerita < 0 && (x === "lain" ? Boolean(lainO) && !butir : x === "rumahku" || x === "kebun" ? !butir && !lensa : butir ? butir.w.includes(x) : !sempit || giliran.includes(x))), ucap = (x: IdGelembung) => (x === "lain" ? HIDUP.ucapLain : x === "rumahku" ? HIDUP.rumah : x === "kebun" ? HIDUP.kebun : UCAP[x]), gelap = waktu === "malam";
  return <main className="fixed inset-0 z-40 select-none overflow-hidden bg-[#bfe6f5] text-[#22304a]" style={{ background: LANGIT[waktu] }}>
    <h1 className="sr-only">{nama}</h1>
    <canvas ref={kanvas} aria-hidden className={cn("absolute inset-0 h-full w-full touch-none transition-opacity duration-700", siap ? "opacity-100" : "opacity-0")} />
    {!siap && <p role="status" className={cn(tegas, "absolute inset-0 grid place-items-center text-3xl")}>{nama}</p>}
    <div className={cn("pointer-events-none absolute inset-0 transition-opacity duration-500", siap ? "" : "opacity-0")}>
      {GELEMBUNG.map((x) => <button key={x} type="button" ref={(e) => { gelembung.current[x] = e; }} tabIndex={tampil(x) ? 0 : -1} aria-label={x in WAJAH ? `${ucap(x)}. ${WAJAH[x as IdWajah].label}` : ucap(x)} aria-hidden={!tampil(x)} onClick={() => (x === "rumahku" ? bukaPanel("rumah") : x === "kebun" ? bukaPanel("kebun") : buka(x))} className={cn("absolute left-0 top-0 whitespace-nowrap pb-2.5 focus-visible:outline-none", tampil(x) ? "pointer-events-auto" : "pointer-events-none")}>
        <span className={cn("ekor block origin-bottom rounded-2xl bg-white px-2.5 py-1 font-tulis text-[1.05rem] font-bold leading-tight transition-transform duration-300 hover:bg-[#fff3cf] md:text-xl", tinta, "border-2", (x === "rumahku" || x === "kebun") && "bg-[#ffc22e] hover:bg-[#ffd15c]", tampil(x) ? "scale-100" : "scale-0")}>{ucap(x)}</span></button>)}
      <span ref={tandaAku} className={cn("absolute left-0 top-0 pb-2.5", (cerita === 3 || (w && (langkah === "ubah" || langkah === "jadi"))) ? "" : "hidden")}><span className={cn(tinta, tegas, "ekor block rounded-full border-2 bg-[#ffc22e] px-3 py-0.5 text-base")}>kamu</span></span>
      {sapa && <span className="absolute left-0 top-0 pb-6" style={{ transform: `translate(${sapa.x}px,${sapa.y}px) translate(-50%,-100%)` }}><span className={cn(tinta, "ekor block whitespace-nowrap rounded-2xl border-2 bg-white px-2.5 py-1 font-tulis text-lg font-bold leading-tight duration-200 animate-in zoom-in-50")}>{sapa.k}</span></span>}
    </div>
    <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 [&>*]:pointer-events-auto">
      <button type="button" aria-label={K.kembali} onClick={mundur} className={cn(kecil, "grid w-11 place-items-center px-0")}><ArrowLeft aria-hidden className="h-5 w-5" /></button>
      {cerita < 0 && !w && !panel && <div className={cn("!pointer-events-none flex-1 pt-0.5", gelap && "text-white")}><p className={cn(tegas, "text-2xl leading-none md:text-3xl")}>{nama}</p><p className="mt-1 text-base font-medium leading-snug">{K.petunjuk}</p></div>}
      <div className="flex shrink-0 gap-2"><button type="button" aria-label={gelap ? HIDUP.siang : HIDUP.malam} onClick={gantiWaktu} className={cn(kecil, "grid w-11 place-items-center px-0")}>{gelap ? <Sun aria-hidden className="h-5 w-5" /> : <Moon aria-hidden className="h-5 w-5" />}</button><button type="button" aria-label={K.suara} aria-pressed={bunyi} onClick={gantiSuara} className={cn(kecil, "grid w-11 shrink-0 place-items-center px-0")}>{bunyi ? <Volume2 aria-hidden className="h-5 w-5" /> : <VolumeX aria-hidden className="h-5 w-5" />}</button></div>
    </header>
    {siap && cerita >= 0 && <Lembar><p className={cn(tegas, "text-[2rem] leading-[1.02] md:text-4xl")}>{C[cerita].besar}</p><p className="mt-2 text-lg leading-snug">{C[cerita].isi}</p><div className="mt-5 flex items-center justify-between gap-4"><button type="button" className={utama} onClick={() => { suara.current?.ketuk(); if (cerita < 3) setCerita(cerita + 1); else { setCerita(-1); adegan.current?.lensa(null); adegan.current?.pulang(); } }}>{cerita < 3 ? K.lanjut : K.keliling}</button>{cerita < 3 && <button type="button" className="min-h-11 text-base font-semibold underline underline-offset-4" onClick={() => { setCerita(-1); adegan.current?.lensa(null); adegan.current?.pulang(); }}>{K.lewati}</button>}</div></Lembar>}
    {siap && cerita < 0 && !w && !panel && <footer className="absolute inset-x-0 bottom-0 space-y-2 p-3 min-[900px]:bottom-3 min-[900px]:left-5 min-[900px]:right-auto min-[900px]:w-[440px]">
      {P && !lensa && <div className={cn(tinta, "flex flex-wrap items-center gap-x-3 gap-y-2 rounded-3xl bg-[#ffc22e] p-3 pl-4")}><p className="min-w-[60%] flex-1 text-base leading-snug"><span className="font-bold">{HIDUP.janji}: </span>{P.k}</p><button type="button" className={cn(kecil, "shrink-0 px-3.5")} onClick={() => bukaPanel("lapor")}>{HIDUP.sudah}</button></div>}
      {lensa && <div className={cn(tinta, "rounded-3xl bg-white p-4 pb-3 duration-300 animate-in slide-in-from-bottom-4 motion-reduce:animate-none")}><div className="flex items-start justify-between gap-3"><p aria-live="polite" className="text-base font-medium leading-snug">{butir ? (butir.w.length ? K.nyala(butir.isi ? `${butir.nama}: ${butir.isi}` : butir.nama) : `${butir.nama}${butir.isi ? `: ${butir.isi}` : ""}. ${K.belum}`) : K.lensaIsi[lensa]}</p><button type="button" aria-label={K.tutup} className="-m-2 grid h-11 w-11 shrink-0 place-items-center" onClick={() => bukaLensa(null)}><X aria-hidden className="h-5 w-5" /></button></div>
        {butir && !butir.w.length && <button type="button" className={cn(utama, "mt-3 min-h-11 text-base")} onClick={() => { setLainO(butir.nama); bukaPanel("siapa"); }}>{K.kenal}</button>}
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">{[...BUTIR[lensa], ...(lensa === "negara" ? L.tier2Kategori.map((x) => ({ nama: x, w: [] as IdWajah[] })) : [])].map((b) => <button key={b.nama} type="button" aria-pressed={butir?.nama === b.nama} onClick={() => sorot(butir?.nama === b.nama ? null : b)} className={cn(tinta, "min-h-11 shrink-0 rounded-full border-2 px-3.5 text-base font-semibold", butir?.nama === b.nama ? "bg-[#ffc22e]" : b.w.length ? "bg-[#dff3ea]" : "bg-white font-medium")}>{b.nama}</button>)}</div></div>}
      <div className={cn(tinta, "rounded-3xl bg-white p-4 pb-1.5")}><p className="text-base font-semibold">{K.lihat}</p><div role="group" aria-label={K.lihat} className={cn(tinta, "mt-2 flex overflow-hidden rounded-full border-2")}>{(["zakat", "negara", "dunia"] as Lensa[]).map((x, i) => <button key={x} type="button" aria-pressed={lensa === x} onClick={() => bukaLensa(lensa === x ? null : x)} className={cn("min-h-11 flex-1 text-base font-bold hover:bg-[#fff3cf]", i && "border-l-2 border-[#22304a]", lensa === x && "bg-[#ffc22e]")}>{K.lensa[x]}</button>)}</div>
        <div className="mt-1 flex flex-wrap justify-between gap-x-5 text-base"><button type="button" className="min-h-11 underline underline-offset-4" onClick={() => bukaPanel("siapa")}>{K.lain}</button><button type="button" className="min-h-11 underline underline-offset-4" onClick={onTulisan}>{K.tulisan}</button></div></div></footer>}
    {panel && <Lembar isi={lembar} samping>{panel === "rumah" ? <Rumah uid={uid} /> : panel === "kebun" ? <KebunSkill n={NS} pilih={skill} onPilih={setSkill} onOrang={(x) => buka(x)} /> : panel === "siapa" ? <Ceritakan awal={lainO} onHadir={hadir} /> : panel === "lapor" && P ? <Lapor p={P} onCatat={catat} />
      : <div><p className={cn(tegas, "text-3xl leading-none")}>{gagalJuga ? HIDUP.gagal : HIDUP.berubah}</p><p className="mt-3 text-lg leading-snug">{gagalJuga ? HIDUP.gagalIsi : HIDUP.berubahIsi}</p><div className="mt-5 flex flex-wrap items-center gap-4"><button type="button" className={utama} onClick={() => bukaPanel("kebun")}>{HIDUP.kebun}</button><button type="button" className="min-h-11 text-base font-semibold underline underline-offset-4" onClick={pulang}>{K.keliling}</button></div></div>}</Lembar>}
    {w && <Lembar isi={lembar} samping>{langkah === "dengar" && w === "lain" ? <div><p className="font-tulis text-[1.45rem] font-bold leading-[1.25]">{lainO}</p><button type="button" className={cn(utama, "mt-4 w-full")} onClick={() => setLangkah("suka")}>{K.bantu}</button></div> : langkah === "dengar" && w !== "lain" ? <div key={w}>
        {WAJAH[w].rasa.map((k, i) => <p key={k} className="mb-2 font-tulis text-[1.45rem] font-bold leading-[1.25] fill-mode-both duration-700 animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none" style={{ animationDelay: `${350 + i * 1500}ms` }}>{k}</p>)}
        <p className="mt-4 text-base font-medium leading-snug">{angka(D, t, w)}.</p>
        <p className="mt-4 text-base">{K.sama}</p><div className="mt-2 flex flex-wrap gap-1.5">{lihatDari(w).map(([l, n]) => <button key={l} type="button" onClick={() => { const b = BUTIR[l].find((x) => x.w.includes(w)) ?? null; setW(null); setLensa(l); sorot(b); }} className={cn(tinta, "min-h-10 rounded-full border-2 bg-[#dff3ea] px-3 text-left text-base font-semibold leading-tight")}>{n}</button>)}</div>
        {(w === "nikah" || w === "kerja") && <Link to="/bila-tidak-baik-baik-saja" className="mt-3 flex min-h-11 items-center text-base font-medium underline underline-offset-4">Kalau ini kamu, ada yang bisa membantu</Link>}
        <div className="sticky -bottom-6 -mx-1 mt-2 bg-white px-1 pb-6 pt-3"><button type="button" className={cn(utama, "w-full")} onClick={() => (sukaAwal ? suka(sukaAwal) : setLangkah("suka"))}>{K.bantu}</button></div></div>
      : langkah === "suka" ? <div><p className={cn(tegas, "text-3xl leading-none")}>{K.suka}</p><TulisSendiri onSambung={(a) => void sambung(a)} /><p className="mt-4 text-base">{HIDUP.atau}</p><div className="mt-2 grid grid-cols-2 gap-2">{(Object.keys(SUKA) as IdSuka[]).map((x) => { const I = IKON[x]; return <button key={x} type="button" onClick={() => suka(x)} className={cn(tinta, "flex min-h-14 items-center gap-2.5 rounded-2xl border-2 bg-white px-3 py-1.5 text-left text-base font-semibold leading-tight hover:bg-[#fff3cf]", s === x && "bg-[#ffc22e]")}><I aria-hidden className="h-6 w-6 shrink-0" />{SUKA[x].label}</button>; })}</div></div>
      : langkah === "jadi" && s ? <div><p className="font-tulis text-[1.45rem] font-bold leading-[1.25]">{T.tulisan(info(w), namaTempat(D, t), khas ? "" : SUKA[s].label)}</p><p className="mt-3 text-base font-medium leading-snug">{T.kecil}: {bunyiIde(0)}</p>
        <blockquote className="mt-4 text-base leading-relaxed">“{L.hadith.teks}” <cite className="not-italic">{L.hadith.rujukan}</cite></blockquote>
        <div className="mt-4 grid gap-2.5"><button type="button" className={utama} onClick={() => onLanjut("obor")}>{T.mulai}</button><button type="button" className={cn(utama, "bg-white hover:bg-[#fff3cf]")} onClick={() => onLanjut("jalan")}>{T.rancang}</button></div>
        <div className="mt-1 flex flex-wrap justify-between gap-x-5 text-base"><Link to="/kisah" className="flex min-h-11 items-center underline underline-offset-4">{T.kisah}</Link><button type="button" className="min-h-11 underline underline-offset-4" onClick={pulang}>{T.ulang}</button></div></div>
      : s && <div><div role="group" aria-label="Waktu" className={cn(tinta, "flex overflow-hidden rounded-full border-2 bg-white")}>{K.masa.map((x, i) => <button key={x} type="button" aria-pressed={masa === i} onClick={() => ubahMasa(i)} className={cn("min-h-11 flex-1 px-1.5 text-[0.95rem] font-bold leading-tight", i && "border-l-2 border-[#22304a]", masa === i && "bg-[#ffc22e]")}>{x}</button>)}</div>
        <div aria-live="polite" key={`${masa}${khas?.tunggu}`} className="min-h-[6.5rem] pt-4 duration-500 animate-in fade-in motion-reduce:animate-none">{masa > 0 && <p className="text-base">{K.bayang}</p>}<p className={cn(tegas, "text-[1.4rem] leading-[1.18]")}>{khas?.tunggu ? HIDUP.pikir : bunyiIde(masa)}</p></div>{khas?.tolong && <RujukanDistress tingkat={khas.tolong} />}{khas?.galat && <p className="mt-2 text-base leading-snug">{khas.galat === "masuk" ? HIDUP.galat.masuk : HIDUP.galat.lain} {khas.galat === "masuk" && <Link to="/login" onClick={() => { try { sessionStorage.setItem("sulu.returnTo", "/seratus"); sessionStorage.setItem(SS_LANJUT, JSON.stringify({ w, a: khas.a, o: lainO })); } catch { /* tulisannya diketik ulang */ } }} className="font-semibold underline underline-offset-4">{HIDUP.masuk}</Link>}</p>}
        <div className="mt-4 flex items-center gap-4"><button type="button" className={cn(utama, "flex-1")} disabled={khas?.tunggu} onClick={() => { onPilih({ w, s, k: bunyiIde(0), b: bunyiIde(2), r: rupaKini, ...(w === "lain" ? { o: lainO } : {}), ...(khas ? { a: khas.a } : {}) }); if (masa < 2) adegan.current?.ubah(w, 2, rupaKini); suara.current?.tumbuh(2); setLangkah("jadi"); }}>{K.jalan}</button><button type="button" className="min-h-11 text-base font-semibold underline underline-offset-4" onClick={() => { setLangkah("suka"); adegan.current?.ubah(null); }}>{K.ganti}</button></div></div>}</Lembar>}
  </main>;
}
function Lembar({ children, isi, samping }: { children: ReactNode; isi?: React.Ref<HTMLDivElement>; samping?: boolean }) {
  return <div ref={isi} className={cn(tinta, "absolute inset-x-0 bottom-0 max-h-[62svh] select-text overflow-y-auto rounded-t-[28px] border-x-0 border-b-0 bg-white p-5 pb-6 duration-300 animate-in slide-in-from-bottom-8 motion-reduce:animate-none min-[900px]:rounded-[28px] min-[900px]:border-[2.5px] min-[900px]:p-7", samping ? "min-[900px]:bottom-6 min-[900px]:left-auto min-[900px]:right-6 min-[900px]:top-auto min-[900px]:max-h-[calc(100svh-7rem)] min-[900px]:w-[410px]" : "min-[900px]:bottom-8 min-[900px]:left-8 min-[900px]:right-auto min-[900px]:w-[440px]")}>{children}</div>;
}

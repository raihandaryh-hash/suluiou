// Jendela: satu kisah nyata yang dijalani dengan tangan sendiri. Kata-katanya sedikit; yang bekerja gerak, sunyi, dan warna yang kembali bersama air.
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { Volume2, VolumeX, X } from "lucide-react";
import RujukanDistress from "@/components/RujukanDistress";
import { waBagi } from "@/components/pendamping/bagian";
import { kecil, tegas, tinta, utama } from "@/components/pendamping/gayaKampung";
import { EROH as T, SUMBER_EROH, type Baris } from "@/data/jendelaContent";
import { HARI, rapikanAlur, type Alur, type Laku } from "@/jendela/alur";
import { Panggung } from "@/jendela/panggung";
import { Suara } from "@/kampung/suara";
import { periksaDistress } from "@/lib/distress";
import { LS_AWAL_OBOR } from "@/lib/seratus";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const LS = "sulu_jendela_eroh", baca = () => { try { return rapikanAlur(JSON.parse(localStorage.getItem(LS) ?? "null")); } catch { return null; } };
/** Baris yang muncul sesudah satu tindakan, atau saat adegan dibuka (l kosong). null berarti biarkan yang sedang tampil. */
export function barisUntuk(S: Alur, l: Laku | null): Baris | null {
  const b = T.bersama;
  if (!l) return S.a === "kampung" ? (S.lihat.includes("suami") ? { t: "" } : T.kampung.mula) : S.a === "rumah" ? T.rumah.mula : S.a === "hutan" ? T.kampung.pergi : S.a === "tebing" ? (S.hari ? { t: "" } : T.tebing[0]) : S.a === "gelang" ? T.rumah.utang : S.a === "rt" ? T.rt.mula : S.a === "bersama" ? T.rt.ikut : S.a === "air" ? T.air.mula : S.a === "kini" ? T.kini.mula : { t: "" };
  if (l === "sawah" || l === "tetangga") return T.kampung[l]; if (l === "suami" || l === "anak") return T.rumah[l]; if (l === "gelang") return T.rumah.gelang;
  if (l === "jamur") return S.jamur >= 3 ? T.hutan.dengar : { t: "" }; if (l === "ketuk") return T.tebing[S.hari] ?? null; if (l === "tunjuk") return S.tunjuk === 1 ? T.rt.lihat : null;
  if (l === "bareng") return S.bukit >= 8 ? b.tahun : S.bukit > 0 ? { t: b.bukit(S.bukit) } : S.kali >= 8 ? b.berhenti : S.kali === 1 ? b.mula : null;
  return null;
}
export default function Jendela() {
  const c = useRef<HTMLCanvasElement>(null), P = useRef<Panggung | null>(null), suara = useRef<Suara | null>(null), nav = useNavigate(), diam = Boolean(useReducedMotion()), [simpanan] = useState(baca);
  const [mulai, setMulai] = useState(false), [S, setS] = useState<Alur | null>(null), [aksi, setAksi] = useState<Laku | null>(null), [teks, setTeks] = useState<Baris>({ t: "" }), [bunyi, setBunyi] = useState(false), [gagal, setGagal] = useState(false), [henti, setHenti] = useState(false), [bergerak, setBergerak] = useState(false);
  const nyalakan = useCallback((ya: boolean) => { if (ya && !suara.current) try { suara.current = new Suara(false); } catch { /* perangkat tanpa suara */ } if (!ya) { suara.current?.buang(); suara.current = null; } setBunyi(ya && Boolean(suara.current)); }, []);
  useEffect(() => () => { suara.current?.buang(); suara.current = null; }, []);
  const [dari, setDari] = useState<Alur | null>(null);
  useEffect(() => {
    if (!mulai || !c.current) return; const p = new Panggung(c.current, dari, diam); P.current = p; let hidup = true;
    p.onAksi = setAksi; p.onTempat = (t) => setTeks(t === "tiba" ? T.air.tiba : T.kini.kering); p.onJalan = () => setBergerak(true); p.onBunyi = (b, n) => { const s = suara.current; if (!s) return; if (b === "langkah") s.langkah(); else if (b === "ambil") s.ketuk(); else s.pahat(n ?? 1); };
    p.onAlur = (x, l) => { setS(x); const b = barisUntuk(x, l); if (b) setTeks(b); suara.current?.air(x.a === "air" ? 0.7 : x.a === "hutan" ? x.jamur / 4 : x.a === "bersama" ? 0.25 : 0); if (!l) { try { localStorage.setItem(LS, JSON.stringify(x)); } catch { /* berlaku selama halaman terbuka */ } if (x.a === "akhir") track("jendela_tamat", {}); } else if (x.a === "tebing") try { localStorage.setItem(LS, JSON.stringify(x)); } catch { /* sama */ } };
    void p.siap().catch(() => { if (hidup) setGagal(true); });
    const layak = (e: KeyboardEvent) => !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement), t = (e: KeyboardEvent) => { if (!layak(e)) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (e.type === "keydown" && (k === " " || k === "Enter")) { if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement || e.repeat) return; e.preventDefault(); p.lakukan(); return; } p.tekan(k, e.type === "keydown"); }, lepas = () => { for (const k of ["ArrowLeft", "ArrowRight", "a", "d"]) p.tekan(k, false); p.geser(0); };
    window.addEventListener("keydown", t); window.addEventListener("keyup", t); window.addEventListener("blur", lepas);
    return () => { hidup = false; p.buang(); P.current = null; window.removeEventListener("keydown", t); window.removeEventListener("keyup", t); window.removeEventListener("blur", lepas); };
  }, [mulai, dari, diam]);
  // Kalimatnya pergi sendiri; sesudah itu yang tinggal hanya gambarnya.
  useEffect(() => { if (!teks.t || !S || S.a === "tebing" || S.a === "gelang") return; const j = window.setTimeout(() => setTeks({ t: "" }), 3200 + (teks.t + (teks.oleh ?? "")).length * 55); return () => window.clearTimeout(j); }, [teks, S]);
  const masuk = (x: Alur | null) => { nyalakan(true); setDari(x); setMulai(true); track("jendela_mulai", {}); }, tebing = S?.a === "tebing", pukul = aksi === "ketuk" || aksi === "tunjuk" || aksi === "bareng", bisaLanjut = simpanan && (simpanan.a !== "kampung" || simpanan.lihat.length > 0) && simpanan.a !== "akhir";
  const sentuh = (e: React.PointerEvent<HTMLCanvasElement>) => { const p = P.current; if (!p) return; if (pukul) { p.lakukan(); return; } e.currentTarget.setPointerCapture(e.pointerId); const r = e.currentTarget.getBoundingClientRect(); p.geser(e.clientX - r.left > r.width * 0.45 ? 1 : -1); };
  if (gagal) return <main className="latar-kain grid min-h-screen place-items-center p-6 text-center text-[#22304a]"><div><p className="text-xl font-semibold">Gambarnya gagal dimuat. Coba muat ulang halaman ini.</p><button type="button" className={cn(utama, "mt-4")} onClick={() => window.location.reload()}>Muat ulang</button></div></main>;
  if (S?.a === "akhir") return <Akhir onUlang={() => { try { localStorage.removeItem(LS); } catch { /* tidak apa-apa */ } setS(null); setDari(null); setMulai(false); window.scrollTo(0, 0); }} />;
  return <main className="fixed inset-0 z-40 select-none overflow-hidden bg-[#14121d] text-white">
    {!mulai ? <div className="grid h-full place-items-center overflow-y-auto px-6 py-10"><div className="max-w-md"><h1 className={cn(tegas, "text-[3.1rem] leading-[0.98] text-white md:text-7xl")}>{T.judul}</h1><p className="mt-5 text-xl leading-snug text-white/90">{T.pembuka}</p><div className="mt-8 flex flex-wrap items-center gap-3"><button type="button" className={cn(utama, "min-h-14 px-8 text-xl")} onClick={() => masuk(bisaLanjut ? simpanan : null)}>{bisaLanjut ? T.lanjut : T.mulai}</button>{bisaLanjut && <button type="button" className="min-h-11 px-2 text-lg underline underline-offset-4" onClick={() => masuk(null)}>{T.ulang}</button>}<Link to="/seratus" className="inline-flex min-h-11 items-center px-2 text-lg underline underline-offset-4">{T.keluar}</Link></div></div></div>
      : <><canvas ref={c} aria-label={T.judul} className="absolute inset-0 h-full w-full touch-none" style={{ imageRendering: "pixelated" }} onPointerDown={sentuh} onPointerUp={() => P.current?.geser(0)} onPointerCancel={() => P.current?.geser(0)} onContextMenu={(e) => e.preventDefault()} />
        <div className="absolute right-2 top-2 flex gap-1"><button type="button" aria-label={T.bunyi} aria-pressed={bunyi} className="grid h-11 w-11 place-items-center rounded-full bg-[#14121d]/70" onClick={() => nyalakan(!bunyi)}>{bunyi ? <Volume2 aria-hidden className="h-5 w-5" /> : <VolumeX aria-hidden className="h-5 w-5" />}</button><button type="button" aria-label={T.keluar} className="grid h-11 w-11 place-items-center rounded-full bg-[#14121d]/70" onClick={() => nav("/seratus")}><X aria-hidden className="h-5 w-5" /></button></div>
        <div aria-live="polite" className="pointer-events-none absolute inset-x-0 top-14 flex justify-center px-4">{teks.t && !henti && <div key={teks.t} className="max-w-[34ch] rounded-lg bg-[#14121d]/85 px-4 py-3 text-center duration-1000 animate-in fade-in motion-reduce:animate-none"><p className="text-xl font-semibold leading-snug md:text-2xl">{teks.t}</p>{teks.oleh && <p className="mt-1.5 text-base leading-snug text-white/85">{teks.oleh}</p>}</div>}</div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-5 pb-8">
          {tebing && S && S.hari > 0 && !henti && <p className="rounded-full bg-[#14121d]/80 px-4 py-1 text-lg font-bold tabular-nums">{T.hari(S.hari)}<span className="ml-3 font-normal">{T.sejauh(Math.max(1, Math.round((S.hari / HARI) * 50)))}</span></p>}
          {henti ? <div className={cn(tinta, "pointer-events-auto max-w-sm rounded-3xl bg-[#fdf5e2] p-5")}><p className="text-lg leading-snug">{T.berhenti.t}</p><div className="mt-4 flex flex-wrap gap-2.5"><button type="button" className={utama} onClick={() => setHenti(false)}>{T.besok}</button><button type="button" className={cn(kecil, "min-h-12")} onClick={() => nav("/seratus")}>{T.cukup}</button></div></div>
            : aksi ? <button type="button" className={cn(utama, "pointer-events-auto min-h-14 min-w-[12rem] text-xl")} onClick={() => P.current?.lakukan()}>{T.aksi[aksi]}</button> : !bergerak && S && <p className="rounded-full bg-[#14121d]/80 px-4 py-2 text-lg">{T.jalan}</p>}
          {tebing && S && S.hari >= 8 && !henti && <button type="button" className="pointer-events-auto min-h-11 rounded-full bg-[#14121d]/70 px-4 text-base underline underline-offset-4" onClick={() => setHenti(true)}>{T.pulang}</button>}
        </div></>}
  </main>;
}
function Akhir({ onUlang }: { onUlang: () => void }) {
  const A = T.akhir, [x, setX] = useState(""), nav = useNavigate(), D = periksaDistress(x), isi = x.trim();
  const mulai = () => { try { localStorage.setItem(LS_AWAL_OBOR, JSON.stringify({ berat: "tanya", aksi: A.aksi(isi) })); } catch { /* tetap dibuka tanpa titipan */ } track("jendela_mulai_sendiri", {}); nav("/obor"); };
  return <main className="latar-kain min-h-screen px-5 pb-24 pt-12 text-[#22304a]"><div className="mx-auto max-w-xl">
    <h1 className={cn(tegas, "text-[2.6rem] leading-[1.02] md:text-6xl")}>{A.judul}</h1><p className="mt-5 text-xl leading-snug">{A.isi}</p>
    <form className="mt-10" onSubmit={(e) => { e.preventDefault(); if (isi && !D.cocok) mulai(); }}><label className={cn(tegas, "block text-2xl leading-tight md:text-3xl")}>{A.tanya}<textarea value={x} maxLength={160} rows={2} placeholder={A.contoh} onChange={(e) => setX(e.target.value)} className={cn(tinta, "mt-4 block w-full rounded-2xl bg-white p-4 font-body text-lg font-normal placeholder:text-[#22304a]/60")} /></label>{D.cocok ? <div className="mt-4"><RujukanDistress tingkat={D.tingkat ?? "tanda_berat"} onTutup={() => setX("")} /></div> : <><button type="submit" disabled={!isi} className={cn(utama, "mt-4 disabled:opacity-50")}>{A.simpan}</button><p className="mt-2 text-base">{A.simpanIsi}</p></>}</form>
    <p className="mt-12 text-xl leading-snug">{A.rumah}</p><a href={waBagi(A.wa)} target="_blank" rel="noreferrer" className={cn(kecil, "mt-4 inline-flex min-h-12 items-center")}>{A.kirim}</a>
    <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2"><Link to="/seratus" className={cn(kecil, "inline-flex min-h-12 items-center")}>{A.kampung}</Link><button type="button" className="min-h-11 text-lg underline underline-offset-4" onClick={onUlang}>{T.ulang}</button></div>
    <details className="mt-12 text-lg"><summary className="min-h-11 cursor-pointer py-2 font-semibold underline underline-offset-4">{T.nyata.judul}</summary>{T.nyata.isi.map((k) => <p key={k} className="mt-2 leading-snug">{k}</p>)}<ul className="mt-4 space-y-2">{SUMBER_EROH.map(([n, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer" className="underline underline-offset-4">{n}</a></li>)}</ul></details>
  </div></main>;
}

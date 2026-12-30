// Layar untuk semua kisah yang dijalani: pembuka, kanvas, kalimat yang pergi sendiri, tombol tindakan, dan bunyi alam.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { Volume2, VolumeX, X } from "lucide-react";
import { EROH, type Baris } from "@/data/jendelaContent";
import { Suara } from "@/kampung/suara";
import type { Panggung } from "@/jendela/panggung";
import { cn } from "@/lib/utils";
import { tegas, utama } from "./gayaKampung";
export interface Kisah<S extends { a: string }, A extends string> {
  judul: string; pembuka: string; mulai: string; buat: (c: HTMLCanvasElement, S: S | null, diam: boolean) => Panggung<S, A>; aksi: Record<A, string> | Record<string, string>;
  /** Baris sesudah satu tindakan, atau saat adegan dibuka (l kosong). null: biarkan yang sedang tampil. */
  baris: (S: S, l: A | null) => Baris | null; tempat?: (t: string) => Baris | null; catatan?: (S: S) => ReactNode; bawah?: (S: S) => ReactNode; air?: (S: S) => number; /** Benda di tengah layar, misalnya surat. */ tengah?: (S: S) => ReactNode; malam?: boolean;
  /** Kalimat adegan ini tetap tampil sampai tindakan berikutnya. */
  menetap?: (S: S) => boolean; pukul?: A[]; simpan?: (S: S) => void; keluar?: string;
}
export default function LayarKisah<S extends { a: string }, A extends string>({ K, simpanan, onTamat, tambahan }: { K: Kisah<S, A>; simpanan: S | null; onTamat: (S: S) => void; tambahan?: ReactNode }) {
  const c = useRef<HTMLCanvasElement>(null), P = useRef<Panggung<S, A> | null>(null), suara = useRef<Suara | null>(null), ini = useRef({ K, onTamat }), nav = useNavigate(), diam = Boolean(useReducedMotion()); ini.current = { K, onTamat };
  const [mulai, setMulai] = useState(false), [dari, setDari] = useState<S | null>(null), [S, setS] = useState<S | null>(null), [aksi, setAksi] = useState<A | null>(null), [teks, setTeks] = useState<Baris>({ t: "" }), [bunyi, setBunyi] = useState(false), [gagal, setGagal] = useState(false), [bergerak, setBergerak] = useState(false);
  const nyalakan = useCallback((ya: boolean) => { if (ya && !suara.current) try { suara.current = new Suara(Boolean(ini.current.K.malam)); } catch { /* perangkat tanpa suara */ } if (!ya) { suara.current?.buang(); suara.current = null; } setBunyi(ya && Boolean(suara.current)); }, []);
  useEffect(() => () => { suara.current?.buang(); suara.current = null; }, []);
  useEffect(() => {
    if (!mulai || !c.current) return; const p = ini.current.K.buat(c.current, dari, diam); P.current = p; let hidup = true;
    p.onAksi = setAksi; p.onJalan = () => setBergerak(true); p.onTempat = (t) => { const b = ini.current.K.tempat?.(t); if (b) setTeks(b); if (t === "ujung") ini.current.onTamat(p.S); };
    p.onBunyi = (b, n) => { const s = suara.current; if (!s) return; if (b === "langkah") s.langkah(); else if (b === "ambil") s.ketuk(); else s.pahat(n ?? 1); };
    p.onAlur = (x, l) => { const { K: k } = ini.current; setS(x); const b = k.baris(x, l); if (b) setTeks(b); suara.current?.air(k.air?.(x) ?? 0); if (!l || x.a === "tebing") k.simpan?.(x); if (!l && x.a === "akhir") ini.current.onTamat(x); };
    void p.siap().catch(() => { if (hidup) setGagal(true); });
    const layak = (e: KeyboardEvent) => !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement), t = (e: KeyboardEvent) => { if (!layak(e)) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (e.type === "keydown" && (k === " " || k === "Enter")) { if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement || e.repeat) return; e.preventDefault(); p.lakukan(); return; } p.tekan(k, e.type === "keydown"); }, lepas = () => { for (const k of ["ArrowLeft", "ArrowRight", "a", "d"]) p.tekan(k, false); p.geser(0); };
    window.addEventListener("keydown", t); window.addEventListener("keyup", t); window.addEventListener("blur", lepas);
    return () => { hidup = false; p.buang(); P.current = null; window.removeEventListener("keydown", t); window.removeEventListener("keyup", t); window.removeEventListener("blur", lepas); };
  }, [mulai, dari, diam]);
  // Kalimatnya pergi sendiri; sesudah itu yang tinggal hanya gambarnya.
  useEffect(() => { if (!teks.t || !S || ini.current.K.menetap?.(S)) return; const j = window.setTimeout(() => setTeks({ t: "" }), 3200 + (teks.t + (teks.oleh ?? "")).length * 55); return () => window.clearTimeout(j); }, [teks, S]);
  const masuk = (x: S | null) => { nyalakan(true); setDari(x); setMulai(true); }, sentuh = (e: React.PointerEvent<HTMLCanvasElement>) => { const p = P.current; if (!p) return; if (aksi && K.pukul?.includes(aksi)) { p.lakukan(); return; } e.currentTarget.setPointerCapture(e.pointerId); const r = e.currentTarget.getBoundingClientRect(); p.geser(e.clientX - r.left > r.width * 0.45 ? 1 : -1); }, lepas = () => P.current?.geser(0), pergi = () => nav(K.keluar ?? "/jendela"), catatan = S && K.catatan?.(S);
  if (gagal) return <main className="latar-kain grid min-h-screen place-items-center p-6 text-center text-[#22304a]"><div><p className="text-xl font-semibold">Gambarnya gagal dimuat. Coba muat ulang halaman ini.</p><button type="button" className={cn(utama, "mt-4")} onClick={() => window.location.reload()}>Muat ulang</button></div></main>;
  return <main className="fixed inset-0 z-40 select-none overflow-hidden bg-[#14121d] text-white">
    {!mulai ? <div className="grid h-full place-items-center overflow-y-auto px-6 py-10"><div className="max-w-md"><h1 className={cn(tegas, "text-[3.1rem] leading-[0.98] text-white md:text-7xl")}>{K.judul}</h1><p className="mt-5 text-xl leading-snug text-white/90">{K.pembuka}</p><div className="mt-8 flex flex-wrap items-center gap-3">{K.mulai && <button type="button" className={cn(utama, "min-h-14 px-8 text-xl")} onClick={() => masuk(simpanan)}>{simpanan ? EROH.lanjut : K.mulai}</button>}{tambahan}{simpanan && <button type="button" className="min-h-11 px-2 text-lg underline underline-offset-4" onClick={() => masuk(null)}>{EROH.ulang}</button>}<button type="button" className="min-h-11 px-2 text-lg underline underline-offset-4" onClick={pergi}>{EROH.keluar}</button></div></div></div>
      : <><canvas ref={c} aria-label={K.judul} className="absolute inset-0 h-full w-full touch-none" style={{ imageRendering: "pixelated" }} onPointerDown={sentuh} onPointerUp={lepas} onPointerCancel={lepas} onContextMenu={(e) => e.preventDefault()} />
        <div className="absolute right-2 top-2 flex gap-1"><button type="button" aria-label={EROH.bunyi} aria-pressed={bunyi} className="grid h-11 w-11 place-items-center rounded-full bg-[#14121d]/70" onClick={() => nyalakan(!bunyi)}>{bunyi ? <Volume2 aria-hidden className="h-5 w-5" /> : <VolumeX aria-hidden className="h-5 w-5" />}</button><button type="button" aria-label={EROH.keluar} className="grid h-11 w-11 place-items-center rounded-full bg-[#14121d]/70" onClick={pergi}><X aria-hidden className="h-5 w-5" /></button></div>
        <div aria-live="polite" className="pointer-events-none absolute inset-x-0 top-14 flex justify-center px-4">{teks.t && <div key={teks.t} className="max-w-[34ch] rounded-lg md:max-w-[52ch] bg-[#14121d]/85 px-4 py-3 text-center duration-1000 animate-in fade-in motion-reduce:animate-none"><p className="text-xl font-semibold leading-snug md:text-2xl">{teks.t}</p>{teks.oleh && <p className="mt-1.5 text-base leading-snug text-white/85">{teks.oleh}</p>}</div>}</div>
        {S && K.tengah && <div className="pointer-events-none absolute inset-x-0 top-[15.5rem] flex justify-center px-4 sisi:top-[14.75rem]">{K.tengah(S)}</div>}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-5 pb-8">{catatan && <p className="rounded-2xl bg-[#14121d]/80 px-4 py-1.5 text-center text-lg font-bold leading-snug tabular-nums">{catatan}</p>}{aksi ? <button type="button" className={cn(utama, "pointer-events-auto min-h-14 min-w-[12rem] text-xl")} onClick={() => P.current?.lakukan()}>{(K.aksi as Record<string, string>)[aksi]}</button> : !bergerak && S && <p className="rounded-full bg-[#14121d]/80 px-4 py-2 text-lg">{EROH.jalan}</p>}{S && K.bawah?.(S)}</div></>}
  </main>;
}

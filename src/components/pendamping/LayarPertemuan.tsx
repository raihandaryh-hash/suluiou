// Layar kelas untuk satu pertemuan: kisah satu warga, tebakan bersama, langkahnya, akibatnya, lalu pertanyaan pulang.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import type { Pertemuan } from "@/data/kakakContent";
import { KISAH_KELAS, LANGKAH_KELAS, TEKS_LAYAR as T } from "@/data/layarKelasContent";
import { WAJAH, type IdWajah } from "@/data/seratusContent";
import { WARGA, benangDari } from "@/data/wargaContent";
import { alamatSitus } from "@/lib/alamat";
import { cn } from "@/lib/utils";
import { kecil, tegas, tinta, utama } from "./gayaKampung";

type Layar = { j: "judul" } | { j: "rasa" } | { j: "tebak" } | { j: "langkah"; n: number } | { j: "lalu" } | { j: "tanya" } | { j: "pulang" };
export const susunLayar = (p: Pertemuan): Layar[] => [{ j: "judul" }, { j: "rasa" }, { j: "tebak" }, ...LANGKAH_KELAS[p.id].map((_, n) => ({ j: "langkah" as const, n })), { j: "lalu" }, { j: "tanya" }, { j: "pulang" }];
export default function LayarPertemuan({ p, w, kode, onTutup }: { p: Pertemuan; w: IdWajah; kode: string; onTutup: () => void }) {
  const L = useMemo(() => susunLayar(p), [p]), [i, setI] = useState(0), [buka, setBuka] = useState(false), kotak = useRef<HTMLDivElement>(null), x = L[i], O = WARGA[w], B = benangDari(w).filter((b, n, A) => A.findIndex((c) => (c.dari === w ? c.ke : c.dari) === (b.dari === w ? b.ke : b.dari)) === n).slice(0, 4), akhir = i === L.length - 1;
  const pindah = useCallback((n: number) => setI((k) => Math.max(0, Math.min(L.length - 1, k + n))), [L.length]);
  useEffect(() => { kotak.current?.focus(); const lama = document.body.style.overflow; document.body.style.overflow = "hidden"; const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight" || e.key === "PageDown") pindah(1); else if (e.key === "ArrowLeft" || e.key === "PageUp") pindah(-1); else if (e.key === "Escape") onTutup(); }; window.addEventListener("keydown", k); return () => { window.removeEventListener("keydown", k); document.body.style.overflow = lama; }; }, [pindah, onTutup]);
  const besar = cn(tegas, "text-balance text-[2.5rem] leading-[1.02] md:text-7xl"), tulis = "font-tulis font-bold text-[1.9rem] leading-[1.18] md:text-5xl md:leading-[1.16]", kepala = "text-xl font-semibold md:text-3xl";
  const gelap = x.j === "rasa" || x.j === "tebak", kuning = x.j === "tanya";
  return <div ref={kotak} tabIndex={-1} role="dialog" aria-modal="true" aria-label={p.judul} className={cn("fixed inset-0 z-[60] flex flex-col outline-none transition-colors duration-500 motion-reduce:transition-none print:hidden", gelap ? "bg-[#16233f] text-white" : kuning ? "bg-[#ffc22e] text-[#22304a]" : "bg-[#dff3ea] text-[#22304a]")}>
    <div className="flex items-center justify-between gap-4 px-5 py-4 md:px-10"><span className="text-base font-semibold md:text-xl">{p.judul}</span><button type="button" onClick={onTutup} aria-label={T.tutup} className={cn(kecil, "grid w-11 place-items-center px-0")}><X aria-hidden className="h-5 w-5" /></button></div>
    <div className="flex flex-1 overflow-y-auto px-5 md:px-16"><div key={i} aria-live="polite" className="m-auto w-full max-w-[1100px] py-4 duration-500 animate-in fade-in motion-reduce:animate-none">
      {x.j === "judul" && <><h2 className={cn(tegas, "text-balance text-[3.2rem] leading-[0.95] md:text-8xl")}>{p.judul}</h2><p className="mt-6 text-2xl md:text-4xl">{O.nama}, {O.siapa}.</p><p className="mt-4 text-lg md:text-2xl">{T.menit(p.menit)}</p></>}
      {x.j === "rasa" && <><p className={kepala}>{T.bacaKelas}</p><div className={cn(tulis, "mt-6 space-y-5 md:space-y-8")}>{WAJAH[w].rasa.map((k) => <p key={k}>{k}</p>)}</div></>}
      {x.j === "tebak" && <><h2 className={besar}>{KISAH_KELAS[p.id][0] === w ? KISAH_KELAS[p.id][1] : "Hidup siapa lagi yang ikut tertarik?"}</h2>{!buka ? <><p className="mt-5 text-xl md:text-3xl">{T.tebak}</p><button type="button" className={cn(utama, "mt-8 md:text-2xl")} onClick={() => setBuka(true)}>{T.buka}</button></> : <ul className="mt-7 grid gap-x-10 gap-y-5 md:grid-cols-2">{B.map((b) => <li key={b.dari + b.ke} className="border-t-2 border-white/40 pt-4 duration-500 animate-in fade-in motion-reduce:animate-none"><b className="text-xl text-[#ffc22e] md:text-3xl">{WARGA[b.dari === w ? b.ke : b.dari].nama}</b><span className="mt-1 block text-lg leading-snug md:text-2xl">{b.isi}</span></li>)}</ul>}</>}
      {x.j === "langkah" && <><p className={kepala}>{T.langkah}</p><div className="mt-5 flex items-start gap-5 md:gap-9"><span className={cn(tinta, tegas, "grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#ffc22e] text-4xl md:h-28 md:w-28 md:text-6xl")}>{x.n + 1}</span><h2 className={besar}>{LANGKAH_KELAS[p.id][x.n]}</h2></div></>}
      {x.j === "lalu" && <><p className={kepala}>{T.sesudah}</p><p className={cn(tulis, "mt-5")}>{O.satu[1]}</p><p className="mt-7 text-lg md:text-2xl">{T.rekaan}</p></>}
      {x.j === "tanya" && <><p className={kepala}>{T.tanya}</p><h2 className={cn(besar, "mt-5")}>{p.tanya}</h2></>}
      {x.j === "pulang" && <><h2 className={besar}>{T.kampung}</h2><p className="mt-6 break-words text-2xl font-semibold md:text-5xl">{alamatSitus("/seratus").replace(/^https?:\/\//, "")}</p>{kode && <><p className="mt-7 text-xl md:text-3xl">{T.kode}</p><p className={cn(tegas, "text-7xl leading-none tracking-[0.06em] md:text-9xl")}>{kode}</p></>}</>}
    </div></div>
    <div className="flex items-center justify-between gap-2 px-5 py-5 md:px-10"><button type="button" className={cn(kecil, "px-3 disabled:invisible md:px-4")} disabled={i === 0} onClick={() => pindah(-1)}>{T.mundur}</button><span className="whitespace-nowrap text-base font-semibold tabular-nums">{i + 1} dari {L.length}</span><button type="button" className={cn(utama, "px-5 md:px-6", kuning && "bg-white")} onClick={() => (akhir ? onTutup() : pindah(1))}>{akhir ? T.selesai : T.maju}</button></div>
  </div>;
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { TEKS_UJUNG as T, UJUNG, UKURAN, type IdUjung, type Ukuran } from "@/data/ujungContent";
import { ambilHal, bacaHal, lepasHal } from "@/lib/hal";
import { hariIni } from "@/lib/penanggalan";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";
import { kecil, tegas, tinta, utama } from "./gayaKampung";

/** Penutup halaman bacaan: satu perbuatan sebelum tautan ke bacaan berikutnya. */
export function Ujung({ di, className }: { di: IdUjung; className?: string }) {
  const [u, setU] = useState<Ukuran>("sendiri"), [ambil, setAmbil] = useState(""), x = UJUNG[di][u];
  return <section aria-live="polite" className={cn(tinta, "rounded-[28px] bg-[#ffc22e] p-5 text-left md:p-8", className)}>
    <h2 className={cn(tegas, "text-3xl leading-none md:text-4xl")}>{ambil ? T.sudahAmbil : T.judul}</h2>
    {ambil ? <><p className="mt-4 font-tulis text-2xl font-bold leading-snug">{ambil}</p><p className="mt-3 text-base">{T.simpan}</p><button type="button" className={cn(kecil, "mt-4")} onClick={() => { lepasHal(); setAmbil(""); }}>{T.ganti}</button></>
      : <><p className="mt-3 text-lg leading-snug">{T.isi}</p><div className="mt-5 flex flex-wrap gap-2">{(Object.keys(UKURAN) as Ukuran[]).map((k) => <button key={k} type="button" aria-pressed={u === k} onClick={() => setU(k)} className={cn(tinta, "min-h-11 rounded-full border-2 px-4 text-base font-semibold", u === k ? "bg-[#22304a] text-white" : "bg-white hover:bg-[#fff3cf]")}>{UKURAN[k]}</button>)}</div>
        <p className="mt-5 min-h-[4.2rem] font-tulis text-2xl font-bold leading-snug">{x}</p><button type="button" className={cn(utama, "mt-3 bg-white")} onClick={() => { if (ambilHal(x, hariIni())) { setAmbil(x); track("ujung_ambil", { value: `${di}:${u}` }); } }}>{T.ambil}</button></>}
  </section>;
}

/** Di beranda: menanyakan yang terakhir diambil, sekali, tanpa hitungan dan tanpa teguran. */
export function HalKemarin() {
  const [x, setX] = useState(bacaHal), [j, setJ] = useState<"" | "sudah" | "belum">("");
  if (!x) return null;
  return <section className={cn(tinta, "rounded-[24px] bg-[#ffc22e] p-5")} aria-live="polite"><p className="text-base">{j === "sudah" ? T.bagus : j === "belum" ? T.kecil : T.kembali}</p><p className="mt-1 font-tulis text-2xl font-bold leading-snug">{x.h}</p>
    <div className="mt-4 flex flex-wrap gap-2">{j === "sudah" ? <Link to="/rencana-aksi" className={cn(kecil, "inline-flex items-center")}>{T.terus}</Link> : <><button type="button" className={kecil} onClick={() => { lepasHal(); setJ("sudah"); track("ujung_sudah"); }}>{T.sudah}</button>{!j && <button type="button" className={kecil} onClick={() => setJ("belum")}>{T.belum}</button>}<button type="button" className="min-h-11 px-3 text-base underline underline-offset-4" onClick={() => { lepasHal(); setX(null); }}>{T.hapus}</button></>}</div></section>;
}

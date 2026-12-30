import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { TEKS_LANGKAHKU as T } from "@/data/langkahkuContent";
import { larut, type Bacaan } from "@/lib/langkahku";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";
import { HalKemarin } from "./Ujung";
import { tinta, utama } from "./gayaKampung";

/** Satu langkah untuk orang yang kembali. Pilihan lain ada, tetapi kecil. */
export function LangkahKu({ x, jam = new Date().getHours() }: { x: Bacaan; jam?: number }) {
  const u = x.utama, garis = "inline-flex min-h-11 items-center text-base text-white/90 underline underline-offset-4 hover:text-white";
  return <div className="max-w-xl">
    {larut(jam) && <p className="mb-4 text-lg leading-snug text-[#ffd15c]">{T.malam}</p>}
    {u.id === "hal" ? <HalKemarin /> : <section className={cn(tinta, "rounded-[28px] bg-[#fff3cf] p-5 md:p-7")}>
      <p className="text-lg leading-snug">{u.sapa}</p>{u.apa && <p className="mt-2 font-tulis text-[1.7rem] font-bold leading-[1.15] md:text-4xl">{u.apa}</p>}<p className="mt-3 text-base leading-snug">{u.kenapa}</p>
      <Link to={u.ke} onClick={() => track("langkahku_buka", { value: u.id })} className={cn(utama, "mt-5 inline-flex items-center gap-3")}>{u.tombol}<ArrowRight aria-hidden className="h-5 w-5" /></Link></section>}
    {(x.lain.length > 0 || x.cerita) && <p className="mt-4 flex flex-wrap items-center gap-x-5">{x.lain.length > 0 && <span className="text-base text-white/85">{T.lain}</span>}{x.lain.map((y) => <Link key={y.id} to={y.ke} className={garis}>{y.tombol}</Link>)}{x.cerita && <Link to="/tangga#cerita" className={garis}>{T.berat} {T.beratKe}</Link>}</p>}
  </div>;
}

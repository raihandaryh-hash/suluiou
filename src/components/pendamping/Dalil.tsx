import type { Dalil as D } from "@/data/dalilContent";
import { cn } from "@/lib/utils";
/** Ayat atau hadis penutup: Arabnya, terjemahan terbitan, dan sumber yang bisa dibuka. */
export default function Dalil({ d, className, terang }: { d: D; className?: string; terang?: boolean }) {
  return <figure className={className}>{d.sambung && <p className="text-lg leading-snug">{d.sambung}</p>}<p dir="rtl" lang="ar" className="mt-4 text-right text-[1.9rem] leading-[2.1] [font-family:Amiri,serif]">{d.arab}</p><blockquote className="mt-3 text-xl leading-snug">{d.arti.includes('"') ? d.arti : `“${d.arti}”`}</blockquote><figcaption className={cn("mt-2 text-base", terang ? "text-white/85" : "")}><a href={d.u} target="_blank" rel="noreferrer" className="underline underline-offset-4">{d.rujuk}</a>{d.ut && <>. <a href={d.ut} target="_blank" rel="noreferrer" className="underline underline-offset-4">Terjemahan</a></>}</figcaption></figure>;
}

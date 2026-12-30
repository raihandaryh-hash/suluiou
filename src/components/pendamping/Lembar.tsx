// Potongan lembar yang sama di sisi siswa dan di sisi orang tua.
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
/** Tulisan siswa yang pendek tampil seperti tulisan tangan; yang panjang tetap huruf biasa supaya enak dibaca. */
export const Tulisan = ({ isi }: { isi: string }) => <p className={cn("whitespace-pre-line", isi.length <= 150 ? "font-tulis text-[1.45rem] font-bold leading-[1.25] md:text-[1.7rem]" : "text-lg leading-relaxed")}>{isi}</p>;
export function BagianLembar({ judul, children }: { judul: string; children: ReactNode }) {
  return <section className="border-t-2 border-[#22304a]/15 pt-5 print:break-inside-avoid"><h2 className="text-lg font-semibold leading-snug">{judul}</h2><div className="mt-1.5 space-y-2.5">{children}</div></section>;
}
export const Bukti = ({ judul, isi }: { judul: string; isi: string[] }) => <section className="rounded-[22px] bg-[#dff3ea] p-5 print:break-inside-avoid print:border-2 print:border-[#22304a]"><h2 className="text-lg font-semibold">{judul}</h2><ul className="mt-2 space-y-2">{isi.map((x) => <li key={x} className="flex gap-3 text-lg leading-snug"><Check aria-hidden className="mt-0.5 h-6 w-6 shrink-0" strokeWidth={3} />{x}</li>)}</ul></section>;
/** Baris "label: isi" jalan panjang; labelnya kecil supaya puncak dan langkahnya mudah dibedakan. */
export const Jalan = ({ isi }: { isi: string[] }) => <dl className="space-y-3">{isi.map((x) => { const i = x.indexOf(": "); return <div key={x}><dt className="text-base">{x.slice(0, i)}</dt><dd className="text-lg font-semibold leading-snug">{x.slice(i + 2)}</dd></div>; })}</dl>;

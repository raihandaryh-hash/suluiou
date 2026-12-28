// Bagian bersama Kisahku dan Obor, dari benda yang dikenal tiap siswa: buku tulis bergaris.
// Cetakan milik Sulu memakai huruf cetak; kata-kata siswa sendiri memakai tulisan tangan.
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import Logo from "@/components/Logo";
import { cn } from "@/lib/utils";

const tanggal = () => new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const Ruang = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen bg-white text-[hsl(var(--ink-deep))]">
    <header className="mx-auto flex max-w-[660px] items-end justify-between border-b-2 border-[hsl(var(--tepi))]/70 px-5 pb-3 pt-5"><Logo size="sm" linkTo="/" /><p className="text-sm text-[hsl(var(--ink-deep))]/70">{tanggal()}</p></header>
    <main className="mx-auto max-w-[660px] px-5 pb-24 pt-9">{children}</main>
  </div>
);
export const H1 = ({ children }: { children: ReactNode }) => <h1 className="font-tegas text-[2.5rem] font-extrabold leading-[1.02] tracking-[-0.015em] [font-stretch:80%] [word-spacing:0.06em] md:text-6xl">{children}</h1>;
export const H2 = ({ children }: { children: ReactNode }) => <h2 className="font-tegas text-2xl font-bold leading-tight [font-stretch:88%]">{children}</h2>;
export const utama = "h-auto min-h-[52px] whitespace-normal rounded-[3px] bg-[hsl(var(--brand-navy))] px-7 text-base font-semibold text-white hover:bg-[hsl(var(--ink-deep))]";
export const kedua = "h-auto min-h-[52px] whitespace-normal rounded-[3px] border-2 border-[hsl(var(--brand-navy))] bg-transparent px-7 text-base font-semibold text-[hsl(var(--brand-navy))] hover:bg-[hsl(var(--garis))]/40 hover:text-[hsl(var(--brand-navy))]";
export const senyap = "h-auto min-h-[52px] rounded-[3px] px-1 text-base font-medium text-[hsl(var(--brand-navy))] underline underline-offset-4 hover:bg-transparent hover:text-[hsl(var(--ink-deep))]";
/** Tempat siswa menulis: satu garis buku, tinta pena. */
export const kotak = "rounded-none border-0 border-b-2 border-[hsl(var(--brand-navy))]/50 bg-transparent px-0 font-tulis text-xl text-[hsl(var(--pena))] shadow-none placeholder:font-body placeholder:text-base placeholder:text-[hsl(var(--ink-deep))]/60 focus-visible:border-[hsl(var(--brand-navy))] focus-visible:ring-0 focus-visible:ring-offset-0 md:text-xl";
export const barisGaris = { backgroundImage: "repeating-linear-gradient(transparent 0 31px, hsl(var(--garis)) 31px 32px)" };

/** Pilihan seperti lembar soal: satu baris satu jawaban, dicentang di tepi. */
export function Pilihan<V extends string>({ opsi, nilai, onUbah, label }: { opsi: Array<{ v: V; label: string }>; nilai: V[]; onUbah: (v: V) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="border-t border-[hsl(var(--garis))]">
      {opsi.map((o) => { const on = nilai.includes(o.v); return (
        <button key={o.v} type="button" aria-pressed={on} onClick={() => onUbah(o.v)} className="group flex min-h-[52px] w-full items-stretch border-b border-[hsl(var(--garis))] text-left">
          <span aria-hidden className={cn("flex w-9 shrink-0 items-center border-r", on ? "border-[hsl(var(--tepi))]" : "border-[hsl(var(--tepi))]/50")}>{on && <Check className="h-6 w-6 text-[hsl(var(--pena))]" strokeWidth={3} />}</span>
          <span className={cn("flex-1 self-center py-3 pl-4 text-[17px] leading-snug", on ? "font-semibold text-[hsl(var(--pena))]" : "group-hover:bg-[hsl(var(--garis))]/30")}>{o.label}</span>
        </button>); })}
    </div>
  );
}

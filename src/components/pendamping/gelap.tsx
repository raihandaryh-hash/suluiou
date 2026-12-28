// Bagian bersama untuk halaman berlatar gelap: Kisahku dan Obor.
import type { ReactNode } from "react";
import Logo from "@/components/Logo";
import { cn } from "@/lib/utils";

export const Ruang = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen bg-[hsl(var(--brand-navy))] text-white">
    <header className="mx-auto max-w-[640px] px-5 py-5"><span className="inline-block rounded-md bg-white px-3 py-2"><Logo size="sm" linkTo="/" /></span></header>
    <main className="mx-auto max-w-[640px] px-5 pb-24">{children}</main>
  </div>
);
export const H1 = ({ children }: { children: ReactNode }) => <h1 className="font-heading text-3xl font-semibold leading-tight tracking-tight md:text-4xl">{children}</h1>;
export const H2 = ({ children }: { children: ReactNode }) => <h2 className="font-heading text-xl font-semibold">{children}</h2>;
export const emas = "bg-[hsl(var(--torch-gold))] text-[hsl(var(--ink-deep))] hover:bg-[hsl(var(--torch-gold))]/90";
export const kotak = "border-white/25 bg-white/10 text-base text-white placeholder:text-white/60";

/** Pilihan di atas latar gelap. */
export function Pilihan<V extends string>({ opsi, nilai, onUbah, label }: { opsi: Array<{ v: V; label: string }>; nilai: V[]; onUbah: (v: V) => void; label: string }) {
  return <div role="group" aria-label={label} className="flex flex-wrap gap-2">{opsi.map((o) => { const on = nilai.includes(o.v); return <button key={o.v} type="button" aria-pressed={on} onClick={() => onUbah(o.v)} className={cn("min-h-12 rounded-md border px-4 py-2 text-left text-base transition-colors", on ? "border-[hsl(var(--torch-gold))] bg-[hsl(var(--torch-gold))] font-medium text-[hsl(var(--ink-deep))]" : "border-white/25 text-white hover:border-white/60")}>{o.label}</button>; })}</div>;
}

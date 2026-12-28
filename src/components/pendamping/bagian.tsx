// Bingkai dan bagian kecil untuk halaman orang tua, Guru BK, lembar yang dibaca, dan jawaban.
import type { ReactNode } from "react";
import Logo from "@/components/Logo";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function Bingkai({ children, lebar = "max-w-[720px]" }: { children: ReactNode; lebar?: string }) {
  return (
    <div className="min-h-screen bg-[hsl(var(--bg-scholarly))] print:bg-white">
      <header className={cn("mx-auto px-5 py-5 print:hidden", lebar)}><Logo size="sm" linkTo="/" /></header>
      <main className={cn("mx-auto px-5 pb-20", lebar)}>{children}</main>
    </div>
  );
}
export const Judul = ({ children, sub }: { children: ReactNode; sub?: ReactNode }) => (
  <div className="mb-8">
    <h1 className="font-heading text-2xl font-semibold leading-tight tracking-tight text-[hsl(var(--ink-deep))] md:text-3xl">{children}</h1>
    {sub && <p className="mt-3 text-base leading-relaxed text-[hsl(var(--ink-deep))]/80">{sub}</p>}
  </div>
);
export const Bagian = ({ judul, ajak, children, id }: { judul: string; ajak?: string; children: ReactNode; id?: string }) => (
  <section id={id} className="mt-10 scroll-mt-6 border-t border-border pt-8 print:break-inside-avoid">
    <h2 className="font-heading text-xl font-semibold text-[hsl(var(--ink-deep))]">{judul}</h2>
    {ajak && <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{ajak}</p>}
    <div className="mt-4 space-y-4">{children}</div>
  </section>
);
export const Isi = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <h3 className="text-sm font-semibold text-[hsl(var(--ink-deep))]">{label}</h3>
    <div className="mt-1 whitespace-pre-line text-base leading-relaxed text-[hsl(var(--ink-deep))]/85">{children}</div>
  </div>
);
/** Pilihan berupa tombol; bisa satu atau beberapa. */
export function Pilih<T extends string | number>({ opsi, nilai, onUbah, label }: { opsi: Array<{ v: T; label: string }>; nilai: T[]; onUbah: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {opsi.map((o) => {
        const on = nilai.includes(o.v);
        return (
          <button key={String(o.v)} type="button" aria-pressed={on} onClick={() => onUbah(o.v)}
            className={cn("min-h-11 rounded-md border px-4 py-2 text-left text-[15px] transition-colors", on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-white text-[hsl(var(--ink-deep))] hover:border-primary/50")}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
export function useSalin(berhasil: string, gagal: string) {
  const { toast } = useToast();
  return async (teks: string) => {
    try { await navigator.clipboard.writeText(teks); toast({ title: berhasil }); return true; } catch { toast({ title: gagal, variant: "destructive" }); return false; }
  };
}
export const waBagi = (teks: string) => `https://wa.me/?text=${encodeURIComponent(teks)}`;

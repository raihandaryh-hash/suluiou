import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-5">
      <h2 className="font-heading text-xl font-semibold text-foreground">{title}</h2>
      {subtitle && (
        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}

export function Touchpoint({ ayat, rujukan, framing }: { ayat: string; rujukan: string; framing: string }) {
  return (
    <div className="border-l-4 border-[hsl(var(--torch-gold))] bg-secondary/40 px-4 py-3 text-foreground/90">
      <p>{ayat}</p>
      <p className="text-xs text-muted-foreground mt-1">{rujukan}</p>
      <p className="text-sm text-muted-foreground mt-2">{framing}</p>
    </div>
  );
}

export function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3 py-1.5 text-sm transition-colors text-left",
        active
          ? "border-[hsl(var(--torch-gold))] bg-[hsl(var(--torch-gold))]/10 text-foreground font-medium"
          : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-foreground/40",
      )}
    >
      {children}
    </button>
  );
}

/** Lipatan: isi pendukung tetap ada, tanpa memanjangkan layar. */
export function Lipat({ judul, children, nama }: { judul: string; children: React.ReactNode; nama: string }) {
  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value={nama} className="rounded-lg border border-border px-4" data-uji={`lipat-${nama}`}>
        <AccordionTrigger className="text-left text-sm font-medium text-foreground hover:no-underline">{judul}</AccordionTrigger>
        <AccordionContent className="pt-2">{children}</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { TEXTAREA_CLASS } from "@/components/Scratchpad";

/** Laci Coretan di HP; diunduh saat pertama dibuka. */
export default function LaciCoretan({ text, update, onTutup }: { text: string; update: (v: string) => void; onTutup: () => void }) {
  return (
    <Drawer open onOpenChange={(o) => { if (!o) onTutup(); }}>
      <DrawerContent aria-describedby={undefined}>
        <div className="mx-auto flex w-full max-w-md flex-col p-4 pb-8">
          <DrawerTitle className="mb-3 text-lg font-semibold">Coretan</DrawerTitle>
          <textarea aria-label="Coretan" value={text} onChange={(e) => update(e.target.value)} placeholder="Tulis apa pun di sini sepanjang perjalanan..." className={`h-[42vh] ${TEXTAREA_CLASS}`} />
        </div>
      </DrawerContent>
    </Drawer>
  );
}

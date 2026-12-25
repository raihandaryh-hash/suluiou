// Bagian layar untuk halaman yang menyimpan sendiri: keadaan simpan, dan layar tunggu atau gagal saat isian lama dibaca.
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { alurBakti as T } from "@/data/alurBaktiContent";
import { keselamatanContent } from "@/data/keselamatanContent";
import type { StatusSimpan } from "@/hooks/useSimpanOtomatis";

export function TandaSimpan({ status, onUlangi }: { status: StatusSimpan; onUlangi: () => void }) {
  return (
    <p role="status" className="min-h-5 text-center text-sm text-muted-foreground" data-uji="tanda-simpan">
      {status && T.simpan[status]}
      {status === "gagal" && <button type="button" className="ml-2 text-primary underline underline-offset-4" onClick={onUlangi}>{T.simpan.ulangi}</button>}
    </p>
  );
}

export function LayarMuat({ gagal, onUlang }: { gagal: boolean; onUlang: () => void }) {
  return (
    <main className="container mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-6">
      {gagal ? (
        <div role="alert" className="space-y-4 text-center">
          <p className="text-base text-foreground/90">{T.gagalMuat}</p>
          <Button onClick={onUlang}>{T.cobaLagi}</Button>
        </div>
      ) : (
        <div role="status" className="flex flex-col items-center gap-3 text-sm text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin" aria-hidden />{keselamatanContent.memuatHalaman}</div>
      )}
    </main>
  );
}

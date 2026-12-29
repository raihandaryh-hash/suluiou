// Yang datang dari kampung selalu punya jalan pulang ke kampungnya.
import { Link, useLocation } from "react-router-dom";
import { Home } from "lucide-react";
import { HIDUP2 } from "@/data/kampungContent";
import { cn } from "@/lib/utils";
import { kecil } from "./gayaKampung";

const TANPA = /^\/($|seratus|kakak|login|admin|izin-orang-tua|lembar|jawaban|assessment|consent|profile|suar)/;
export function PulangKeKampung() {
  const { pathname } = useLocation(); let dari = false; try { dari = sessionStorage.getItem("sulu_dari_kampung") === "1"; } catch { /* tanpa tombol */ }
  return dari && !TANPA.test(pathname) ? <Link to="/seratus" className={cn(kecil, "fixed bottom-4 left-1/2 z-40 -translate-x-1/2 inline-flex items-center gap-2 bg-[#ffc22e] hover:bg-[#ffd15c] print:hidden")}><Home aria-hidden className="h-5 w-5" />{HIDUP2.pulang}</Link> : null;
}

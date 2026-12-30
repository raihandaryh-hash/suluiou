// Yang datang dari kampung selalu punya jalan pulang ke kampungnya.
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home } from "lucide-react";
import { HIDUP2 } from "@/data/kampungContent";
import { cn } from "@/lib/utils";
import { useSedangTurun } from "@/hooks/useSudahGulir";
import { tempatDari } from "@/jalan/KepalaJalan";
import { kecil } from "./gayaKampung";

const TANPA = /^\/($|seratus|kakak|teduh|baca|tirai|login|admin|izin-orang-tua|lembar|jawaban|assessment|consent|profile|suar|tangga|kenali-dirimu$)/;
// Halaman yang memakai rupa kampung. Beranda, kampung, dan halaman pengelola punya rupanya sendiri.
const RUPA = /^\/(insight|compass|skill-map|glossary|programs|kenali-dirimu|jalan-bakti|sintesis|rencana-aksi|ringkasan|proposal-diri|mukadimah|guru-bk|orang-tua|panggil|lembar|jawaban|bila-tidak-baik-baik-saja|login)/;
export function PulangKeKampung() {
  // Menyingkir saat digulir ke bawah, supaya tidak menutupi bacaan.
  const turun = useSedangTurun(), { pathname } = useLocation(); useEffect(() => { document.body.classList.toggle("rupa-kampung", RUPA.test(pathname)); }, [pathname]); let dari = false; try { dari = sessionStorage.getItem("sulu_dari_kampung") === "1"; } catch { /* tanpa tombol */ }
  return dari && !TANPA.test(pathname) ? <Link to="/seratus" onClick={() => { const q = tempatDari(pathname); try { sessionStorage.setItem("sulu_jalan_di", q?.[1] ?? "rumah"); } catch { /* mulai dari rumah */ } }} className={cn(kecil, "fixed bottom-4 left-1/2 z-40 -translate-x-1/2 inline-flex items-center gap-2 bg-[#ffc22e] hover:bg-[#ffd15c] print:hidden transition-transform duration-300 focus-visible:translate-y-0 motion-reduce:transition-none", turun && "translate-y-24")}><Home aria-hidden className="h-5 w-5" />{HIDUP2.pulang}</Link> : null;
}

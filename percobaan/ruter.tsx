import { useEffect, useState, type ReactNode } from "react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { baca, tulis } from "./simpanan";

const KUNCI = "percobaan.layar";

function Catat() {
  const { pathname, search } = useLocation();
  useEffect(() => tulis(KUNCI, pathname + search), [pathname, search]);
  return null;
}

/** Pindah layar dengan memuat ulang aplikasi, seperti kembali dari halaman masuk Google. */
export const muatUlangKe = (layar: string) => window.dispatchEvent(new CustomEvent("percobaan:layar", { detail: layar }));

export function RuterPercobaan({ children }: { children: ReactNode }) {
  const [awal, setAwal] = useState({ layar: baca<string>(KUNCI) ?? "/", n: 0 });
  useEffect(() => {
    const pindah = (e: Event) => setAwal((x) => ({ layar: String((e as CustomEvent).detail), n: x.n + 1 }));
    window.addEventListener("percobaan:layar", pindah);
    return () => window.removeEventListener("percobaan:layar", pindah);
  }, []);
  return <MemoryRouter key={awal.n} initialEntries={[awal.layar]}><Catat />{children}</MemoryRouter>;
}

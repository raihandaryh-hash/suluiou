import { useEffect, useState } from "react";

/** Benar sesudah halaman digulir sedikit; tombol mengambang di HP lalu mengecil supaya tidak menutupi tulisan. */
export function useSudahGulir(batas = 120): boolean {
  const [sudah, setSudah] = useState(false);
  useEffect(() => {
    const cek = () => setSudah(window.scrollY > batas);
    cek();
    window.addEventListener("scroll", cek, { passive: true });
    return () => window.removeEventListener("scroll", cek);
  }, [batas]);
  return sudah;
}

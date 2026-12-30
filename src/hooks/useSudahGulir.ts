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

/** Benar saat pembaca sedang menggulir ke bawah: tombol melayang minggir supaya tidak menutupi tulisan, dan kembali begitu ia menggulir ke atas. */
export function useSedangTurun(ambang = 12): boolean {
  const [turun, setTurun] = useState(false);
  useEffect(() => {
    let lama = window.scrollY;
    const f = () => { const y = window.scrollY; if (Math.abs(y - lama) < ambang) return; setTurun(y > lama && y > 120); lama = y; };
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, [ambang]);
  return turun;
}

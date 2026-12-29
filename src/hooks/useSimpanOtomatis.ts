// Satu aturan simpan untuk semua halaman isian (Kenali Dirimu, kompetensi, Rencana Aksi): tulisan tersimpan sendiri.
// Tiap perubahan langsung ditulis ke draf di perangkat ini, lalu dikirim sesudah jeda. Draf dibuang begitu kiriman berhasil,
// jadi tulisan detik terakhir tetap ada bila halaman tertutup atau sinyal putus.
import { useCallback, useEffect, useRef, useState } from "react";
import { bacaDraf, bolehSimpan, simpanFase, tandaiTamu, tulisDraf, type TabelFase } from "@/lib/perangkat";

export const JEDA_SIMPAN_MS = 1200;
export type StatusSimpan = "" | "sedang" | "sudah" | "perangkat" | "gagal";

export function useSimpanOtomatis<T>({ tabel, kunciLokal, uid, data, siap }: {
  tabel: TabelFase;
  /** Salinan yang dibaca halaman lain (Surat, Sintesis) dan rumah isian tamu. */
  kunciLokal: string;
  uid: string | null;
  data: T;
  /** Benar hanya sesudah isian lama berhasil dibaca; sebelum itu tidak ada yang ditulis. */
  siap: boolean;
}) {
  const [status, setStatus] = useState<StatusSimpan>("");
  const kini = useRef(data);
  kini.current = data;
  const tersimpan = useRef<string | null>(null);

  const simpan = useCallback(async (): Promise<boolean> => {
    if (tersimpan.current === null) return false;
    const isi = JSON.stringify(kini.current);
    if (isi === tersimpan.current) return true;
    setStatus("sedang");
    try {
      localStorage.setItem(kunciLokal, isi);
      const keServer = uid ? await bolehSimpan() : false;
      if (uid) {
        const { error } = await simpanFase(tabel, uid, JSON.parse(isi));
        if (error) throw error;
      }
      tersimpan.current = isi;
      setStatus(keServer ? "sudah" : "perangkat");
      return true;
    } catch (e) {
      console.error(e);
      setStatus("gagal");
      return false;
    }
  }, [kunciLokal, tabel, uid]);

  useEffect(() => {
    if (!siap) { tersimpan.current = null; return; }
    const isi = JSON.stringify(data);
    // Draf dari kunjungan sebelumnya belum terkirim: perlakukan sebagai perubahan, supaya dikirim sekarang.
    if (tersimpan.current === null) tersimpan.current = uid && bacaDraf(tabel, uid) !== null ? "" : isi;
    if (!uid && isi.length > 2) tandaiTamu(tabel);
    if (isi === tersimpan.current) return;
    if (uid) tulisDraf(tabel, uid, data);
    else { try { localStorage.setItem(kunciLokal, isi); } catch { /* penuh */ } }
    const t = window.setTimeout(simpan, JEDA_SIMPAN_MS);
    return () => window.clearTimeout(t);
  }, [data, siap, simpan, tabel, uid, kunciLokal]);

  useEffect(() => {
    const sembunyi = () => { if (document.visibilityState === "hidden") void simpan(); };
    document.addEventListener("visibilitychange", sembunyi);
    return () => { document.removeEventListener("visibilitychange", sembunyi); void simpan(); };
  }, [simpan]);

  return { status, simpan };
}

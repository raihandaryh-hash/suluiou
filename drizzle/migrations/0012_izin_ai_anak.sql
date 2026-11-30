-- Gelombang 0 · izin AI untuk pengguna di bawah 18 (KEPUTUSAN Raihan 30 Nov 2026: AI untuk di bawah 18 sebelum izin wali
-- hanya menerima pilihan terstruktur; teks bebas ke AI sesudah izin wali; K1 syarat 1: teks izin pw-2 mencakup pengolahan
-- AI dengan identitas disamarkan). Dasar hukum: UU 27/2022 Pasal 25 ayat (2), persetujuan orang tua/wali untuk pemrosesan.
-- Bergantung pada 0010 (tabel sulu_izin_wali). Jalankan sesudah 0010 dan 0011.
-- Izin pw-1 tidak membuka AI: teksnya hanya menyebut penyimpanan. Versi pw-2 dan sesudahnya membuka.

CREATE OR REPLACE FUNCTION public.sulu_izin_ai_aktif(p_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.sulu_izin_wali w
                 WHERE w.user_id = p_uid
                   AND w.tujuan = 'simpan_perbaikan_layanan'
                   AND w.dicabut_pada IS NULL
                   AND w.teks_versi <> 'pw-1');
$$;
-- Hanya edge function (service role) yang memanggil; klien tidak bisa menanyakan izin akun lain.
REVOKE ALL ON FUNCTION public.sulu_izin_ai_aktif(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.sulu_izin_ai_aktif(uuid) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sulu_izin_ai_aktif(uuid) TO service_role;

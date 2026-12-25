-- Menyimpan untuk semua akun, dan tidak ada data yang terhapus sendiri.
-- Dasar: KEPUTUSAN Raihan 25 Des 2026 18.29 («semua data yang masuk ke Sulu itu kita asumsikan sudah mendapatkan izin …
-- Jadi jangan membuat gate yang tidak perlu gitu.») dan 23.36; 25 Nov 2026 16.41 (data disimpan, penghapusan data lama batal).
-- Dijalankan sesudah 0010. Aman dijalankan ulang.

-- ===== 1. Semua akun yang masuk boleh menyimpan dan meminta dihubungkan ke narasumber =====
-- Tamu dan sesi anonim tetap ditolak. Yang tetap dihormati hanya penarikan yang nyata: orang tua menarik izinnya lewat
-- tautan kelola, atau tim mencabut kode peserta. Tabel hanya bisa ditulis pemiliknya (policy pemilik tidak berubah).
CREATE OR REPLACE FUNCTION public.boleh_simpan(p_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT p_uid IS NOT NULL AND public.sulu_boleh_tanya(p_uid)
    AND EXISTS (SELECT 1 FROM auth.users u
                WHERE u.id = p_uid AND coalesce(to_jsonb(u)->>'is_anonymous', 'false') <> 'true')
    AND (
      public.sulu_dewasa(p_uid)
      OR public.is_admin(p_uid)
      OR public.sulu_izin_wali_aktif(p_uid)
      OR NOT (
        EXISTS (SELECT 1 FROM public.sulu_izin_wali w WHERE w.user_id = p_uid AND w.dicabut_oleh = 'wali')
        OR EXISTS (SELECT 1 FROM public.sulu_peserta p WHERE p.user_id_aktif = p_uid AND p.dicabut_pada IS NOT NULL)
      )
    );
$$;
REVOKE ALL ON FUNCTION public.boleh_simpan(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.boleh_simpan(uuid) TO anon, authenticated;

-- Policy hasil asesmen, pendaftaran kelas, dan permintaan narasumber memakai nama ini (0010); isinya kini sama.
CREATE OR REPLACE FUNCTION public.boleh_simpan_penuh(p_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT public.boleh_simpan(p_uid);
$$;
REVOKE ALL ON FUNCTION public.boleh_simpan_penuh(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.boleh_simpan_penuh(uuid) TO anon, authenticated;

-- ===== 2. Tidak ada penghapusan terjadwal =====
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    EXECUTE $c$SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'sulu_hapus_sisa_izin_ditarik'
      OR command LIKE '%sulu_hapus_data_anak_lama%'$c$;
  END IF;
END $$;
DROP FUNCTION IF EXISTS public.sulu_hapus_sisa_izin_ditarik();
DROP FUNCTION IF EXISTS public.sulu_hapus_data_anak_lama();
DROP FUNCTION IF EXISTS public.sulu_hapus_data_sendiri();
DELETE FROM public.sulu_pengaturan WHERE kunci = 'hapus_data_anak_lama_sesudah';

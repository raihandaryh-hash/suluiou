-- Hemat AI (29 Nov 2026) · meter pemakaian token dan kuota harian per akun.
-- Dasar: Raihan 29 Nov 2026 19.51 menanyakan cara menjalankan mesin AI Sulu dengan efektif dan efisien.
-- Isi:
--   1) sulu_pakai_ai: agregat per hari (WIB), per fungsi, per model. Tanpa user id, tanpa isi, tanpa IP.
--   2) sulu_catat_pakai_ai(): penambah agregat, hanya service_role (edge function).
--   3) sulu_kuota_harian_ok(): hitungan harian per kunci di tabel sulu_batas_laju yang sudah ada (migrasi 0007),
--      jendela = awal hari WIB. Pembersih 0007 menghapus jendela lebih tua dari 1 hari, jadi baris hari ini aman.
--      Baris kuota memakai kunci uid:<id akun>, sama dengan batas 10 menit yang sudah ada, dan hilang dalam ±48 jam.
--      "Tanpa user id" di butir 1 berlaku untuk meteran saja.
-- Pembacaan agregat: admin lewat SQL editor atau dashboard; tidak ada akses anon atau authenticated.

CREATE TABLE IF NOT EXISTS public.sulu_pakai_ai (
  hari date NOT NULL,
  fn text NOT NULL,
  model text NOT NULL,
  panggilan int NOT NULL DEFAULT 0,
  token_masuk bigint NOT NULL DEFAULT 0,
  token_keluar bigint NOT NULL DEFAULT 0,
  token_cache_baca bigint NOT NULL DEFAULT 0,
  token_cache_tulis bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (hari, fn, model)
);
-- Aturan migrasi proyek Lovable (insiden 0010, 29 Nov 2026): GRANT pernyataan pertama sesudah CREATE TABLE, sebelum RLS;
-- pencabutan hak bawaan menyusul sesudahnya.
GRANT SELECT, INSERT, UPDATE ON public.sulu_pakai_ai TO service_role;
ALTER TABLE public.sulu_pakai_ai ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sulu_pakai_ai FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.sulu_catat_pakai_ai(
  p_fn text, p_model text, p_masuk bigint, p_keluar bigint, p_cache_baca bigint DEFAULT 0, p_cache_tulis bigint DEFAULT 0
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE h date := (now() AT TIME ZONE 'Asia/Jakarta')::date;
BEGIN
  INSERT INTO public.sulu_pakai_ai(hari, fn, model, panggilan, token_masuk, token_keluar, token_cache_baca, token_cache_tulis)
  VALUES (h, left(coalesce(p_fn, '?'), 40), left(coalesce(p_model, '?'), 60), 1,
          greatest(coalesce(p_masuk, 0), 0), greatest(coalesce(p_keluar, 0), 0),
          greatest(coalesce(p_cache_baca, 0), 0), greatest(coalesce(p_cache_tulis, 0), 0))
  ON CONFLICT (hari, fn, model) DO UPDATE SET
    panggilan = public.sulu_pakai_ai.panggilan + 1,
    token_masuk = public.sulu_pakai_ai.token_masuk + EXCLUDED.token_masuk,
    token_keluar = public.sulu_pakai_ai.token_keluar + EXCLUDED.token_keluar,
    token_cache_baca = public.sulu_pakai_ai.token_cache_baca + EXCLUDED.token_cache_baca,
    token_cache_tulis = public.sulu_pakai_ai.token_cache_tulis + EXCLUDED.token_cache_tulis;
END $$;
REVOKE ALL ON FUNCTION public.sulu_catat_pakai_ai(text, text, bigint, bigint, bigint, bigint) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.sulu_catat_pakai_ai(text, text, bigint, bigint, bigint, bigint) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sulu_catat_pakai_ai(text, text, bigint, bigint, bigint, bigint) TO service_role;

CREATE OR REPLACE FUNCTION public.sulu_kuota_harian_ok(p_aksi text, p_kunci text, p_batas int)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE w timestamptz := date_trunc('day', now() AT TIME ZONE 'Asia/Jakarta') AT TIME ZONE 'Asia/Jakarta';
        n int;
BEGIN
  INSERT INTO public.sulu_batas_laju(aksi, kunci, jendela, jumlah) VALUES (p_aksi, p_kunci, w, 1)
  ON CONFLICT (aksi, kunci, jendela) DO UPDATE SET jumlah = public.sulu_batas_laju.jumlah + 1
  RETURNING jumlah INTO n;
  RETURN n <= p_batas;
END $$;
REVOKE ALL ON FUNCTION public.sulu_kuota_harian_ok(text, text, int) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.sulu_kuota_harian_ok(text, text, int) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sulu_kuota_harian_ok(text, text, int) TO service_role;

-- Ringkasan biaya untuk admin (perkiraan harga daftar Claude Haiku 5.5 per 29 Nov 2026, prompt di bawah 100 ribu token:
-- masuk 0,10, keluar 0,50, baca cache 0,01, tulis cache 5 menit 0,125 dolar AS per juta token).
CREATE OR REPLACE VIEW public.sulu_pakai_ai_ringkas WITH (security_invoker = true) AS
SELECT hari, fn, model, panggilan, token_masuk, token_keluar, token_cache_baca, token_cache_tulis,
       round((token_masuk * 0.10 + token_keluar * 0.50 + token_cache_baca * 0.01 + token_cache_tulis * 0.125) / 1e6, 4) AS perkiraan_usd_haiku55
FROM public.sulu_pakai_ai;
GRANT SELECT ON public.sulu_pakai_ai_ringkas TO service_role;
REVOKE ALL ON public.sulu_pakai_ai_ringkas FROM anon, authenticated;

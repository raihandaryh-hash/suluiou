-- Uji 0013 di database uji: jalankan sesudah 0007, 0008, 0010, 0013 (prasyarat: uji_0007_prasyarat.sql).
create or replace function pg_temp.harus13(ok boolean, t text) returns void language plpgsql as $$
begin if ok is not true then raise exception 'GAGAL: %', t; end if; raise notice 'lulus: %', t; end $$;
insert into auth.users(id, email, raw_app_meta_data) values
 ('00000000-0000-0000-0000-000000001301','anak13@x.id','{"umur_terkunci":true,"dewasa":false}'),
 ('00000000-0000-0000-0000-000000001302','tarik13@x.id','{"umur_terkunci":true,"dewasa":false}');
insert into public.sulu_izin_wali(user_id,tujuan,nama_wali,hubungan,teks_versi,teks_sidik,tautan_sidik,kelola_sidik,dicabut_pada,dicabut_oleh)
 values ('00000000-0000-0000-0000-000000001302','simpan_perbaikan_layanan','Ibu Uji','ibu','x','x','x','k13',now(),'wali');
select set_config('x.uid','00000000-0000-0000-0000-000000001301',false);
select pg_temp.harus13(public.boleh_simpan('00000000-0000-0000-0000-000000001301'),'anak yang datang sendiri boleh menyimpan');
select pg_temp.harus13(public.boleh_simpan_penuh('00000000-0000-0000-0000-000000001301'),'dan boleh meminta dihubungkan ke narasumber');
select pg_temp.harus13(not public.boleh_simpan('00000000-0000-0000-0000-000000001302'),'akun lain tidak bisa ditanyakan');
select set_config('x.uid','00000000-0000-0000-0000-000000001302',false);
select pg_temp.harus13(not public.boleh_simpan('00000000-0000-0000-0000-000000001302'),'izin yang ditarik orang tua tetap dihormati');
select pg_temp.harus13(not coalesce(public.boleh_simpan(null),false),'tamu tidak menyimpan di server');
select pg_temp.harus13(to_regprocedure('public.sulu_hapus_data_anak_lama()') is null and to_regprocedure('public.sulu_hapus_sisa_izin_ditarik()') is null
  and to_regprocedure('public.sulu_hapus_data_sendiri()') is null, 'tidak ada fungsi penghapus data');

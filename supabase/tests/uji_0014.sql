-- Uji 0014: jalankan sesudah 0014 di database uji (peran anon dan authenticated harus ada).
create or replace function pg_temp.harus14(ok boolean, t text) returns void language plpgsql as $$
begin if ok is not true then raise exception 'GAGAL: %', t; end if; raise notice 'lulus: %', t; end $$;
set role anon;
select pg_temp.harus14(public.sulu_nyalakan('3215','obor','hp','abcdefgh1234'),'tamu bisa menyalakan');
select public.sulu_nyalakan('3215','obor','hp','abcdefgh1234');
select pg_temp.harus14((select n from public.sulu_lihat_cahaya() where kab='3215' and apa='hp')=1,'yang sama di hari yang sama tidak dihitung dua kali');
select pg_temp.harus14(not public.sulu_nyalakan('Karawang','obor','hp','abcdefgh1234'),'tulisan bebas ditolak sebagai daerah');
select pg_temp.harus14(not public.sulu_nyalakan('3215','obor','Nama Saya Budi','abcdefgh1234'),'tulisan bebas ditolak sebagai pilihan');
do $$ begin perform 1 from public.sulu_cahaya; raise exception 'GAGAL: tabel terbaca langsung'; exception when insufficient_privilege then raise notice 'lulus: tabel tidak terbaca langsung'; end $$;
do $$ begin for i in 1..12 loop perform public.sulu_nyalakan('3215','tantangan', 'x' || chr(97+i), 'penuh-penuh'); end loop; end $$;
select pg_temp.harus14((select sum(n) from public.sulu_lihat_cahaya() where jenis='tantangan')=10,'paling banyak sepuluh sehari dari satu peramban');
reset role;

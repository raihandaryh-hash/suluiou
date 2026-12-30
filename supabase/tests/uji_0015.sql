-- Uji 0015: jalankan sesudah 0015 di database uji (peran anon dan authenticated harus ada).
create or replace function pg_temp.harus15(ok boolean, t text) returns void language plpgsql as $$
begin if ok is not true then raise exception 'GAGAL: %', t; end if; raise notice 'lulus: %', t; end $$;
set role anon;
select pg_temp.harus15(public.sulu_bangun('3205',12,'lansia','saung','abcdefgh1234'),'tamu bisa membangun');
select public.sulu_bangun('3205',12,'lansia','kebun','abcdefgh1234');
select pg_temp.harus15((select sum(n) from public.sulu_lihat_kampung('3205',12))=1,'orang yang sama di hari yang sama tidak dihitung dua kali');
select pg_temp.harus15((select count(*) from public.sulu_lihat_kampung('3205',13))=0,'desa lain tidak ikut terisi');
select pg_temp.harus15(not public.sulu_bangun('3205',12,'Budi','saung','abcdefgh1234'),'tulisan bebas ditolak sebagai orang');
select pg_temp.harus15(not public.sulu_bangun('3205',12,'uang','roket','abcdefgh1234'),'benda di luar daftar ditolak');
select pg_temp.harus15(not public.sulu_bangun('Garut',12,'uang','lapak','abcdefgh1234'),'tulisan bebas ditolak sebagai daerah');
select pg_temp.harus15(not public.sulu_bangun('3205',99999,'uang','lapak','abcdefgh1234'),'nomor desa di luar batas ditolak');
do $$ begin perform 1 from public.sulu_kampung; raise exception 'GAGAL: tabel terbaca langsung'; exception when insufficient_privilege then raise notice 'lulus: tabel tidak terbaca langsung'; end $$;
do $$ begin for i in 1..9 loop perform public.sulu_bangun('3205', 100+i, 'uang', 'lapak', 'penuh-penuh'); end loop; end $$;
select pg_temp.harus15((select count(*) from generate_series(101,109) g, lateral public.sulu_lihat_kampung('3205', g))=5,'paling banyak lima sehari dari satu peramban');
select pg_temp.harus15(public.sulu_bangun('3205',40,'judol','lapangan','kelas-anak-1','ABC234'),'perbuatan bisa membawa kode kelas');
select pg_temp.harus15((select n = 1 and terakhir is not null from public.sulu_lihat_kelas('ABC234')),'pendamping melihat jumlah kelasnya');
select pg_temp.harus15((select count(*) from public.sulu_lihat_kelas('ZZZ999'))=0,'kode kelas lain kosong');
select pg_temp.harus15(not public.sulu_bangun('3205',41,'uang','lapak','kelas-anak-2','kelas pak budi'),'tulisan bebas ditolak sebagai kode kelas');
reset role;

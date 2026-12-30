-- Kampung bersama: satu baris satu perbuatan yang sudah dikerjakan untuk desanya. Tanpa nama, tanpa tulisan bebas, tanpa akun.
-- `desa` = nomor urut desa di berkas data Sulu (public/data/seratus), 0 bila siswa memilih satu kabupaten saja.
-- `sidik` = pengenal acak harian dari peramban, hanya untuk mencegah hitungan ganda; tidak pernah dikembalikan ke pembaca.
create table if not exists public.sulu_kampung (
  id bigint generated always as identity primary key,
  kab text not null check (kab ~ '^[1-9][0-9]{3}$'),
  desa smallint not null check (desa between 0 and 2000),
  orang text not null check (orang in ('uang','gizi','berhenti','lansia','air','difabel','nikah','kerja','bencana','judol','pinjol','jalanan','korban','pulang')),
  rupa text not null check (rupa in ('saung','mural','bengkel','lapak','papan','kelas','kebun','panggung','sumur','perahu','pohon','lampu','bacaan','dapur','lapangan','klinik')),
  -- Kode kelas dibuat di perangkat pendamping; siapa pun yang memegangnya hanya melihat jumlah, tanpa nama.
  kelas text check (kelas ~ '^[A-HJ-NP-Z2-9]{6}$'),
  sidik text not null check (length(sidik) between 8 and 40),
  hari date not null default (now() at time zone 'Asia/Jakarta')::date,
  unique (sidik, hari, kab, desa, orang)
);
-- Hanya server yang menyentuh tabelnya langsung; klien lewat dua fungsi di bawah.
GRANT SELECT, INSERT, DELETE ON public.sulu_kampung TO service_role;
create index if not exists sulu_kampung_tempat on public.sulu_kampung (kab, desa);
create index if not exists sulu_kampung_kelas on public.sulu_kampung (kelas) where kelas is not null;
create index if not exists sulu_kampung_hari on public.sulu_kampung (hari);
revoke all on public.sulu_kampung from public, anon, authenticated;
alter table public.sulu_kampung enable row level security;

create or replace function public.sulu_bangun(p_kab text, p_desa int, p_orang text, p_rupa text, p_sidik text, p_kelas text default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare h date := (now() at time zone 'Asia/Jakarta')::date;
begin
  -- Batas kewajaran: 5 per peramban sehari, 200 per desa sehari, 20.000 seluruhnya sehari.
  if (select count(*) from sulu_kampung where sidik = p_sidik and hari = h) >= 5 then return false; end if;
  if (select count(*) from sulu_kampung where kab = p_kab and desa = p_desa and hari = h) >= 200 then return false; end if;
  if (select count(*) from sulu_kampung where hari = h) >= 20000 then return false; end if;
  insert into sulu_kampung (kab, desa, orang, rupa, sidik, kelas) values (p_kab, p_desa, p_orang, p_rupa, p_sidik, p_kelas) on conflict do nothing;
  return true;
exception when check_violation or not_null_violation or numeric_value_out_of_range then return false;
end $$;

create or replace function public.sulu_lihat_kampung(p_kab text, p_desa int)
returns table (orang text, rupa text, n bigint) language sql stable security definer set search_path = public as $$
  select orang, rupa, count(*) from sulu_kampung where kab = p_kab and desa = p_desa group by 1, 2 order by count(*) desc limit 200
$$;
create or replace function public.sulu_lihat_kelas(p_kelas text)
returns table (orang text, rupa text, n bigint, terakhir date) language sql stable security definer set search_path = public as $$
  select orang, rupa, count(*), max(hari) from sulu_kampung where kelas = p_kelas group by 1, 2 order by count(*) desc limit 200
$$;
revoke all on function public.sulu_bangun(text, int, text, text, text, text) from public;
revoke all on function public.sulu_lihat_kelas(text) from public;
grant execute on function public.sulu_lihat_kelas(text) to anon, authenticated;
revoke all on function public.sulu_lihat_kampung(text, int) from public;
grant execute on function public.sulu_bangun(text, int, text, text, text, text) to anon, authenticated;
grant execute on function public.sulu_lihat_kampung(text, int) to anon, authenticated;

-- Peta cahaya: satu baris satu perbuatan yang sudah dikerjakan. Tanpa nama, tanpa tulisan bebas, tanpa akun:
-- hanya kabupaten/kota, jenis, dan pilihan dari daftar Sulu. Karena itu boleh dibaca siapa saja dan tidak perlu disaring.
-- `sidik` = pengenal acak harian dari peramban, hanya untuk mencegah hitungan ganda; tidak pernah dikembalikan ke pembaca.
create table if not exists public.sulu_cahaya (
  id bigint generated always as identity primary key,
  kab text not null check (kab ~ '^[1-9][0-9]{3}$'),
  jenis text not null check (jenis in ('obor','tantangan')),
  apa text not null check (apa ~ '^[a-z]{2,12}$'),
  sidik text not null check (length(sidik) between 8 and 40),
  hari date not null default (now() at time zone 'Asia/Jakarta')::date,
  unique (sidik, hari, jenis, apa)
);
create index if not exists sulu_cahaya_hari on public.sulu_cahaya (hari);
revoke all on public.sulu_cahaya from public, anon, authenticated;
-- Hanya server yang menyentuh tabelnya langsung; klien lewat dua fungsi di bawah.
GRANT SELECT, INSERT, DELETE ON public.sulu_cahaya TO service_role;
alter table public.sulu_cahaya enable row level security;

create or replace function public.sulu_nyalakan(p_kab text, p_jenis text, p_apa text, p_sidik text)
returns boolean language plpgsql security definer set search_path = public as $$
declare h date := (now() at time zone 'Asia/Jakarta')::date;
begin
  -- Batas kewajaran: 10 per peramban sehari, 20.000 seluruhnya sehari.
  if (select count(*) from sulu_cahaya where sidik = p_sidik and hari = h) >= 10 then return false; end if;
  if (select count(*) from sulu_cahaya where hari = h) >= 20000 then return false; end if;
  insert into sulu_cahaya (kab, jenis, apa, sidik) values (p_kab, p_jenis, p_apa, p_sidik) on conflict do nothing;
  return true;
exception when check_violation or not_null_violation then return false;
end $$;

create or replace function public.sulu_lihat_cahaya()
returns table (kab text, jenis text, apa text, n bigint, akhir date) language sql stable security definer set search_path = public as $$
  select kab, jenis, apa, count(*), max(hari) from sulu_cahaya group by 1, 2, 3 order by max(hari) desc, count(*) desc limit 5000
$$;
revoke all on function public.sulu_nyalakan(text, text, text, text) from public;
revoke all on function public.sulu_lihat_cahaya() from public;
grant execute on function public.sulu_nyalakan(text, text, text, text) to anon, authenticated;
grant execute on function public.sulu_lihat_cahaya() to anon, authenticated;

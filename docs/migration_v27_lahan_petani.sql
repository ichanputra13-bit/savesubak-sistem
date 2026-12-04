-- v27 (04 Des 2026) — Data lahan petani dari tim lapangan (pengganti Google Sheet "Daftar Lahan")
-- Lahan dicatat dulu (pemilik, penggarap, luas, titik lokasi) lalu digambar batasnya → jadi plot.
alter table public.plots add column if not exists kode text, add column if not exists munduk_id uuid references public.kawasan_munduk(id) on delete set null;
create table if not exists public.lahan_petani (
  id uuid primary key default gen_random_uuid(),
  kawasan_id uuid not null references public.kawasan(id) on delete cascade,
  munduk_id uuid references public.kawasan_munduk(id) on delete set null,
  kode text not null,                 -- mis. SGH-MM-002 (kode subak - kode munduk - nomor urut)
  nama_pemilik text not null,
  nama_penggarap text,
  hp text,
  luas_are numeric,
  jenis_lahan text check (jenis_lahan in ('organik','konversi','regenerative','umum')),
  varietas text,
  patokan text,
  lat double precision,
  lng double precision,
  catatan text,
  plot_id uuid references public.plots(id) on delete set null,  -- terisi setelah batas digambar
  dibuat_oleh text,
  created_at timestamptz not null default now()
);
create unique index if not exists lahan_petani_kode_idx on public.lahan_petani(kode);
create index if not exists lahan_petani_kawasan_idx on public.lahan_petani(kawasan_id);
alter table public.lahan_petani enable row level security;
drop policy if exists lahan_petani_server_only on public.lahan_petani;
create policy lahan_petani_server_only on public.lahan_petani as restrictive for all to anon, authenticated using (false) with check (false);
-- RPC dashboard_kawasan ditambah 'kode' (lihat Supabase migration v27_lahan_petani)
select c.relname, c.relrowsecurity, (select count(*) from pg_policies p where p.tablename=c.relname) from pg_class c where c.relname='lahan_petani';

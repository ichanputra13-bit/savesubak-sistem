-- v25 (04 Des 2026) — Profil subak/kelompok + pendaftaran publik
-- Kolom profil di kawasan
alter table public.kawasan
  add column if not exists jenis text check (jenis in ('subak','kelompok_tani','gapoktan','individu','perusahaan')),
  add column if not exists kode text,
  add column if not exists desa text,
  add column if not exists kecamatan text,
  add column if not exists kabupaten text,
  add column if not exists tahun_berdiri text,
  add column if not exists jumlah_anggota integer,
  add column if not exists luas_resmi_ha numeric,
  add column if not exists pola_tanam text,
  add column if not exists sumber_air text,
  add column if not exists pura text,
  add column if not exists odalan text,
  add column if not exists batas_utara text,
  add column if not exists batas_selatan text,
  add column if not exists batas_timur text,
  add column if not exists batas_barat text,
  add column if not exists cerita text,
  add column if not exists keunikan text,
  add column if not exists foto_sampul text,
  add column if not exists program text[] not null default '{}',
  add column if not exists gapoktan_anggota text,
  add column if not exists profil_token uuid not null default gen_random_uuid();

create unique index if not exists kawasan_profil_token_idx on public.kawasan(profil_token);

-- Pengurus (prajuru): pekaseh, panglima/petajuh, penyarikan, petengen, kasinoman, ketua/sekretaris/bendahara poktan
create table if not exists public.kawasan_prajuru (
  id uuid primary key default gen_random_uuid(),
  kawasan_id uuid not null references public.kawasan(id) on delete cascade,
  jabatan text not null,
  nama text not null,
  hp text,
  urut int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists kawasan_prajuru_kawasan_idx on public.kawasan_prajuru(kawasan_id);

-- Munduk / tempek (bagian wilayah subak)
create table if not exists public.kawasan_munduk (
  id uuid primary key default gen_random_uuid(),
  kawasan_id uuid not null references public.kawasan(id) on delete cascade,
  kode text,
  nama text not null,
  kelian text,
  hp text,
  luas_ha numeric,
  urut int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists kawasan_munduk_kawasan_idx on public.kawasan_munduk(kawasan_id);

-- Galeri foto (foto_sampul di kawasan memakai path dari bucket yang sama)
create table if not exists public.kawasan_foto (
  id uuid primary key default gen_random_uuid(),
  kawasan_id uuid not null references public.kawasan(id) on delete cascade,
  path text not null,
  caption text,
  created_at timestamptz not null default now()
);
create index if not exists kawasan_foto_kawasan_idx on public.kawasan_foto(kawasan_id);

-- Pendaftaran dari formulir publik /daftar (menunggu persetujuan Admin)
create table if not exists public.pendaftaran_kawasan (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'menunggu' check (status in ('menunggu','disetujui','ditolak')),
  kawasan_id uuid references public.kawasan(id) on delete set null, -- diisi kalau "lengkapi profil" / setelah disetujui
  jenis text not null,
  nama text not null,
  data jsonb not null,               -- isi formulir lengkap (profil, prajuru, munduk, pengisi)
  foto jsonb not null default '[]',  -- [{path, caption, sampul}]
  pengisi_nama text,
  pengisi_hp text,
  catatan_admin text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists pendaftaran_status_idx on public.pendaftaran_kawasan(status, created_at desc);

-- Hanya diakses lewat server (service role); RLS aktif tanpa policy publik
alter table public.kawasan_prajuru enable row level security;
alter table public.kawasan_munduk enable row level security;
alter table public.kawasan_foto enable row level security;
alter table public.pendaftaran_kawasan enable row level security;

-- Bucket foto profil subak (publik dibaca, upload lewat signed URL dari server)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kawasan-foto', 'kawasan-foto', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- v25b: policy eksplisit (CLAUDE.md §7) — hanya server (service_role) yang akses
do $$ declare t text; begin
  foreach t in array array['kawasan_prajuru','kawasan_munduk','kawasan_foto','pendaftaran_kawasan'] loop
    execute format('drop policy if exists %I on public.%I', t||'_server_only', t);
    execute format('create policy %I on public.%I as restrictive for all to anon, authenticated using (false) with check (false)', t||'_server_only', t);
  end loop;
end $$;
-- verifikasi: semua 4 tabel rls=true, policies=1
select c.relname, c.relrowsecurity rls, (select count(*) from pg_policies p where p.tablename=c.relname) policies
from pg_class c where c.relname in ('kawasan_prajuru','kawasan_munduk','kawasan_foto','pendaftaran_kawasan');

-- v26 (04 Des 2026): "Program yang diikuti" diganti "Jenis lahan" (pilih satu)
alter table public.kawasan add column if not exists jenis_lahan text check (jenis_lahan in ('organik','konversi','regenerative','umum'));

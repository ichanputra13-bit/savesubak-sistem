-- v32 (05 Des 2026): pengaman formulir publik /daftar
-- 1) email pengisi (wajib di formulir, bersama No. HP)
-- 2) batas_kiriman: catatan kiriman per IP (di-hash SHA-256, IP asli tidak disimpan) untuk membatasi spam
alter table pendaftaran_kawasan add column if not exists pengisi_email text;
create table if not exists batas_kiriman (
  id bigserial primary key,
  ip_hash text not null,
  jenis text not null,
  created_at timestamptz not null default now()
);
create index if not exists batas_kiriman_cek on batas_kiriman (ip_hash, jenis, created_at desc);
alter table batas_kiriman enable row level security;
drop policy if exists batas_kiriman_server_only on batas_kiriman;
create policy batas_kiriman_server_only on batas_kiriman as restrictive for all to anon, authenticated using (false) with check (false);
-- Verifikasi (05 Des 2026: relrowsecurity = true, 1 policy)
select relname, relrowsecurity, (select count(*) from pg_policies where tablename = 'batas_kiriman') as jumlah_policy
from pg_class where relname = 'batas_kiriman';

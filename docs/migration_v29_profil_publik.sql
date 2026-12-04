-- v29 (05 Des 2026): saklar tampil/sembunyi profil publik per kawasan.
-- Halaman publik /profil/<kode> hanya menampilkan kawasan dengan profil_publik = true.
-- Kolom baru di tabel yang sudah ber-RLS (kawasan) — tidak ada tabel baru.
alter table kawasan add column if not exists profil_publik boolean not null default false;
comment on column kawasan.profil_publik is 'true = profil tampil di halaman publik /profil/<kode> (diatur dari dashboard kawasan)';

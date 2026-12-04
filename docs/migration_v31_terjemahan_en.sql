-- v31 (05 Des 2026): terjemahan Inggris isian profil subak (halaman publik ID | EN).
-- Diisi otomatis lewat Vercel AI Gateway (Gemini) saat pendaftaran disetujui / profil ditampilkan.
alter table kawasan add column if not exists terjemahan_en jsonb;

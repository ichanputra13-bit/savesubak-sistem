-- v30 (05 Des 2026): ringkasan kawasan publik untuk halaman Subak Mitra (/profil):
-- jumlah petak, total ha, titik tengah petak (untuk titik di peta Bali). Tanpa data petani.
-- Hanya service_role yang boleh memanggil (dipakai server Next.js).
create or replace function profil_publik_ringkas()
returns table (kawasan_id uuid, petak bigint, ha numeric, lat double precision, lng double precision)
language sql stable set search_path = public as $$
  select k.id, count(p.id), coalesce(sum(p.area_ha),0)::numeric,
         st_y(st_centroid(st_collect(p.geo_data::geometry))), st_x(st_centroid(st_collect(p.geo_data::geometry)))
  from kawasan k left join plots p on p.kawasan_id = k.id and not p.is_deleted
  where k.profil_publik
  group by k.id
$$;
revoke all on function profil_publik_ringkas() from public, anon, authenticated;
grant execute on function profil_publik_ringkas() to service_role;

-- v33 (05 Des 2026): ringkasan SEMUA kawasan untuk halaman tim /kawasan (gaya gelap baru).
-- Per kawasan: jumlah petak, total ha, titik tengah, kehijauan rata-rata (citra cerah terakhir
-- per petak, 60 hari, awan <= 40%), jumlah petak tergenang/kering (radar terakhir per petak,
-- 30 hari, ambang 0,25 sama dengan dashboard), dan tanggal scan satelit terakhir.
-- Tidak membuat tabel baru (tidak perlu RLS). Hanya service_role yang boleh memanggil.
create or replace function ringkasan_kawasan()
returns table (kawasan_id uuid, petak bigint, ha numeric, lat double precision, lng double precision,
               ndvi_rata numeric, tergenang bigint, kering bigint, scan_terakhir date)
language sql stable set search_path = public as $$
  with p as (
    select id, kawasan_id, area_ha, geo_data from plots where not is_deleted
  ),
  hijau as (
    select distinct on (s.plot_id) s.plot_id, s.ndvi_score
    from satellite_logs s join p on p.id = s.plot_id
    where s.ndvi_score is not null and coalesce(s.cloud_cover_percent,100) <= 40
      and s.scan_date >= current_date - 60
    order by s.plot_id, s.scan_date desc
  ),
  air as (
    select distinct on (s.plot_id) s.plot_id, s.sar_flood_index
    from satellite_logs s join p on p.id = s.plot_id
    where s.sar_flood_index is not null and s.scan_date >= current_date - 30
    order by s.plot_id, s.scan_date desc
  ),
  akhir as (
    select s.plot_id, max(s.scan_date) d from satellite_logs s join p on p.id = s.plot_id group by s.plot_id
  )
  select k.id,
         count(p.id),
         coalesce(sum(p.area_ha),0)::numeric,
         st_y(st_centroid(st_collect(p.geo_data::geometry))),
         st_x(st_centroid(st_collect(p.geo_data::geometry))),
         round(avg(h.ndvi_score)::numeric, 2),
         count(*) filter (where a.sar_flood_index > 0.25),
         count(*) filter (where a.sar_flood_index <= 0.25),
         max(ak.d)
  from kawasan k
  left join p on p.kawasan_id = k.id
  left join hijau h on h.plot_id = p.id
  left join air a on a.plot_id = p.id
  left join akhir ak on ak.plot_id = p.id
  group by k.id
$$;
revoke all on function ringkasan_kawasan() from public, anon, authenticated;
grant execute on function ringkasan_kawasan() to service_role;

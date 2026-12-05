import { createAdminClient } from '@/lib/supabase/admin'
import KawasanListClient from '@/components/kawasan/KawasanListClient'

export default async function KawasanListPage() {
  const supabase = createAdminClient()

  const { data: kawasanList } = await supabase
    .from('kawasan')
    .select('id, name, local_term, region, total_area_ha, created_at, profil_publik')
    .order('created_at', { ascending: false })

  const kawasanIds = (kawasanList ?? []).map((k) => k.id)
  const { data: plotRows } = kawasanIds.length > 0
    ? await supabase.from('v_plots').select('kawasan_id, area_ha').in('kawasan_id', kawasanIds)
    : { data: [] as { kawasan_id: string; area_ha: number | null }[] }

  const countMap = new Map<string, number>()
  // Dihitung LANGSUNG dari area_ha tiap petak per kawasan — BUKAN dari
  // kolom kawasan.total_area_ha (dikonfirmasi NULL untuk semua kawasan saat
  // ini, lihat investigasi Kuota Lahan 27 Juli 2026), sama seperti pola
  // yang sudah dipakai app/kawasan/[kawasanId]/page.tsx untuk kartu "Total
  // Luas Terdaftar" di dalam halaman 1 kawasan.
  const areaMap = new Map<string, number>()
  for (const p of (plotRows ?? [])) {
    countMap.set(p.kawasan_id, (countMap.get(p.kawasan_id) ?? 0) + 1)
    areaMap.set(p.kawasan_id, (areaMap.get(p.kawasan_id) ?? 0) + (p.area_ha ?? 0))
  }

  // Ringkasan satelit per kawasan (fungsi DB v33). Kalau fungsi belum ada/gagal, halaman tetap tampil.
  const { data: ringkas } = await supabase.rpc('ringkasan_kawasan')
  const rMap = new Map<string, { lat: number | null; lng: number | null; ndvi_rata: number | null; tergenang: number; kering: number; scan_terakhir: string | null }>()
  for (const r of (ringkas ?? []) as { kawasan_id: string; lat: number | null; lng: number | null; ndvi_rata: number | null; tergenang: number; kering: number; scan_terakhir: string | null }[]) rMap.set(r.kawasan_id, r)

  const enriched = (kawasanList ?? []).map((k) => {
    const r = rMap.get(k.id)
    return {
      ...k,
      plot_count: countMap.get(k.id) ?? 0,
      plot_area_ha: areaMap.get(k.id) ?? 0,
      lat: r?.lat ?? null, lng: r?.lng ?? null,
      ndvi_rata: r?.ndvi_rata != null ? Number(r.ndvi_rata) : null,
      tergenang: Number(r?.tergenang ?? 0), kering: Number(r?.kering ?? 0),
      scan_terakhir: r?.scan_terakhir ?? null,
    }
  })

  const { count: menunggu } = await supabase.from('pendaftaran_kawasan').select('id', { count: 'exact', head: true }).eq('status', 'menunggu')

  return <KawasanListClient kawasanList={enriched} menunggu={menunggu ?? 0} />
}

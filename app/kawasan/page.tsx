import { createAdminClient } from '@/lib/supabase/admin'
import Link from 'next/link'
import KawasanListClient from '@/components/kawasan/KawasanListClient'

export default async function KawasanListPage() {
  const supabase = createAdminClient()

  const { data: kawasanList } = await supabase
    .from('kawasan')
    .select('id, name, local_term, region, total_area_ha, created_at')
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

  const enriched = (kawasanList ?? []).map((k) => ({
    ...k,
    plot_count: countMap.get(k.id) ?? 0,
    plot_area_ha: areaMap.get(k.id) ?? 0,
  }))

  const { count: menunggu } = await supabase.from('pendaftaran_kawasan').select('id', { count: 'exact', head: true }).eq('status', 'menunggu')

  return (
    <>
      <div style={{ maxWidth: 1200, margin: '12px auto 0', padding: '0 16px', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <Link href="/pendaftaran" style={{ border: '1px solid #cfe3d3', background: menunggu ? '#e8f6ec' : '#fff', borderRadius: 10, padding: '8px 14px', fontSize: 14, fontWeight: 600, color: '#1f6b35', textDecoration: 'none' }}>
          📥 Pendaftaran subak & kelompok{menunggu ? ` · ${menunggu} menunggu` : ''}
        </Link>
        <Link href="/lahan/baru" style={{ border: '1px solid #cfe3d3', background: '#fff', borderRadius: 10, padding: '8px 14px', fontSize: 14, fontWeight: 600, color: '#1f6b35', textDecoration: 'none' }}>
          📝 Data lahan petani
        </Link>
        <Link href="/surat/keikutsertaan" style={{ border: '1px solid #cfe3d3', background: '#fff', borderRadius: 10, padding: '8px 14px', fontSize: 14, fontWeight: 600, color: '#1f6b35', textDecoration: 'none' }}>🖨 Surat keikutsertaan</Link>
        <Link href="/profil" target="_blank" style={{ border: '1px solid #cfe3d3', background: '#fff', borderRadius: 10, padding: '8px 14px', fontSize: 14, fontWeight: 600, color: '#1f6b35', textDecoration: 'none' }}>🌐 Profil publik subak</Link>
      </div>
      <KawasanListClient kawasanList={enriched} />
    </>
  )
}

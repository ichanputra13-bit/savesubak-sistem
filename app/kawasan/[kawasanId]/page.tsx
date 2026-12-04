import { unstable_cache } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'
import { DASHBOARD_TAG } from '@/lib/dashboard-cache'
import { notFound } from 'next/navigation'
import KawasanDashboard, { type DashPlot, type DashWeather, type DashSeason, type DashLahan } from '@/components/kawasan-dashboard/KawasanDashboard'

// Dashboard Kawasan (Save Subak Sistem). Nama petani/pemilik SENGAJA tidak dikirim.
// 02 Des 2026: semua data diambil lewat 1 fungsi database `dashboard_kawasan`
// (migration v28) — dulu 5 query dengan daftar ratusan ID petak dan kena batas
// 1.000 baris PostgREST (cuaca Regenerative terpotong). Hasil di-cache 5 menit
// karena data satelit/cuaca hanya berubah sekali sehari.
interface Props { params: Promise<{ kawasanId: string }> }

export const dynamic = 'force-dynamic'

const CLEAR = 15

type Log = { d: string; ndvi: number | null; ndwi: number | null; nbr: number | null; cloud: number | null; sar: number | null; phase: string | null }
type RawPlot = { id: string; no: number; variety: string | null; area: number; farmer?: string | null; owner?: string | null; tenant?: string | null; status?: string | null; kode?: string | null; geo: DashPlot['geo']; ndvi: number | null; ndviDate: string | null; lastImage: string | null; logs: Log[] }
type Raw = {
  kawasan: { id: string; name: string; local_term: string | null; region: string | null; boundary_geojson: unknown } | null
  plots: RawPlot[]; weather: DashWeather[]; seasons: DashSeason[]
}

const loadDashboard = unstable_cache(
  async (kawasanId: string): Promise<Raw | null> => {
    const { data, error } = await createAdminClient().rpc('dashboard_kawasan', { p_kawasan: kawasanId })
    if (error) throw new Error(error.message)
    return data as Raw | null
  },
  ['dashboard-kawasan-v2'],
  { revalidate: 300, tags: [DASHBOARD_TAG] }
)

// Batas kawasan (format Nominatim {geom: Polygon|MultiPolygon}) → ring [lat, lng] untuk peta
function boundaryRing(bg: unknown): [number, number][] | null {
  const g = (bg as { geom?: { type: string; coordinates: unknown } } | null)?.geom
  if (!g) return null
  const ring = g.type === 'MultiPolygon' ? (g.coordinates as number[][][][])[0]?.[0] : g.type === 'Polygon' ? (g.coordinates as number[][][])[0] : null
  return ring ? ring.map(([lng, lat]) => [lat, lng] as [number, number]) : null
}

export default async function KawasanDashboardPage({ params }: Props) {
  const { kawasanId } = await params
  const raw = await loadDashboard(kawasanId)
  if (!raw?.kawasan) notFound()
  const k = raw.kawasan
  // token tautan 'Lengkapi profil' (tidak di-cache: query kecil terpisah)
  const adm = createAdminClient()
  const [{ data: tk }, { data: lahan }] = await Promise.all([
    adm.from('kawasan').select('profil_token, profil_publik, kode').eq('id', kawasanId).maybeSingle(),
    adm.from('lahan_petani').select('id, kode, nama_pemilik, nama_penggarap, luas_are, jenis_lahan, varietas, patokan, lat, lng').eq('kawasan_id', kawasanId).is('plot_id', null).order('kode'),
  ])

  const plots: DashPlot[] = raw.plots.map((p) => {
    const logs = p.logs ?? []
    const phase = [...logs].reverse().find((l) => l.phase)?.phase ?? null
    return {
      id: p.id, no: p.no, variety: p.variety, area: Number(p.area) || 0, geo: p.geo,
      name: p.tenant ?? p.farmer ?? p.owner ?? null, status: p.status ?? null, kode: p.kode ?? null, owner: p.owner && p.owner !== (p.tenant ?? p.farmer) ? p.owner : null,
      ndvi: p.ndvi, ndviDate: p.ndviDate, lastImage: p.lastImage, phase,
      sar: logs.filter((l) => l.sar != null).map((l) => ({ d: l.d, f: l.sar as number })),
      phases: logs.filter((l) => l.phase).map((l) => ({ d: l.d, p: l.phase as string })),
      idx: logs.filter((l) => l.ndvi != null && (l.cloud ?? 100) <= CLEAR).map((l) => ({ d: l.d, ndvi: l.ndvi as number, ndwi: l.ndwi, nbr: l.nbr })),
    }
  })

  return (
    <KawasanDashboard
      kawasan={{ id: k.id, name: k.name, sub: [k.local_term, k.region].filter(Boolean).join(' · '), boundary: boundaryRing(k.boundary_geojson) }}
      plots={plots}
      weather={raw.weather}
      seasons={raw.seasons}
      profilToken={(tk?.profil_token as string | undefined) ?? null}
      publik={{ aktif: !!tk?.profil_publik, slug: (tk?.kode as string | null)?.toLowerCase() ?? null }}
      lahan={(lahan ?? []) as DashLahan[]}
    />
  )
}

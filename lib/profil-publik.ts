import { unstable_cache } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'
import { DASHBOARD_TAG } from '@/lib/dashboard-cache'
import { fotoUrl, JENIS_LABEL, JENIS_LAHAN, type Jenis, type JenisLahan } from '@/lib/profil'

// Data halaman profil PUBLIK (/profil/<kode>). Dibersihkan di server:
// TIDAK ADA nama petani/pemilik/penggarap, No. HP, kode petak, atau token.
// Yang tampil: profil kawasan, prajuru (jabatan + nama), munduk (nama + kelian),
// dan ringkasan lahan (luas, varietas, fase satelit) tanpa identitas petani.

export interface PetakPublik { rings: [number, number][]; ha: number; varietas: string | null; fase: string | null; munduk: string | null }
export interface ProfilPublik {
  id: string; slug: string; publik: boolean
  nama: string; jenis: string | null; jenisLahan: string | null
  lokasi: string; desa: string | null; kecamatan: string | null; kabupaten: string | null
  tahunBerdiri: string | null; jumlahAnggota: number | null; luasResmiHa: number | null
  polaTanam: string | null; sumberAir: string | null; pura: string | null; odalan: string | null
  batas: { utara: string | null; selatan: string | null; timur: string | null; barat: string | null }
  cerita: string | null; keunikan: string | null; gapoktanAnggota: string | null
  sampul: string | null; foto: { id: string; url: string; caption: string | null }[]
  en: Record<string, string> | null
  prajuru: { jabatan: string; nama: string }[]
  munduk: { nama: string; kelian: string | null; luasHa: number | null; petak: number; haPeta: number }[]
  batasKawasan: [number, number][] | null
  petak: PetakPublik[]
  ringkas: { petak: number; ha: number; bersertifikat: number; scanTerakhir: string | null }
}

type RawPlot = { id: string; variety: string | null; area: number; geo: { type: string; coordinates: unknown } | null; lastImage: string | null; logs: { phase: string | null }[] | null }

const ring = (g: { type: string; coordinates: unknown } | null | undefined): [number, number][] => {
  if (!g) return []
  const c = g.type === 'MultiPolygon' ? (g.coordinates as number[][][][])[0]?.[0] : g.type === 'Polygon' ? (g.coordinates as number[][][])[0] : null
  return (c ?? []).map(([lng, lat]) => [lat, lng] as [number, number])
}

async function muat(slug: string): Promise<ProfilPublik | null> {
  const db = createAdminClient()
  const s = slug.trim()
  const q = db.from('kawasan').select('*')
  const { data: k } = /^[0-9a-f-]{36}$/i.test(s) ? await q.eq('id', s).maybeSingle() : await q.ilike('kode', s).maybeSingle()
  if (!k) return null

  const [{ data: dash }, { data: plotRows }, { data: prajuru }, { data: munduk }, { data: foto }] = await Promise.all([
    db.rpc('dashboard_kawasan', { p_kawasan: k.id }),
    db.from('plots').select('id, munduk_id, is_organic_certified').eq('kawasan_id', k.id).eq('is_deleted', false),
    db.from('kawasan_prajuru').select('jabatan, nama').eq('kawasan_id', k.id).order('urut'),
    db.from('kawasan_munduk').select('id, nama, kelian, luas_ha').eq('kawasan_id', k.id).order('urut'),
    db.from('kawasan_foto').select('id, path, caption').eq('kawasan_id', k.id).order('created_at'),
  ])

  const mundukNama = new Map<string, string>((munduk ?? []).map((m) => [m.id as string, m.nama as string]))
  const info = new Map((plotRows ?? []).map((p) => [p.id as string, p]))
  const raw = ((dash as { plots?: RawPlot[] } | null)?.plots ?? [])
  const petak: PetakPublik[] = raw.map((p) => {
    const mId = info.get(p.id)?.munduk_id as string | null | undefined
    return {
      rings: ring(p.geo), ha: Number(p.area) || 0, varietas: p.variety ?? null,
      fase: [...(p.logs ?? [])].reverse().find((l) => l.phase)?.phase ?? null,
      munduk: mId ? mundukNama.get(mId) ?? null : null,
    }
  }).filter((p) => p.rings.length > 2)
  const scanTerakhir = raw.map((p) => p.lastImage).filter(Boolean).sort().pop() ?? null

  const bg = (k.boundary_geojson as { geom?: { type: string; coordinates: unknown } } | null)?.geom
  const r = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)
  return {
    id: k.id, slug: (k.kode as string | null)?.toLowerCase() ?? k.id, publik: !!k.profil_publik,
    nama: k.name, jenis: JENIS_LABEL[k.jenis as Jenis] ?? k.local_term ?? null,
    jenisLahan: JENIS_LAHAN[k.jenis_lahan as JenisLahan] ?? null,
    lokasi: [k.desa, k.kecamatan, k.kabupaten].filter(Boolean).join(', ') || k.region || 'Bali',
    desa: r(k.desa), kecamatan: r(k.kecamatan), kabupaten: r(k.kabupaten),
    tahunBerdiri: r(k.tahun_berdiri), jumlahAnggota: k.jumlah_anggota ?? null, luasResmiHa: k.luas_resmi_ha ?? null,
    polaTanam: r(k.pola_tanam), sumberAir: r(k.sumber_air), pura: r(k.pura), odalan: r(k.odalan),
    batas: { utara: r(k.batas_utara), selatan: r(k.batas_selatan), timur: r(k.batas_timur), barat: r(k.batas_barat) },
    cerita: r(k.cerita), keunikan: r(k.keunikan), gapoktanAnggota: r(k.gapoktan_anggota),
    sampul: fotoUrl(k.foto_sampul as string | null),
    foto: (foto ?? []).map((f) => ({ id: f.id as string, url: fotoUrl(f.path as string) as string, caption: (f.caption as string | null) ?? null })),
    en: (k.terjemahan_en as Record<string, string> | null) ?? null,
    prajuru: (prajuru ?? []).map((p) => ({ jabatan: p.jabatan as string, nama: p.nama as string })),
    munduk: (munduk ?? []).map((m) => {
      const ps = petak.filter((p) => p.munduk === m.nama)
      return { nama: m.nama as string, kelian: (m.kelian as string | null) ?? null, luasHa: (m.luas_ha as number | null) ?? null, petak: ps.length, haPeta: ps.reduce((a, p) => a + p.ha, 0) }
    }),
    batasKawasan: bg ? ring(bg) : null,
    petak,
    ringkas: {
      petak: petak.length, ha: petak.reduce((a, p) => a + p.ha, 0),
      bersertifikat: (plotRows ?? []).filter((p) => p.is_organic_certified).length, scanTerakhir,
    },
  }
}

// Cache 5 menit, ikut dibuang saat data kawasan/petak berubah (tag yang sama dengan dashboard)
export const ambilProfilPublik = unstable_cache(muat, ['profil-publik-v2'], { revalidate: 300, tags: [DASHBOARD_TAG] })

export interface KartuSubak {
  slug: string; nama: string; jenis: string | null; jenisLahan: string | null; jenisLahanKode: string | null
  desa: string | null; kecamatan: string | null; kabupaten: string; lokasi: string
  sampul: string | null; luasResmiHa: number | null; tahunBerdiri: string | null
  petak: number; ha: number; lat: number | null; lng: number | null
}

// Semua kawasan yang tampil publik (untuk /profil dan /profil/k/<kabupaten>). Tanpa data petani.
async function muatDaftar(): Promise<KartuSubak[]> {
  const db = createAdminClient()
  const [{ data }, { data: ringkas }] = await Promise.all([
    db.from('kawasan').select('id, name, kode, jenis, local_term, jenis_lahan, desa, kecamatan, kabupaten, region, foto_sampul, luas_resmi_ha, tahun_berdiri').eq('profil_publik', true).order('name'),
    db.rpc('profil_publik_ringkas'),
  ])
  const r = new Map(((ringkas ?? []) as { kawasan_id: string; petak: number; ha: number; lat: number | null; lng: number | null }[]).map((x) => [x.kawasan_id, x]))
  return (data ?? []).map((k) => {
    const x = r.get(k.id as string)
    return {
      slug: (k.kode as string | null)?.toLowerCase() ?? (k.id as string), nama: k.name as string,
      jenis: JENIS_LABEL[k.jenis as Jenis] ?? (k.local_term as string | null) ?? null,
      jenisLahan: JENIS_LAHAN[k.jenis_lahan as JenisLahan] ?? null, jenisLahanKode: (k.jenis_lahan as string | null) ?? null,
      desa: (k.desa as string | null) ?? null, kecamatan: (k.kecamatan as string | null) ?? null,
      kabupaten: (k.kabupaten as string | null) || 'Lainnya',
      lokasi: [k.desa, k.kecamatan, k.kabupaten].filter(Boolean).join(', ') || (k.region as string) || 'Bali',
      sampul: fotoUrl(k.foto_sampul as string | null), luasResmiHa: (k.luas_resmi_ha as number | null) ?? null,
      tahunBerdiri: (k.tahun_berdiri as string | null) ?? null,
      petak: Number(x?.petak ?? 0), ha: Number(x?.ha ?? 0), lat: x?.lat ?? null, lng: x?.lng ?? null,
    }
  })
}
export const daftarProfilPublik = unstable_cache(muatDaftar, ['profil-daftar-v2'], { revalidate: 300, tags: [DASHBOARD_TAG] })

import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { bustDashboardAfter } from '@/lib/dashboard-cache'
import { kodeBerikut } from '@/lib/kode'

const t = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '') || null
const num = (v: unknown) => { const x = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(x) && x > 0 ? x : null }

// Tim lapangan mencatat lahan petani (belum digambar). Kode petak dibuat otomatis.
export async function POST(req: NextRequest) {
  bustDashboardAfter()
  const b = await req.json().catch(() => ({}))
  if (!b.kawasan_id) return NextResponse.json({ error: 'Pilih subak / kelompok' }, { status: 400 })
  const pemilik = t(b.nama_pemilik, 120)
  if (!pemilik) return NextResponse.json({ error: 'Nama pemilik wajib diisi' }, { status: 400 })
  const jl = ['organik', 'konversi', 'regenerative', 'umum'].includes(b.jenis_lahan) ? b.jenis_lahan : null

  // pencatat: isian formulir, atau nama akun login (mis. "gede")
  let akun: string | null = null
  try { const h = req.headers.get('authorization') ?? ''; if (h.startsWith('Basic ')) akun = atob(h.slice(6)).split(':')[0].trim() || null } catch {}
  const supabase = createAdminClient()
  const { data: k } = await supabase.from('kawasan').select('id, kode').eq('id', b.kawasan_id).maybeSingle()
  if (!k) return NextResponse.json({ error: 'Subak tidak ditemukan' }, { status: 404 })
  if (!k.kode) return NextResponse.json({ error: 'Subak ini belum punya kode 3 huruf — isi dulu kodenya' }, { status: 400 })
  let mk: string | null = null
  if (b.munduk_id) {
    const { data: m } = await supabase.from('kawasan_munduk').select('kode').eq('id', b.munduk_id).eq('kawasan_id', k.id).maybeSingle()
    if (!m) return NextResponse.json({ error: 'Munduk tidak ditemukan' }, { status: 404 })
    mk = m.kode || null
  }
  const awalan = mk ? `${k.kode}-${mk}` : k.kode

  for (let coba = 0; coba < 3; coba++) {
    const kode = await kodeBerikut(supabase, awalan)
    const lat = Number(b.lat), lng = Number(b.lng)
    const { data, error } = await supabase.from('lahan_petani').insert({
      kawasan_id: k.id, munduk_id: b.munduk_id || null, kode,
      nama_pemilik: pemilik, nama_penggarap: t(b.nama_penggarap, 120) ?? pemilik, hp: t(b.hp, 30),
      luas_are: num(b.luas_are), jenis_lahan: jl, varietas: t(b.varietas, 80), patokan: t(b.patokan, 300),
      lat: Number.isFinite(lat) && lat !== 0 ? lat : null, lng: Number.isFinite(lng) && lng !== 0 ? lng : null,
      catatan: t(b.catatan, 1000), dibuat_oleh: t(b.dibuat_oleh, 80) ?? akun,
    }).select('id, kode').single()
    if (!error) return NextResponse.json(data)
    if (!/duplicate|unique/i.test(error.message)) return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json({ error: 'Gagal membuat kode unik, coba lagi' }, { status: 500 })
}

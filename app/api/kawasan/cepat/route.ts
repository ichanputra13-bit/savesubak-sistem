import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { bustDashboardAfter } from '@/lib/dashboard-cache'
import { JENIS_LABEL, KABUPATEN, type Jenis } from '@/lib/profil'

// Tambah subak/kelompok cepat dari formulir data lahan (tim internal, langsung jadi tanpa persetujuan).
export async function POST(req: NextRequest) {
  bustDashboardAfter()
  const b = await req.json().catch(() => ({}))
  const name = typeof b.name === 'string' ? b.name.trim().slice(0, 120) : ''
  const jenis = b.jenis as Jenis
  const kode = typeof b.kode === 'string' ? b.kode.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) : ''
  if (!name) return NextResponse.json({ error: 'Nama wajib diisi' }, { status: 400 })
  if (!JENIS_LABEL[jenis]) return NextResponse.json({ error: 'Pilih jenis' }, { status: 400 })
  if (kode.length < 2) return NextResponse.json({ error: 'Kode minimal 2 huruf' }, { status: 400 })
  const supabase = createAdminClient()
  const { data: ada } = await supabase.from('kawasan').select('id').eq('kode', kode).maybeSingle()
  if (ada) return NextResponse.json({ error: `Kode ${kode} sudah dipakai subak lain` }, { status: 409 })
  const s = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 120) : null)
  const desa = s(b.desa), kec = s(b.kecamatan), kab = s(b.kabupaten)
  if (!kab || !(KABUPATEN as readonly string[]).includes(kab)) return NextResponse.json({ error: 'Kabupaten wajib dipilih' }, { status: 400 })
  const { data, error } = await supabase.from('kawasan').insert({
    name, jenis, kode, desa, kecamatan: kec, kabupaten: kab,
    local_term: JENIS_LABEL[jenis], region: [desa, kec, kab].filter(Boolean).join(', ') || 'Bali',
  }).select('id, name, kode, jenis').single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

// Tambah munduk/tempek baru ke 1 subak (tim internal)
export async function POST(req: NextRequest, { params }: { params: Promise<{ kawasanId: string }> }) {
  const { kawasanId } = await params
  const b = await req.json().catch(() => ({}))
  const nama = typeof b.nama === 'string' ? b.nama.trim().slice(0, 120) : ''
  const kode = typeof b.kode === 'string' ? b.kode.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) : ''
  if (!nama) return NextResponse.json({ error: 'Nama munduk wajib diisi' }, { status: 400 })
  if (kode.length < 1) return NextResponse.json({ error: 'Kode munduk wajib (mis. MM)' }, { status: 400 })
  const supabase = createAdminClient()
  const { data: ada } = await supabase.from('kawasan_munduk').select('id').eq('kawasan_id', kawasanId).eq('kode', kode).maybeSingle()
  if (ada) return NextResponse.json({ error: `Kode munduk ${kode} sudah ada di subak ini` }, { status: 409 })
  const { count } = await supabase.from('kawasan_munduk').select('id', { count: 'exact', head: true }).eq('kawasan_id', kawasanId)
  const { data, error } = await supabase.from('kawasan_munduk').insert({ kawasan_id: kawasanId, nama, kode, urut: count ?? 0 }).select('id, kawasan_id, kode, nama').single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

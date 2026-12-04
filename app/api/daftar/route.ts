import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { bersihkan, type FotoInput } from '@/lib/profil'
import { cekBatas } from '@/lib/batas-kiriman'

// Formulir publik /daftar — TANPA password (dikecualikan di proxy.ts).
// Isi formulir tidak langsung mengubah data: masuk ke pendaftaran_kawasan
// dengan status "menunggu", baru diterapkan setelah Admin menyetujui.

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Data tidak terbaca' }, { status: 400 })
  if (body.website) return NextResponse.json({ ok: true }) // honeypot anti-bot

  const d = bersihkan(body.data)
  if (typeof d === 'string') return NextResponse.json({ error: d }, { status: 400 })

  const foto: FotoInput[] = (Array.isArray(body.foto) ? body.foto : [])
    .filter((f: FotoInput) => typeof f?.path === 'string' && f.path.startsWith('pendaftaran/') && !f.path.includes('..'))
    .slice(0, 12)
    .map((f: FotoInput) => ({ path: f.path, caption: typeof f.caption === 'string' ? f.caption.slice(0, 200) : '', sampul: !!f.sampul }))

  const batas = await cekBatas(req, 'daftar', 3) // maks 3 pendaftaran per jam per perangkat/jaringan
  if (batas) return NextResponse.json({ error: batas }, { status: 429 })

  const supabase = createAdminClient()
  let kawasanId: string | null = null
  if (typeof body.token === 'string' && /^[0-9a-f-]{36}$/i.test(body.token)) {
    const { data: k } = await supabase.from('kawasan').select('id').eq('profil_token', body.token).maybeSingle()
    if (!k) return NextResponse.json({ error: 'Tautan lengkapi profil tidak valid' }, { status: 400 })
    kawasanId = k.id
  }

  const { data, error } = await supabase.from('pendaftaran_kawasan').insert({
    kawasan_id: kawasanId, jenis: d.jenis, nama: d.nama, data: d, foto,
    pengisi_nama: d.pengisi.nama, pengisi_hp: d.pengisi.hp || null, pengisi_email: d.pengisi.email || null,
  }).select('id').single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, id: data.id })
}

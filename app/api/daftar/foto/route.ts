import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { cekBatas } from '@/lib/batas-kiriman'

// Upload 1 foto dari formulir publik (sudah dikompres di HP, maks 3 MB).
export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null)
  const file = form?.get('foto') as File | null
  if (!file) return NextResponse.json({ error: 'Foto tidak ada' }, { status: 400 })
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return NextResponse.json({ error: 'Format foto harus JPG/PNG/WebP' }, { status: 400 })
  if (file.size > 3 * 1024 * 1024) return NextResponse.json({ error: 'Foto terlalu besar (maks 3 MB)' }, { status: 400 })

  const batas = await cekBatas(req, 'foto', 30) // maks 30 foto per jam per perangkat/jaringan
  if (batas) return NextResponse.json({ error: batas }, { status: 429 })

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `pendaftaran/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`
  const { error } = await createAdminClient().storage.from('kawasan-foto')
    .upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type, upsert: false })
  if (error) return NextResponse.json({ error: `Gagal upload: ${error.message}` }, { status: 500 })
  return NextResponse.json({ path })
}

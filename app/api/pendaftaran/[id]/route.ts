import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { bustDashboardAfter, terjemahAfter } from '@/lib/dashboard-cache'
import { terapkanPendaftaran } from '@/lib/profil-server'
import type { FotoInput, ProfilData } from '@/lib/profil'

// Admin menyetujui / menolak pendaftaran (di balik password demo).
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  bustDashboardAfter()
  const { id } = await params
  const { aksi, catatan } = await req.json().catch(() => ({}))
  if (aksi !== 'setujui' && aksi !== 'tolak') return NextResponse.json({ error: 'aksi harus setujui/tolak' }, { status: 400 })

  const supabase = createAdminClient()
  const { data: p } = await supabase.from('pendaftaran_kawasan').select('*').eq('id', id).maybeSingle()
  if (!p) return NextResponse.json({ error: 'Pendaftaran tidak ditemukan' }, { status: 404 })
  if (p.status !== 'menunggu') return NextResponse.json({ error: `Sudah ${p.status}` }, { status: 409 })

  let kawasanId = p.kawasan_id as string | null
  if (aksi === 'setujui') {
    try {
      kawasanId = await terapkanPendaftaran(supabase, p.data as ProfilData, (p.foto ?? []) as FotoInput[], kawasanId)
    } catch (e) {
      return NextResponse.json({ error: `Gagal menerapkan: ${(e as Error).message}` }, { status: 500 })
    }
  }
  const { error } = await supabase.from('pendaftaran_kawasan').update({
    status: aksi === 'setujui' ? 'disetujui' : 'ditolak', kawasan_id: kawasanId,
    catatan_admin: typeof catatan === 'string' ? catatan.slice(0, 500) : null, reviewed_at: new Date().toISOString(),
  }).eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (aksi === 'setujui' && kawasanId) terjemahAfter(kawasanId) // versi Inggris untuk profil publik
  // Ditolak → foto kiriman dihapus dari penyimpanan supaya tidak menumpuk
  if (aksi === 'tolak') {
    const paths = ((p.foto ?? []) as FotoInput[]).map((f) => f.path).filter((x) => typeof x === 'string' && x.startsWith('pendaftaran/'))
    if (paths.length) await supabase.storage.from('kawasan-foto').remove(paths).catch(() => null)
  }
  return NextResponse.json({ ok: true, kawasan_id: kawasanId })
}

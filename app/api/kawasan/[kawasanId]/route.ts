import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { bustDashboardAfter, terjemahAfter } from '@/lib/dashboard-cache'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ kawasanId: string }> | { kawasanId: string } }
) {
  bustDashboardAfter()
  const supabase = createAdminClient()
  
  // Resolve params if it's a Promise (Next.js 15+ route handlers)
  const resolvedParams = await params
  
  const { error } = await supabase
    .from('kawasan')
    .delete()
    .eq('id', resolvedParams.kawasanId)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

// Saklar profil publik (05 Des 2026): { profil_publik: boolean }. Di balik password (proxy.ts).
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ kawasanId: string }> }) {
  bustDashboardAfter()
  const { kawasanId } = await params
  const body = await request.json().catch(() => ({}))
  if (typeof body.profil_publik !== 'boolean') return NextResponse.json({ error: 'profil_publik harus true/false' }, { status: 400 })
  const supabase = createAdminClient()
  if (body.profil_publik) {
    const { data: k } = await supabase.from('kawasan').select('kode, terjemahan_en').eq('id', kawasanId).maybeSingle()
    if (!k?.kode) return NextResponse.json({ error: 'Kawasan belum punya kode (mis. SGH). Isi kodenya dulu supaya alamat profil bisa dibuat.' }, { status: 400 })
    if (!k.terjemahan_en || !Object.keys(k.terjemahan_en).length) terjemahAfter(kawasanId)
  }
  const { error } = await supabase.from('kawasan').update({ profil_publik: body.profil_publik, updated_at: new Date().toISOString() }).eq('id', kawasanId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, profil_publik: body.profil_publik })
}

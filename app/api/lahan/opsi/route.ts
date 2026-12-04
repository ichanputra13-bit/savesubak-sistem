import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

// Pilihan subak/kelompok + munduk untuk formulir data lahan
export async function GET() {
  const supabase = createAdminClient()
  const [{ data: k }, { data: m }] = await Promise.all([
    supabase.from('kawasan').select('id, name, kode, jenis').order('name'),
    supabase.from('kawasan_munduk').select('id, kawasan_id, kode, nama').order('urut'),
  ])
  return NextResponse.json({ kawasan: k ?? [], munduk: m ?? [] })
}

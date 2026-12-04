import { createHash } from 'crypto'
import type { NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

// Batas kiriman formulir publik per perangkat/jaringan (IP di-hash, IP asli tidak disimpan).
// Mengembalikan pesan error kalau melebihi batas, atau null kalau boleh lanjut (dan mencatat kiriman ini).
export async function cekBatas(req: NextRequest, jenis: 'daftar' | 'foto', maksPerJam: number): Promise<string | null> {
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'tanpa-ip'
  const ipHash = createHash('sha256').update(`savesubak:${ip}`).digest('hex').slice(0, 32)
  const db = createAdminClient()
  const sejak = new Date(Date.now() - 3600_000).toISOString()
  const { count } = await db.from('batas_kiriman').select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).eq('jenis', jenis).gte('created_at', sejak)
  if ((count ?? 0) >= maksPerJam) {
    return jenis === 'foto' ? 'Terlalu banyak foto dikirim dalam 1 jam. Coba lagi nanti.' : 'Terlalu banyak pendaftaran dari perangkat ini dalam 1 jam. Coba lagi nanti atau hubungi tim Save Subak.'
  }
  await db.from('batas_kiriman').insert({ ip_hash: ipHash, jenis })
  return null
}

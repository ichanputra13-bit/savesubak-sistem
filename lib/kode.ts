import { createAdminClient } from '@/lib/supabase/admin'

// Saran kode 3 huruf dari nama subak/kelompok (bisa diganti manual).
// Pola yang dipakai tim: Sangeh→SGH, Timbul→TMB, Selan Bawak→SLB, Sri Danu Merdeka→SDM.
export function saranKode(nama: string) {
  const kata = nama.toUpperCase().replace(/[^A-Z ]/g, ' ').split(/\s+/)
    .filter((w) => w && !['SUBAK', 'KT', 'KELOMPOK', 'TANI', 'GAPOKTAN', 'POKTAN', 'MUNDUK', 'TEMPEK'].includes(w))
  if (!kata.length) return ''
  if (kata.length >= 3) return kata.slice(0, 3).map((w) => w[0]).join('')
  const cons = (w: string) => w[0] + w.slice(1).replace(/[AIUEO]/g, '')
  if (kata.length === 2) return (cons(kata[0]).slice(0, 2) + kata[1][0]).padEnd(3, 'X')
  return cons(kata[0]).slice(0, 3).padEnd(3, 'X')
}

// Kode petak berikutnya untuk awalan, mis. "SGH-MM" → "SGH-MM-002"
export async function kodeBerikut(supabase: ReturnType<typeof createAdminClient>, awalan: string) {
  const pola = `${awalan}-%`
  const [{ data: a }, { data: b }] = await Promise.all([
    supabase.from('lahan_petani').select('kode').like('kode', pola),
    supabase.from('plots').select('kode').like('kode', pola),
  ])
  let max = 0
  for (const r of [...(a ?? []), ...(b ?? [])]) {
    const m = String(r.kode).slice(awalan.length + 1).match(/^(\d+)$/)
    if (m) max = Math.max(max, Number(m[1]))
  }
  return `${awalan}-${String(max + 1).padStart(3, '0')}`
}

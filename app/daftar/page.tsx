import type { Metadata } from 'next'
import { createAdminClient } from '@/lib/supabase/admin'
import { ambilProfil } from '@/lib/profil-server'
import DaftarForm from '@/components/daftar/DaftarForm'
import type { ProfilData } from '@/lib/profil'

export const metadata: Metadata = { title: 'Daftar Subak & Kelompok Tani — Save Subak', robots: { index: false } }
export const dynamic = 'force-dynamic'

// Formulir publik (tanpa password). ?t=<profil_token> = lengkapi profil kawasan yang sudah ada.
export default async function DaftarPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams
  if (t && /^[0-9a-f-]{36}$/i.test(t)) {
    const supabase = createAdminClient()
    const { data: k } = await supabase.from('kawasan').select('id').eq('profil_token', t).maybeSingle()
    const p = k ? await ambilProfil(supabase, k.id) : null
    if (!p) return <div style={{ padding: 40, color: '#f4f4f0', background: '#0a0a0a', minHeight: '100vh' }}>Tautan tidak valid. Minta tautan baru ke tim Save Subak.</div>
    const kw = p.kawasan as Record<string, unknown>
    const awal: Partial<ProfilData> = {
      jenis: (kw.jenis as ProfilData['jenis']) ?? undefined, nama: kw.name as string,
      jumlah_anggota: (kw.jumlah_anggota as number) ?? null, luas_resmi_ha: (kw.luas_resmi_ha as number) ?? null,
      program: (kw.program as string[])?.length ? (kw.program as string[]) : undefined,
      prajuru: p.prajuru.map((x) => ({ jabatan: x.jabatan, nama: x.nama, hp: x.hp ?? '' })),
      munduk: p.munduk.map((m) => ({ kode: m.kode ?? '', nama: m.nama, kelian: m.kelian ?? '', luas_ha: m.luas_ha })),
    }
    for (const key of ['desa', 'kecamatan', 'kabupaten', 'tahun_berdiri', 'pola_tanam', 'sumber_air', 'pura', 'odalan', 'batas_utara', 'batas_selatan', 'batas_timur', 'batas_barat', 'cerita', 'keunikan', 'gapoktan_anggota'])
      (awal as Record<string, unknown>)[key] = (kw[key] as string) ?? ''
    return <DaftarForm token={t} awal={awal} namaKawasan={kw.name as string} />
  }
  return <DaftarForm />
}

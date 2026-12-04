import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { ambilProfilPublik } from '@/lib/profil-publik'
import ProfilPublikView from '@/components/profil/ProfilPublik'
import { pilihanTampil } from '@/lib/pilihan-tampil'
import { terjemahAfter } from '@/lib/dashboard-cache'

// Halaman PUBLIK profil subak/kelompok (tanpa password, lihat proxy.ts).
// Hanya tampil kalau kawasan.profil_publik = true. Admin bisa pratinjau
// sebelum ditampilkan lewat ?pratinjau=<profil_token> (tombol di dashboard).
export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ pratinjau?: string }> }

async function boleh(slug: string, pratinjau?: string) {
  const p = await ambilProfilPublik(slug)
  if (!p) return null
  if (p.publik) return { p, pratinjau: false }
  if (pratinjau && /^[0-9a-f-]{36}$/i.test(pratinjau)) {
    const { data } = await createAdminClient().from('kawasan').select('id').eq('id', p.id).eq('profil_token', pratinjau).maybeSingle()
    if (data) return { p, pratinjau: true }
  }
  return null
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const r = await boleh((await params).slug, (await searchParams).pratinjau)
  if (!r) return { title: 'Profil tidak ditemukan — Save Subak' }
  const { p } = r
  const desk = (p.cerita ?? `${p.jenis ?? 'Subak'} ${p.nama} di ${p.lokasi}, mitra Save Subak.`).slice(0, 160)
  return {
    title: `${p.nama} — Save Subak`, description: desk,
    robots: r.pratinjau ? { index: false } : undefined,
    openGraph: { title: `${p.nama} — Save Subak`, description: desk, images: p.sampul ? [p.sampul] : undefined },
  }
}

export default async function ProfilPage({ params, searchParams }: Props) {
  const r = await boleh((await params).slug, (await searchParams).pratinjau)
  if (!r) notFound()
  // Profil publik yang belum punya versi Inggris → buat di belakang layar (sekali, setelah kunci Gemini terpasang)
  if (r.p.publik && !r.p.en && process.env.GEMINI_API_KEY) terjemahAfter(r.p.id)
  const { lang, tema } = await pilihanTampil()
  return <ProfilPublikView p={r.p} pratinjau={r.pratinjau} lang={lang} tema={tema} />
}

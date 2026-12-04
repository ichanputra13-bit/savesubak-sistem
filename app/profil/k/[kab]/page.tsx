import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { daftarProfilPublik } from '@/lib/profil-publik'
import { kabDariSlug } from '@/lib/profil'
import { PROFIL_CSS } from '@/components/profil/profil-css'
import SiteHeader from '@/components/profil/SiteHeader'
import MitraList from '@/components/profil/MitraList'

// Subak Mitra per kabupaten: /profil/k/badung, /profil/k/denpasar, /profil/k/lainnya
export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ kab: string }> }

const nama = (slug: string) => (slug === 'lainnya' ? 'Lainnya' : kabDariSlug(slug))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = nama((await params).kab)
  return { title: n ? `Subak Mitra ${n} — Save Subak` : 'Subak Mitra — Save Subak' }
}

export default async function SubakKabupaten({ params }: Props) {
  const n = nama((await params).kab)
  if (!n) notFound()
  const semua = await daftarProfilPublik()
  const list = semua.filter((k) => k.kabupaten === n)
  const ha = list.reduce((a, k) => a + k.ha, 0)
  return (
    <div className="pp">
      <style>{PROFIL_CSS}</style>
      <SiteHeader />
      <section className="wrap">
        <p className="eyebrow"><Link href="/profil" style={{ textDecoration: 'none' }}>← Subak mitra</Link></p>
        <h1 className="judul">{n === 'Lainnya' ? 'Wilayah lain' : n.startsWith('Kota') ? n : `Kabupaten ${n}`}</h1>
        <p className="lead">{list.length ? `${list.length} subak & kelompok mitra · ${ha.toLocaleString('id-ID', { maximumFractionDigits: 1 })} ha dipantau satelit.` : 'Belum ada subak mitra di wilayah ini.'}</p>
        {list.length > 0 && <MitraList list={list} semua={semua} mode="kab" />}
        <div className="ajak" style={{ marginTop: 36 }}>
          <div><h3>Ada subak lain di {n === 'Lainnya' ? 'wilayah Anda' : n}?</h3><p>Ajak bergabung lewat formulir pendaftaran.</p></div>
          <Link className="pill isi" href="/daftar">Daftarkan subak</Link>
        </div>
      </section>
      <footer>© Save Subak · <Link href="/kawasan">Masuk tim</Link></footer>
    </div>
  )
}

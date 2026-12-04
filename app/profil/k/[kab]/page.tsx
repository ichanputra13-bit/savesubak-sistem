import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { daftarProfilPublik } from '@/lib/profil-publik'
import { kabDariSlug } from '@/lib/profil'
import { pilihanTampil } from '@/lib/pilihan-tampil'
import { judulKab, locale, namaKab, tr } from '@/lib/i18n-profil'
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
  const [semua, { lang, tema }] = await Promise.all([daftarProfilPublik(), pilihanTampil()])
  const T = (k: Parameters<typeof tr>[1]) => tr(lang, k)
  const list = semua.filter((k) => k.kabupaten === n)
  const ha = list.reduce((a, k) => a + k.ha, 0)
  return (
    <div className="pp" data-theme={tema ?? undefined}>
      <style>{PROFIL_CSS}</style>
      <SiteHeader lang={lang} tema={tema} />
      <section className="wrap">
        <p className="eyebrow"><Link href="/profil" style={{ textDecoration: 'none' }}>{T('kembaliMitra')}</Link></p>
        <h1 className="judul">{judulKab(lang, n)}</h1>
        <p className="lead">{list.length ? `${list.length} ${T('nSubak')} · ${ha.toLocaleString(locale(lang), { maximumFractionDigits: 1 })} ${T('haDipantau')}.` : T('belumAdaKab')}</p>
        {list.length > 0 && <MitraList list={list} semua={semua} mode="kab" lang={lang} />}
        <div className="ajak" style={{ marginTop: 36 }}>
          <div><h3>{T('adaLain')} {namaKab(lang, n)}?</h3><p>{T('ajakGabung')}</p></div>
          <Link className="pill isi" href="/daftar">{T('daftarkan')}</Link>
        </div>
      </section>
      <footer>© Save Subak · <Link href="/kawasan">{T('masukTim')}</Link></footer>
    </div>
  )
}

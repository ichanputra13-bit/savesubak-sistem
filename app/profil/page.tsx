import type { Metadata } from 'next'
import Link from 'next/link'
import { daftarProfilPublik } from '@/lib/profil-publik'
import { pilihanTampil } from '@/lib/pilihan-tampil'
import { locale, tr } from '@/lib/i18n-profil'
import { PROFIL_CSS } from '@/components/profil/profil-css'
import SiteHeader from '@/components/profil/SiteHeader'
import MitraList from '@/components/profil/MitraList'

export const metadata: Metadata = { title: 'Subak Mitra — Save Subak', description: 'Subak dan kelompok tani mitra Save Subak di Bali — dipantau satelit, berasnya bisa ditelusuri.' }
export const dynamic = 'force-dynamic'

export default async function SubakMitra() {
  const [list, { lang, tema }] = await Promise.all([daftarProfilPublik(), pilihanTampil()])
  const T = (k: Parameters<typeof tr>[1]) => tr(lang, k)
  const ha = list.reduce((a, k) => a + k.ha, 0)
  const kab = new Set(list.map((k) => k.kabupaten).filter((k) => k !== 'Lainnya')).size
  return (
    <div className="pp" data-theme={tema ?? undefined}>
      <style>{PROFIL_CSS}</style>
      <SiteHeader lang={lang} tema={tema} />
      <section className="wrap">
        <p className="eyebrow">{T('eyebrowMitra')}</p>
        <h1 className="judul">{T('judulMitra1')}<br />{T('judulMitra2')}</h1>
        <p className="lead">{T('leadMitra')}</p>
        {list.length === 0 ? <p className="mut" style={{ marginTop: 30 }}>{T('disiapkan')}</p> : (
          <>
            <div className="angka" style={{ margin: '24px 0 0' }}>
              <div><b>{list.length}</b><span>{T('nSubak')}</span></div>
              <div><b>{ha.toLocaleString(locale(lang), { maximumFractionDigits: 1 })}</b><span>{T('haDipantau')}</span></div>
              {kab > 0 && <div><b>{kab}</b><span>{T('kabupaten')}</span></div>}
            </div>
            <MitraList list={list} mode="semua" lang={lang} />
          </>
        )}
        <div className="ajak" style={{ marginTop: 36 }}>
          <div><h3>{T('gabung')}</h3><p>{T('gabungSub')}</p></div>
          <Link className="pill isi" href="/daftar">{T('daftarkan')}</Link>
        </div>
      </section>
      <footer>© Save Subak · <Link href="/kawasan">{T('masukTim')}</Link></footer>
    </div>
  )
}

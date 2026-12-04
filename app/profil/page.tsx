import type { Metadata } from 'next'
import Link from 'next/link'
import { daftarProfilPublik } from '@/lib/profil-publik'
import { PROFIL_CSS } from '@/components/profil/profil-css'
import SiteHeader from '@/components/profil/SiteHeader'
import MitraList from '@/components/profil/MitraList'

export const metadata: Metadata = { title: 'Subak Mitra — Save Subak', description: 'Subak dan kelompok tani mitra Save Subak di Bali — dipantau satelit, berasnya bisa ditelusuri.' }
export const dynamic = 'force-dynamic'

const nf = (x: number) => x.toLocaleString('id-ID', { maximumFractionDigits: 1 })

export default async function SubakMitra() {
  const list = await daftarProfilPublik()
  const ha = list.reduce((a, k) => a + k.ha, 0)
  const kab = new Set(list.map((k) => k.kabupaten).filter((k) => k !== 'Lainnya')).size
  return (
    <div className="pp">
      <style>{PROFIL_CSS}</style>
      <SiteHeader />
      <section className="wrap">
        <p className="eyebrow">Subak mitra</p>
        <h1 className="judul">Sawah yang kami<br />rawat bersama</h1>
        <p className="lead">Subak dan kelompok tani yang bergabung dengan Save Subak. Setiap sawah dipantau satelit, dan setiap butir beras bisa ditelusuri asalnya.</p>
        {list.length === 0 ? <p className="mut" style={{ marginTop: 30 }}>Profil subak sedang disiapkan.</p> : (
          <>
            <div className="angka" style={{ margin: '24px 0 0' }}>
              <div><b>{list.length}</b><span>subak & kelompok</span></div>
              <div><b>{nf(ha)}</b><span>ha dipantau</span></div>
              {kab > 0 && <div><b>{kab}</b><span>kabupaten</span></div>}
            </div>
            <MitraList list={list} mode="semua" />
          </>
        )}
        <div className="ajak" style={{ marginTop: 36 }}>
          <div><h3>Subak Anda ingin bergabung?</h3><p>Isi formulir pendaftaran, tim kami akan menghubungi.</p></div>
          <Link className="pill isi" href="/daftar">Daftarkan subak</Link>
        </div>
      </section>
      <footer>© Save Subak · <Link href="/kawasan">Masuk tim</Link></footer>
    </div>
  )
}

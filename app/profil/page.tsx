import type { Metadata } from 'next'
import Link from 'next/link'
import { daftarProfilPublik } from '@/lib/profil-publik'
import { PROFIL_CSS } from '@/components/profil/profil-css'

export const metadata: Metadata = { title: 'Subak Mitra — Save Subak', description: 'Subak dan kelompok tani mitra Save Subak di Bali.' }
export const revalidate = 300

export default async function DaftarProfil() {
  const list = await daftarProfilPublik()
  return (
    <div className="pp">
      <style>{PROFIL_CSS}</style>
      <header className="top"><a href="https://savesubak.org" className="brand">SAVE<br />SUBAK</a><Link href="/daftar" className="pill">Daftarkan subak Anda</Link></header>
      <section className="wrap">
        <p className="eyebrow">Subak mitra</p>
        <h1 className="judul">Sawah yang kami<br />rawat bersama</h1>
        <p className="lead">Subak dan kelompok tani yang bergabung dengan Save Subak. Setiap sawah dipantau satelit, dan setiap butir beras bisa ditelusuri asalnya.</p>
        {list.length === 0 && <p className="mut" style={{ marginTop: 30 }}>Profil subak sedang disiapkan.</p>}
        <div className="grid">
          {list.map((k) => (
            <Link key={k.slug} href={`/profil/${k.slug}`} className="kartu">
              <div className="img" style={k.sampul ? { backgroundImage: `url(${k.sampul})` } : undefined}>{!k.sampul && <span>{k.nama.replace(/^(subak|kelompok tani|kt)\s+/i, '').slice(0, 2).toUpperCase()}</span>}</div>
              <div className="isi">
                <small>{[k.jenis, k.jenisLahan].filter(Boolean).join(' · ')}</small>
                <b>{k.nama}</b>
                <span className="mut">{k.lokasi}{k.luasResmiHa ? ` · ${k.luasResmiHa.toLocaleString('id-ID')} ha` : ''}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

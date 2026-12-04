import Link from 'next/link'

// Kepala halaman publik — menyamai menu savesubak.org. "Masuk" = pintu tim (minta password).
export default function SiteHeader({ aktif = 'mitra', terang = false }: { aktif?: 'mitra' | 'none'; terang?: boolean }) {
  return (
    <header className={`site ${terang ? 'terang' : ''}`}>
      <a href="https://savesubak.org" className="logo" aria-label="Save Subak"><img src="/logo-save-subak.png" alt="Save Subak" /></a>
      <nav>
        <a href="https://savesubak.org">Beranda</a>
        <Link href="/profil" className={aktif === 'mitra' ? 'on' : ''}>Subak Mitra</Link>
        <Link href="/kawasan" className="masuk">Masuk</Link>
      </nav>
    </header>
  )
}

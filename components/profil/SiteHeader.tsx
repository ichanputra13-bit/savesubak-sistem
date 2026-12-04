'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { COOKIE_BAHASA, tr, type Lang } from '@/lib/i18n-profil'

// Kepala halaman publik — menu seperti savesubak.org + tombol bahasa (ID|EN) & tema (terang/gelap).
// Tema awal mengikuti pengaturan HP (CSS prefers-color-scheme); pilihan pengunjung disimpan di perangkat.
export default function SiteHeader({ lang, tema: temaAwal = null, aktif = 'mitra', terang = false }: { lang: Lang; tema?: 'light' | 'dark' | null; aktif?: 'mitra' | 'none'; terang?: boolean }) {
  const router = useRouter()
  const [tema, setTema] = useState<'light' | 'dark' | null>(temaAwal)
  useEffect(() => { if (!temaAwal) setTema(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') }, [temaAwal])
  function gantiTema() {
    const t = tema === 'dark' ? 'light' : 'dark'
    setTema(t)
    document.cookie = `ss-tema=${t}; path=/; max-age=31536000; samesite=lax`
    document.querySelectorAll<HTMLElement>('.pp').forEach((el) => (el.dataset.theme = t))
  }
  function gantiBahasa(l: Lang) {
    if (l === lang) return
    document.cookie = `${COOKIE_BAHASA}=${l}; path=/; max-age=31536000; samesite=lax`
    router.refresh()
  }
  return (
    <header className={`site ${terang ? 'terang' : ''}`}>
      <a href="https://savesubak.org" className="logo" aria-label="Save Subak"><img src="/logo-save-subak.png" alt="Save Subak" /></a>
      <nav>
        <a href="https://savesubak.org" className="hpSembunyi">{tr(lang, 'beranda')}</a>
        <Link href="/profil" className={aktif === 'mitra' ? 'on' : ''}>{tr(lang, 'mitra')}</Link>
        <span className="bhs" role="group" aria-label="Bahasa / Language">
          <button className={lang === 'id' ? 'on' : ''} onClick={() => gantiBahasa('id')}>ID</button>
          <button className={lang === 'en' ? 'on' : ''} onClick={() => gantiBahasa('en')}>EN</button>
        </span>
        <button className="tema" onClick={gantiTema} aria-label={tema === 'dark' ? 'Mode terang' : 'Mode gelap'}>{tema === 'dark' ? '☀︎' : '☾'}</button>
        <Link href="/kawasan" className="masuk">{tr(lang, 'masuk')}</Link>
      </nav>
    </header>
  )
}

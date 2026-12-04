import { cookies } from 'next/headers'
import { bacaLang, COOKIE_BAHASA, type Lang } from '@/lib/i18n-profil'

// Bahasa & tema pilihan pengunjung (cookie) untuk halaman publik
export async function pilihanTampil(): Promise<{ lang: Lang; tema: 'light' | 'dark' | null }> {
  const c = await cookies()
  const t = c.get('ss-tema')?.value
  return { lang: bacaLang(c.get(COOKIE_BAHASA)?.value), tema: t === 'dark' || t === 'light' ? t : null }
}

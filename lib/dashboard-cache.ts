import { revalidateTag } from 'next/cache'
import { after } from 'next/server'

// Dashboard kawasan di-cache 5 menit (unstable_cache, tag ini). Setiap API
// yang mengubah data petak/musim/scan/kawasan memanggil bustDashboardAfter()
// supaya peta & tabel dashboard langsung ikut berubah — dijalankan SETELAH
// response terkirim (after), jadi perubahan database sudah tersimpan.
export const DASHBOARD_TAG = 'dashboard-kawasan'

export function bustDashboardAfter() {
  after(() => {
    try { revalidateTag(DASHBOARD_TAG, { expire: 0 }) } catch {}
  })
}

// Terjemahkan profil kawasan ke Inggris di belakang layar (setelah respons terkirim), lalu buang cache
export function terjemahAfter(kawasanId: string) {
  after(async () => {
    try {
      const { terjemahkanKawasan } = await import('@/lib/terjemah')
      await terjemahkanKawasan(kawasanId)
      revalidateTag(DASHBOARD_TAG, { expire: 0 })
    } catch (e) { console.error('[terjemah]', e) }
  })
}

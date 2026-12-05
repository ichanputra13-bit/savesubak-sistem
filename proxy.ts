import { NextResponse, type NextRequest } from 'next/server'

// Gembok sementara untuk demo online (belum ada sistem login).
// Aktif hanya kalau env DEMO_PASSWORD diisi (di Vercel). Di laptop (tanpa env) tidak aktif.
// /api/cron dikecualikan karena sudah dilindungi CRON_SECRET.
// /daftar + /api/daftar (formulir pendaftaran subak publik; isinya menunggu persetujuan Admin).
// /profil (profil subak PUBLIK — hanya kawasan dengan profil_publik = true; 05 Des 2026).
// /media/ (aset publik presentasi: video & ilustrasi Journey) dan /vendor/ (jsPDF) juga terbuka.
export function proxy(request: NextRequest) {
  const password = process.env.DEMO_PASSWORD
  if (!password) return NextResponse.next()
  // Halaman depan (/) publik sejak 05 Des 2026: perkenalan sistem, hanya angka ringkasan.
  if (request.nextUrl.pathname === '/') return NextResponse.next()

  const header = request.headers.get('authorization') ?? ''
  if (header.startsWith('Basic ')) {
    try {
      const decoded = atob(header.slice(6))
      const i = decoded.indexOf(':')
      const user = decoded.slice(0, i).trim().toLowerCase()
      const pass = decoded.slice(i + 1)
      if (pass === password) return NextResponse.next()
      // Akun tambahan per orang (env DEMO_USERS = "gede:xxxx,nama2:yyyy") — 04 Des 2026
      for (const pair of (process.env.DEMO_USERS ?? '').split(',')) {
        const j = pair.indexOf(':')
        if (j > 0 && user === pair.slice(0, j).trim().toLowerCase() && pass === pair.slice(j + 1)) {
          return NextResponse.next()
        }
      }
    } catch {}
  }
  // Hanya buka halaman (navigasi dokumen) yang memunculkan kotak password. Permintaan latar belakang
  // (prefetch link, ikon, manifest) cukup ditolak diam-diam, supaya pengunjung halaman publik /profil
  // tidak tiba-tiba dimintai password. (05 Des 2026)
  const dest = request.headers.get('sec-fetch-dest')
  const prefetch = request.headers.get('next-router-prefetch') || request.headers.get('purpose') === 'prefetch' || request.headers.get('rsc')
  if ((dest && dest !== 'document') || prefetch) {
    return new NextResponse(null, { status: 401 })
  }
  return new NextResponse('Masukkan password demo Save Subak.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Save Subak", charset="UTF-8"' },
  })
}

export const config = {
  matcher: ['/((?!api/cron|api/daftar|daftar|profil|logo-save-subak.png|media/|vendor/|_next/static|_next/image|favicon.ico).*)'],
}

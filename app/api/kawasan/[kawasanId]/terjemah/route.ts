import { NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'
import { terjemahkanKawasan } from '@/lib/terjemah'
import { DASHBOARD_TAG } from '@/lib/dashboard-cache'

// Terjemahkan ulang profil ke Inggris (tombol di dashboard). Di balik password (proxy.ts).
export const maxDuration = 60
export async function POST(_req: Request, { params }: { params: Promise<{ kawasanId: string }> }) {
  const { kawasanId } = await params
  const ok = await terjemahkanKawasan(kawasanId)
  if (ok) revalidateTag(DASHBOARD_TAG, { expire: 0 })
  return NextResponse.json({ ok }, { status: ok ? 200 : 502 })
}

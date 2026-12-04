import type { Metadata } from 'next'
import LahanForm from '@/components/lahan/LahanForm'

export const metadata: Metadata = { title: 'Data lahan petani — Save Subak Sistem' }

// Formulir tim lapangan (di balik password): catat lahan petani → masuk "Belum digambar"
export default async function LahanBaruPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  const { k } = await searchParams
  return <LahanForm kawasanAwal={k} />
}

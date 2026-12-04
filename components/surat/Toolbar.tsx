'use client'

import { useRouter } from 'next/navigation'

// Bilah atas surat (tidak ikut tercetak): pilih kawasan untuk isi otomatis + tombol cetak
export default function SuratToolbar({ list, pilih }: { list: { id: string; name: string }[]; pilih: string | null }) {
  const router = useRouter()
  return (
    <div className="tb">
      <a href="/kawasan">← Kawasan</a>
      <select value={pilih ?? ''} onChange={(e) => router.push(e.target.value ? `?k=${e.target.value}` : '?')}>
        <option value="">Kosong (diisi tangan)</option>
        {list.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
      </select>
      <button onClick={() => window.print()}>🖨 Cetak / simpan PDF</button>
    </div>
  )
}

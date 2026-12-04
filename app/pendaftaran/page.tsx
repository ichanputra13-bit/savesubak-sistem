import { createAdminClient } from '@/lib/supabase/admin'
import PendaftaranClient, { type Item } from '@/components/daftar/PendaftaranClient'

export const dynamic = 'force-dynamic'

// Daftar pendaftaran subak/kelompok dari formulir publik /daftar (di balik password).
export default async function PendaftaranPage() {
  const supabase = createAdminClient()
  const { data } = await supabase.from('pendaftaran_kawasan')
    .select('id, status, kawasan_id, jenis, nama, data, foto, pengisi_nama, pengisi_hp, pengisi_email, catatan_admin, created_at, reviewed_at, kawasan:kawasan_id(name)')
    .order('created_at', { ascending: false }).limit(100)
  return <PendaftaranClient items={(data ?? []) as unknown as Item[]} storageBase={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/kawasan-foto/`} />
}

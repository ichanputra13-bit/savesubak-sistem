import { createAdminClient } from '@/lib/supabase/admin'
import { JENIS_LABEL, KOLOM_TEKS, type FotoInput, type ProfilData } from '@/lib/profil'

type Admin = ReturnType<typeof createAdminClient>

// Profil lengkap 1 kawasan (untuk prefill formulir & halaman profil)
export async function ambilProfil(supabase: Admin, kawasanId: string) {
  const [{ data: k }, { data: prajuru }, { data: munduk }, { data: foto }] = await Promise.all([
    supabase.from('kawasan').select('*').eq('id', kawasanId).maybeSingle(),
    supabase.from('kawasan_prajuru').select('jabatan, nama, hp').eq('kawasan_id', kawasanId).order('urut'),
    supabase.from('kawasan_munduk').select('kode, nama, kelian, hp, luas_ha').eq('kawasan_id', kawasanId).order('urut'),
    supabase.from('kawasan_foto').select('id, path, caption').eq('kawasan_id', kawasanId).order('created_at'),
  ])
  if (!k) return null
  return { kawasan: k, prajuru: prajuru ?? [], munduk: munduk ?? [], foto: foto ?? [] }
}

// Terapkan isi pendaftaran yang disetujui: buat kawasan baru, atau perbarui kawasan lama
export async function terapkanPendaftaran(supabase: Admin, d: ProfilData, foto: FotoInput[], kawasanId: string | null) {
  const kolom: Record<string, unknown> = {
    name: d.nama, jenis: d.jenis,
    jumlah_anggota: d.jumlah_anggota ?? null, luas_resmi_ha: d.luas_resmi_ha ?? null,
    jenis_lahan: d.jenis_lahan ?? null,
  }
  for (const k of KOLOM_TEKS) kolom[k] = (d as unknown as Record<string, string>)[k] || null
  const sampul = foto.find((f) => f.sampul) ?? foto[0]
  if (sampul) kolom.foto_sampul = sampul.path

  let id = kawasanId
  if (id) {
    const { error } = await supabase.from('kawasan').update({ ...kolom, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) throw new Error(error.message)
  } else {
    const region = [d.desa, d.kecamatan, d.kabupaten].filter(Boolean).join(', ') || 'Bali'
    const { data, error } = await supabase.from('kawasan').insert({ ...kolom, local_term: JENIS_LABEL[d.jenis], region }).select('id').single()
    if (error) throw new Error(error.message)
    id = data.id as string
  }

  // Prajuru & munduk: isi formulir = daftar terbaru (diganti seluruhnya)
  await supabase.from('kawasan_prajuru').delete().eq('kawasan_id', id)
  if (d.prajuru.length) {
    const { error } = await supabase.from('kawasan_prajuru').insert(d.prajuru.map((p, i) => ({ kawasan_id: id, jabatan: p.jabatan, nama: p.nama, hp: p.hp || null, urut: i })))
    if (error) throw new Error(error.message)
  }
  await supabase.from('kawasan_munduk').delete().eq('kawasan_id', id)
  if (d.munduk.length) {
    const { error } = await supabase.from('kawasan_munduk').insert(d.munduk.map((m, i) => ({ kawasan_id: id, kode: m.kode || null, nama: m.nama, kelian: m.kelian || null, hp: m.hp || null, luas_ha: m.luas_ha ?? null, urut: i })))
    if (error) throw new Error(error.message)
  }
  // Foto: ditambahkan ke galeri (foto lama tidak dihapus)
  if (foto.length) {
    const { error } = await supabase.from('kawasan_foto').insert(foto.map((f) => ({ kawasan_id: id, path: f.path, caption: f.caption || null })))
    if (error) throw new Error(error.message)
  }
  return id as string
}

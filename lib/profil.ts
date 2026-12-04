// Profil subak / kelompok — tipe & pilihan bersama (dipakai formulir /daftar,
// API pendaftaran, dan halaman profil). Lihat docs/migration_v25_profil_subak.sql.

export type Jenis = 'subak' | 'kelompok_tani' | 'gapoktan' | 'individu' | 'perusahaan'

export const JENIS_LABEL: Record<Jenis, string> = {
  subak: 'Subak',
  kelompok_tani: 'Kelompok Tani',
  gapoktan: 'Gapoktan',
  individu: 'Petani individu',
  perusahaan: 'Perusahaan / lembaga',
}

// Jabatan yang ditawarkan per jenis (selalu bisa diketik sendiri lewat "Lainnya")
export const JABATAN: Record<Jenis, string[]> = {
  subak: ['Pekaseh', 'Panglima / Petajuh (pembantu pekaseh)', 'Penyarikan (sekretaris)', 'Petengen (bendahara)', 'Kasinoman / Juru arah'],
  kelompok_tani: ['Ketua', 'Wakil ketua', 'Sekretaris', 'Bendahara'],
  gapoktan: ['Ketua', 'Wakil ketua', 'Sekretaris', 'Bendahara'],
  individu: ['Pemilik / petani'],
  perusahaan: ['Penanggung jawab', 'Kontak lapangan'],
}

export type JenisLahan = 'organik' | 'konversi' | 'regenerative' | 'umum'
export const JENIS_LAHAN: Record<JenisLahan, string> = { organik: 'Organik', konversi: 'Konversi', regenerative: 'Regenerative', umum: 'Umum (campuran)' }

// Kabupaten/kota di Bali — pilihan wajib di formulir; dipakai juga untuk halaman Subak Mitra per kabupaten (/profil/k/<slug>)
export const KABUPATEN = ['Badung', 'Bangli', 'Buleleng', 'Gianyar', 'Jembrana', 'Karangasem', 'Klungkung', 'Tabanan', 'Kota Denpasar'] as const
export const slugKab = (k: string) => k.toLowerCase().replace(/^kota\s+/, '').replace(/\s+/g, '-')
export const kabDariSlug = (slug: string) => KABUPATEN.find((k) => slugKab(k) === slug.toLowerCase()) ?? null

export interface Prajuru { jabatan: string; nama: string; hp?: string }
export interface Munduk { kode?: string; nama: string; kelian?: string; hp?: string; luas_ha?: number | null }
export interface FotoInput { path: string; caption?: string; sampul?: boolean }

export interface ProfilData {
  jenis: Jenis
  nama: string
  desa?: string; kecamatan?: string; kabupaten?: string
  tahun_berdiri?: string
  jumlah_anggota?: number | null
  luas_resmi_ha?: number | null
  pola_tanam?: string
  sumber_air?: string
  pura?: string
  odalan?: string
  batas_utara?: string; batas_selatan?: string; batas_timur?: string; batas_barat?: string
  cerita?: string
  keunikan?: string
  gapoktan_anggota?: string
  jenis_lahan?: JenisLahan | null
  lokasi?: { lat: number; lng: number } | null
  prajuru: Prajuru[]
  munduk: Munduk[]
  pengisi: { nama: string; hp?: string; email?: string; peran?: string }
}

// Kolom teks di tabel kawasan yang diisi langsung dari ProfilData
export const KOLOM_TEKS = ['desa', 'kecamatan', 'kabupaten', 'tahun_berdiri', 'pola_tanam', 'sumber_air', 'pura', 'odalan',
  'batas_utara', 'batas_selatan', 'batas_timur', 'batas_barat', 'cerita', 'keunikan', 'gapoktan_anggota'] as const

const s = (v: unknown, max = 4000) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const n = (v: unknown) => { const x = typeof v === 'string' ? Number(v.replace(',', '.')) : Number(v); return Number.isFinite(x) && x > 0 ? x : null }

// Validasi kontak pengisi formulir publik (wajib sebelum mendaftarkan subak)
export const hpValid = (v: string) => /^(\+?62|0)8\d{7,12}$/.test(v.replace(/[\s.-]/g, ''))
export const emailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

// Bersihkan & batasi input dari formulir publik
export function bersihkan(raw: unknown): ProfilData | string {
  const d = (raw ?? {}) as Record<string, unknown>
  const jenis = d.jenis as Jenis
  if (!JENIS_LABEL[jenis]) return 'Jenis belum dipilih'
  const nama = s(d.nama, 120)
  if (!nama) return 'Nama subak / kelompok wajib diisi'
  const pengisi = (d.pengisi ?? {}) as Record<string, unknown>
  if (!s(pengisi.nama)) return 'Nama pengisi formulir wajib diisi'
  if (!hpValid(s(pengisi.hp))) return 'No. HP / WA pengisi wajib diisi dengan benar (mis. 0812…)'
  if (!emailValid(s(pengisi.email))) return 'Email pengisi wajib diisi dengan benar'
  if (!(KABUPATEN as readonly string[]).includes(s(d.kabupaten))) return 'Kabupaten wajib dipilih'
  const out: ProfilData = {
    jenis, nama,
    jumlah_anggota: n(d.jumlah_anggota) !== null ? Math.round(n(d.jumlah_anggota) as number) : null,
    luas_resmi_ha: n(d.luas_resmi_ha),
    jenis_lahan: (['organik', 'konversi', 'regenerative', 'umum'] as string[]).includes(d.jenis_lahan as string) ? (d.jenis_lahan as JenisLahan) : null,
    lokasi: d.lokasi && typeof d.lokasi === 'object' && Number.isFinite((d.lokasi as { lat: number }).lat) ? { lat: Number((d.lokasi as { lat: number }).lat), lng: Number((d.lokasi as { lng: number }).lng) } : null,
    prajuru: (Array.isArray(d.prajuru) ? d.prajuru : []).map((p: Record<string, unknown>) => ({ jabatan: s(p.jabatan, 80), nama: s(p.nama, 120), hp: s(p.hp, 30) })).filter((p) => p.nama && p.jabatan).slice(0, 30),
    munduk: (Array.isArray(d.munduk) ? d.munduk : []).map((m: Record<string, unknown>) => ({ kode: s(m.kode, 6).toUpperCase(), nama: s(m.nama, 120), kelian: s(m.kelian, 120), hp: s(m.hp, 30), luas_ha: n(m.luas_ha) })).filter((m) => m.nama).slice(0, 40),
    pengisi: { nama: s(pengisi.nama, 120), hp: s(pengisi.hp, 30), email: s(pengisi.email, 160).toLowerCase(), peran: s(pengisi.peran, 80) },
  }
  for (const k of KOLOM_TEKS) (out as unknown as Record<string, string>)[k] = s(d[k], k === 'cerita' || k === 'keunikan' ? 8000 : 400)
  return out
}

export const fotoUrl = (path: string | null | undefined) =>
  path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/kawasan-foto/${path}` : null

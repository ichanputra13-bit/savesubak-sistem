// Teks halaman publik Subak Mitra & profil subak dalam 2 bahasa (ID | EN).
// Bahasa dipilih pengunjung (cookie ss-bahasa); isian subak diterjemahkan otomatis (lib/terjemah.ts).
export type Lang = 'id' | 'en'
export const COOKIE_BAHASA = 'ss-bahasa'
export const bacaLang = (v: string | undefined | null): Lang => (v === 'en' ? 'en' : 'id')

const D = {
  beranda: ['Beranda', 'Home'], mitra: ['Subak Mitra', 'Partner Subaks'], masuk: ['Masuk', 'Sign in'], masukTim: ['Masuk tim', 'Team sign in'],
  eyebrowMitra: ['Subak mitra', 'Partner subaks'],
  judulMitra1: ['Sawah yang kami', 'The fields we'], judulMitra2: ['rawat bersama', 'care for together'],
  leadMitra: ['Subak dan kelompok tani yang bergabung dengan Save Subak. Setiap sawah dipantau satelit, dan setiap butir beras bisa ditelusuri asalnya.',
    'Subaks and farmer groups that have joined Save Subak. Every field is monitored by satellite, and every grain of rice can be traced back to where it grew.'],
  disiapkan: ['Profil subak sedang disiapkan.', 'Subak profiles are being prepared.'],
  nSubak: ['subak & kelompok', 'subaks & groups'], haDipantau: ['ha dipantau', 'ha monitored'], kabupaten: ['kabupaten', 'regencies'],
  cari: ['Cari nama subak atau desa…', 'Search a subak or village…'], hasil: ['hasil', 'results'], tidakKetemu: ['Tidak ditemukan.', 'Nothing found.'],
  pilihKab: ['Pilih kabupaten', 'Choose a regency'], mitraN: ['mitra', 'partners'],
  semua: ['Semua', 'All'], kecKosong: ['Kecamatan belum dicatat', 'District not recorded'],
  gabung: ['Subak Anda ingin bergabung?', 'Want your subak to join?'], gabungSub: ['Isi formulir pendaftaran, tim kami akan menghubungi.', 'Fill in the registration form and our team will get in touch.'],
  daftarkan: ['Daftarkan subak', 'Register a subak'],
  kembaliMitra: ['← Subak mitra', '← Partner subaks'], wilayahLain: ['Wilayah lain', 'Other areas'],
  belumAdaKab: ['Belum ada subak mitra di wilayah ini.', 'No partner subaks in this area yet.'],
  adaLain: ['Ada subak lain di', 'Know another subak in'], ajakGabung: ['Ajak bergabung lewat formulir pendaftaran.', 'Invite them to join through the registration form.'],
  pratinjau: ['👁 Pratinjau — profil ini belum tampil untuk umum. Tampilkan dari dashboard kawasan.', '👁 Preview — this profile is not public yet. Publish it from the area dashboard.'],
  mitraSave: ['Mitra Save Subak', 'Save Subak partner'], sertif: ['petak bersertifikat organik', 'certified organic plots'], satelit: ['Dipantau satelit', 'Satellite-monitored'],
  haPeta: ['ha terpetakan', 'ha mapped'], petak: ['petak sawah', 'rice plots'], haWil: ['ha luas wilayah', 'ha total area'], anggota: ['anggota', 'members'], munduk: ['munduk', 'munduk'], berdiri: ['tahun berdiri', 'founded'],
  tabProfil: ['Profil', 'Profile'], tabLahan: ['Data lahan', 'Field data'],
  kosong: ['Belum diisi — lengkapi lewat tautan “Lengkapi profil”.', 'Not filled in yet — complete it via the “Complete profile” link.'],
  cerita: ['Cerita', 'Story'], istimewa: ['Yang membuatnya istimewa', 'What makes it special'], galeri: ['Galeri', 'Gallery'],
  mundukJudul: ['Munduk (bagian wilayah)', 'Munduk (sub-areas)'], kelian: ['Kelian', 'Head'], sekilas: ['Sekilas', 'At a glance'], pengurus: ['Pengurus', 'Leaders'],
  airPura: ['Air & pura', 'Water & temples'], sumberAir: ['💧 Sumber air', '💧 Water source'], pura: ['🛕 Pura', '🛕 Temple'], odalan: ['🌸 Odalan', '🌸 Odalan (temple festival)'],
  batasWil: ['Batas wilayah', 'Boundaries'], utara: ['Utara', 'North'], selatan: ['Selatan', 'South'], timur: ['Timur', 'East'], barat: ['Barat', 'West'],
  fJenis: ['Jenis', 'Type'], fDesa: ['Desa', 'Village'], fKec: ['Kecamatan', 'District'], fKab: ['Kabupaten', 'Regency'], fBerdiri: ['Berdiri', 'Founded'],
  fPola: ['Pola tanam', 'Planting pattern'], fLahan: ['Jenis lahan', 'Farming'], fGapoktan: ['Anggota gapoktan', 'Federation members'],
  kondisi: ['Kondisi sawah', 'Field conditions'], varietas: ['Varietas padi', 'Rice varieties'], perMunduk: ['Per munduk', 'By munduk'],
  belumData: ['Belum ada data.', 'No data yet.'], belumDicatat: ['Belum dicatat', 'Not recorded'], belumPeta: ['Petak sawah belum dipetakan.', 'Rice plots have not been mapped yet.'],
  sumberSatelit: ['Dibaca dari citra satelit Sentinel', 'Read from Sentinel satellite imagery'], terakhir: [', pembaruan terakhir', ', last updated'],
  berasJudul: ['Beras dari sawah ini', 'Rice from these fields'], berasSub: ['Setiap butir bisa ditelusuri sampai ke petaknya.', 'Every grain can be traced back to its plot.'],
  kenal: ['Kenal Save Subak', 'About Save Subak'], daftarAnda: ['Daftarkan subak Anda', 'Register your subak'],
  footer: ['Save Subak · Data lahan diperbarui otomatis dari satelit · Nama petani tidak ditampilkan untuk menjaga privasi', 'Save Subak · Field data updated automatically from satellite · Farmer names are hidden to protect their privacy'],
  terjemahOtomatis: ['', 'Story and details translated automatically from Indonesian.'],
  fasePetak: ['fase belum terbaca', 'stage not detected'], belumTerbaca: ['Belum terbaca', 'Not detected'],
} as const
export type Kunci = keyof typeof D
export const tr = (lang: Lang, k: Kunci) => D[k][lang === 'en' ? 1 : 0]

export const FASE_LABEL: Record<string, [string, string]> = {
  kosong: ['Bera / olah tanah', 'Fallow / ploughing'], semai: ['Semai / baru tanam', 'Seedling / just planted'], vegetatif: ['Tumbuh daun', 'Growing'],
  generatif: ['Bunting / berbunga', 'Flowering'], pematangan: ['Menguning', 'Ripening'],
}
const JENIS_EN: Record<string, string> = { Subak: 'Subak', 'Kelompok Tani': 'Farmer group', Gapoktan: 'Farmer group federation', 'Petani individu': 'Individual farmer', 'Perusahaan / lembaga': 'Company / institution' }
const LAHAN_EN: Record<string, string> = { Organik: 'Organic', Konversi: 'In conversion', Regenerative: 'Regenerative', 'Umum (campuran)': 'Mixed' }
const JABATAN_EN: [RegExp, string][] = [[/^pekaseh/i, 'Pekaseh (subak head)'], [/^panglima|^petajuh/i, 'Panglima (deputy)'], [/^penyarikan/i, 'Penyarikan (secretary)'], [/^petengen/i, 'Petengen (treasurer)'], [/^kasinoman|^juru arah/i, 'Kasinoman (messenger)'], [/^wakil ketua/i, 'Vice chair'], [/^ketua/i, 'Chair'], [/^sekretaris/i, 'Secretary'], [/^bendahara/i, 'Treasurer']]
export const enJenis = (lang: Lang, v: string | null) => (lang === 'en' && v ? JENIS_EN[v] ?? v : v)
export const enLahan = (lang: Lang, v: string | null) => (lang === 'en' && v ? LAHAN_EN[v] ?? v : v)
export const enJabatan = (lang: Lang, v: string) => (lang === 'en' ? JABATAN_EN.find(([r]) => r.test(v))?.[1] ?? v : v)
export const namaKab = (lang: Lang, kab: string) => (kab === 'Lainnya' ? (lang === 'en' ? 'Other' : 'Lainnya') : kab)
export const judulKab = (lang: Lang, kab: string) =>
  kab === 'Lainnya' ? tr(lang, 'wilayahLain') : kab.startsWith('Kota') ? (lang === 'en' ? `${kab.replace('Kota ', '')} City` : kab) : lang === 'en' ? `${kab} Regency` : `Kabupaten ${kab}`
export const locale = (lang: Lang) => (lang === 'en' ? 'en-GB' : 'id-ID')

import type { Metadata } from 'next'
import { unstable_cache } from 'next/cache'
import { Anton, Lora, Poppins } from 'next/font/google'
import { createAdminClient } from '@/lib/supabase/admin'
import { DASHBOARD_TAG } from '@/lib/dashboard-cache'
import { pilihanTampil } from '@/lib/pilihan-tampil'
import { PROFIL_CSS } from '@/components/profil/profil-css'
import SiteHeader from '@/components/profil/SiteHeader'

// Halaman depan PUBLIK sistem.savesubak.org (05 Des 2026) — gaya savesubak.org (hitam-hijau).
// Angka diambil langsung dari database (ringkasan saja, tanpa data pribadi petani).
const anton = Anton({ subsets: ['latin'], weight: '400', variable: '--f-anton', display: 'swap' })
const lora = Lora({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-lora', display: 'swap' })
const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--f-pop', display: 'swap' })

export const metadata: Metadata = {
  title: 'Sistem Save Subak — sawah dipantau satelit, beras bisa dilacak',
  description: 'Sistem Save Subak memantau sawah subak di Bali lewat satelit: kehijauan, air, fase tanam, dan riwayat panen setiap petak.',
}
export const dynamic = 'force-dynamic'

const ambilAngka = unstable_cache(
  async () => {
    const db = createAdminClient()
    const [kw, pt, sl] = await Promise.all([
      db.from('kawasan').select('id', { count: 'exact', head: true }),
      db.from('plots').select('area_ha').eq('is_deleted', false),
      db.from('satellite_logs').select('id', { count: 'exact', head: true }),
    ])
    const petak = pt.data ?? []
    return {
      kawasan: kw.count ?? 0,
      petak: petak.length,
      ha: petak.reduce((a, p) => a + Number(p.area_ha ?? 0), 0),
      citra: sl.count ?? 0,
    }
  },
  ['beranda-angka-v1'],
  { revalidate: 3600, tags: [DASHBOARD_TAG] },
)

const T = {
  id: {
    judul1: 'Sawah dipantau,', judul2: 'beras bisa ', judul3: 'dilacak',
    lead: 'Sistem Save Subak memantau sawah subak di Bali lewat satelit, dari petak sampai piring Anda.',
    nSubak: 'subak & kelompok tani', nHa: 'ha sawah dipetakan', nPetak: 'petak dipantau satelit',
    mitra: 'Subak Mitra', mitraSub: 'Profil, peta, cerita & foto setiap subak.', mitraBtn: 'Lihat Subak Mitra →',
    lacak: 'Lacak Beras', segera: 'segera', lacakSub: 'Masukkan kode karung, lihat petak asalnya.', kode: 'Kode karung…', lacakBtn: 'Lacak',
    daftar: 'Daftarkan Subak', daftarSub: 'Formulir online, gratis, tanpa biaya.', daftarBtn: 'Daftar sekarang →',
    eyebrow: 'Di dalam sistem', judulFitur: 'Apa yang kami pantau setiap hari',
    f1: ['Setiap petak dipantau dari satelit', 'Batas setiap petak digambar di atas citra satelit. Sistem membaca kehijauan tanaman, fase tumbuh, dan kondisi air sawah secara otomatis.',
      ['Kehijauan tanaman (NDVI) dari satelit Sentinel-2', 'Sawah tergenang atau kering dibaca radar, tembus awan musim hujan', 'Fase tanam: vegetatif, generatif, pematangan', 'Deteksi bekas bakar jerami']],
    g: ['Riwayat setiap petak, sejak 2023', 'Setiap petak punya catatan satelit ratusan kali sejak Juli 2023, dari citra optik (Sentinel-2) dan radar (Sentinel-1). Musim tanam, puncak hijau, dan panen terlihat jelas dalam satu grafik.'],
    citra: 'data satelit tersimpan', revisit: 'satelit optik lewat lagi', revisitB: '5 hari', awan: 'Tembus awan', awanSub: 'radar tetap membaca air saat musim hujan',
    f3: ['Picu satelit kapan saja', 'Tidak perlu menunggu laporan bulanan. Satu tombol Scan semua petak langsung meminta citra satelit terbaru untuk seluruh kawasan, lalu dashboard diperbarui otomatis.',
      ['Citra optik & radar terbaru dalam hitungan menit', 'Scan otomatis terjadwal setiap hari', 'Cuaca, curah hujan, angin & prakiraan 3 hari', 'Neraca air 7 hari, sasih, wuku & hari suci Bali']],
    f4: ['Data petani & hasil panen', 'Setiap petak tercatat pemilik, luas, varietas, dan produktivitasnya. Sistem memberi saran otomatis untuk pekaseh.',
      ['Produktivitas per petak (t/ha) dan perkiraan panen', 'Pola pengairan hemat air (AWD) dan perkiraan emisi yang dihindari', 'Saran otomatis dari satelit, radar, cuaca & kalender', 'Data pribadi petani tidak ditampilkan ke publik']],
    f5: ['Profil subak untuk publik', 'Setiap subak mitra punya halaman sendiri yang bisa dibuka siapa saja: cerita, peta, foto, dan data lahan.',
      ['Dua bahasa otomatis (Indonesia & Inggris)', 'Mode gelap & terang', 'Dikelompokkan per kabupaten']],
    f6: ['Daftar online & surat resmi', 'Subak baru mendaftar lewat formulir online. Setelah disetujui, surat keikutsertaan dengan kop Save Subak dan kode QR langsung siap dicetak.',
      ['Formulir bertahap, bisa dari HP', 'Persetujuan oleh admin sebelum tampil', 'Surat 1 halaman A4, siap tanda tangan']],
    segeraHadir: 'Segera hadir',
    s1: ['Lacak beras', 'Dari karung ke petak', 'Setiap karung punya kode. Pindai, lalu lihat petak, petani, dan tanggal panennya.'],
    s2: ['Karbon', 'Laporan pengurangan emisi', 'Catatan pengairan hemat air (AWD) dari satelit sebagai dasar kredit karbon subak.'],
    masukTim: 'Masuk tim',
  },
  en: {
    judul1: 'Fields monitored,', judul2: 'rice you can ', judul3: 'trace',
    lead: 'The Save Subak system monitors subak rice fields in Bali by satellite, from the plot to your plate.',
    nSubak: 'subaks & farmer groups', nHa: 'ha of fields mapped', nPetak: 'plots monitored by satellite',
    mitra: 'Partner Subaks', mitraSub: 'Profile, map, story & photos of every subak.', mitraBtn: 'See partner subaks →',
    lacak: 'Trace Rice', segera: 'soon', lacakSub: 'Enter the sack code, see the plot it came from.', kode: 'Sack code…', lacakBtn: 'Trace',
    daftar: 'Register a Subak', daftarSub: 'Online form, free of charge.', daftarBtn: 'Register now →',
    eyebrow: 'Inside the system', judulFitur: 'What we monitor every day',
    f1: ['Every plot watched from space', 'Each plot boundary is drawn on satellite imagery. The system reads crop greenness, growth stage and field water automatically.',
      ['Crop greenness (NDVI) from Sentinel-2', 'Flooded or dry fields read by radar, even through rainy-season clouds', 'Growth stage: vegetative, reproductive, ripening', 'Straw-burning detection']],
    g: ['Every plot\'s history, since 2023', 'Each plot has hundreds of satellite readings since July 2023, from optical (Sentinel-2) and radar (Sentinel-1) imagery. Planting, peak green and harvest show clearly in one chart.'],
    citra: 'satellite readings stored', revisit: 'optical satellite revisit', revisitB: '5 days', awan: 'Through clouds', awanSub: 'radar still reads water in the rainy season',
    f3: ['Trigger the satellite any time', 'No waiting for monthly reports. One Scan all plots button requests the latest satellite imagery for the whole area, and the dashboard updates itself.',
      ['Latest optical & radar imagery within minutes', 'Automatic daily scans', 'Weather, rainfall, wind & 3-day forecast', '7-day water balance, Balinese calendar & holy days']],
    f4: ['Farmers & harvest records', 'Every plot records its owner, area, variety and yield. The system gives automatic suggestions to the pekaseh.',
      ['Yield per plot (t/ha) and harvest estimate', 'Water-saving irrigation (AWD) and estimated emissions avoided', 'Suggestions from satellite, radar, weather & calendar', 'Farmers\' personal data is never public']],
    f5: ['Public subak profiles', 'Every partner subak has its own page anyone can open: story, map, photos and field data.',
      ['Automatic Indonesian & English', 'Dark & light mode', 'Grouped by regency']],
    f6: ['Online registration & official letter', 'New subaks register online. Once approved, a participation letter with the Save Subak letterhead and QR code is ready to print.',
      ['Step-by-step form, works on phones', 'Admin approval before going public', 'One-page A4 letter, ready to sign']],
    segeraHadir: 'Coming soon',
    s1: ['Trace rice', 'From sack to plot', 'Every sack has a code. Scan it to see the plot, the farmer and the harvest date.'],
    s2: ['Carbon', 'Emission reduction reports', 'Satellite records of water-saving irrigation (AWD) as the basis for subak carbon credits.'],
    masukTim: 'Team sign in',
  },
}

const CSS = `
.ld{position:relative;background:#000;color:#f4f4f0;font-family:var(--f-pop),sans-serif}
.ld .pp{background:transparent}.ld .hdr{position:absolute;top:0;left:0;right:0;z-index:5}
.ld .anton{font-family:var(--f-anton),sans-serif;text-transform:uppercase;font-weight:400;letter-spacing:.3px}
.ld .lora{font-family:var(--f-lora),serif}
.ld .hero{position:relative;min-height:70vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:130px 20px 60px;background:url(/media/beranda/hero.jpg) center/cover}
.ld .hero:after{content:"";position:absolute;inset:0;background:linear-gradient(#000a,#0007 60%,#000)}
.ld .hero>div{position:relative;z-index:1;max-width:1000px}
.ld .hero h1{font-size:clamp(46px,8vw,104px);line-height:1}.ld .hero h1 span{color:#5db26f}
.ld .hero p{font-size:clamp(16px,2vw,20px);color:#e6e6e0;margin-top:16px}
.ld .angka{display:flex;justify-content:center;flex-wrap:wrap;gap:20px 90px;padding:34px 20px 8px;text-align:center}
.ld .angka b{font-family:var(--f-anton);font-weight:400;font-size:clamp(44px,6vw,64px);color:#5db26f}
.ld .angka span{display:block;font-family:var(--f-lora),serif;color:#bbb}
.ld .kartu{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;max-width:1120px;margin:0 auto;padding:24px 20px 70px}
.ld .kartu>div,.ld .kartu>a{border:1px solid #2a2a28;border-radius:16px;padding:22px;background:#0f0f0e;color:inherit;text-decoration:none;display:block}
.ld .kartu>a:hover{border-color:#5db26f}
.ld .kartu h3{font-family:var(--f-anton);font-weight:400;font-size:28px}
.ld .kartu p{font-family:var(--f-lora),serif;color:#bbb;margin:4px 0 14px}
.ld .kartu .ln{color:#5db26f;font-size:14px;font-weight:600}
.ld .q{display:flex;border:1px solid #333;border-radius:8px;overflow:hidden;font-size:13px;opacity:.7}.ld .q span{flex:1;padding:9px;color:#777}.ld .q em{background:#5db26f;color:#08150b;padding:9px 14px;font-style:normal;font-weight:600}
.ld .soon{font-family:var(--f-pop);font-size:11px;background:#2a2a28;color:#ccc;border-radius:99px;padding:2px 9px;margin-left:8px;vertical-align:middle;text-transform:none}
.ld .jf{text-align:center;padding:30px 20px 6px}.ld .jf p{color:#5db26f;font-size:13px;letter-spacing:3px;font-weight:600;text-transform:uppercase}.ld .jf h2{font-size:clamp(34px,5vw,54px);margin-top:6px}
.ld .f{display:grid;grid-template-columns:1.35fr 1fr;gap:56px;align-items:center;max-width:1300px;margin:0 auto;padding:56px 24px}
.ld .f.r{grid-template-columns:1fr 1.35fr}.ld .f.r .shot{order:2}
.ld .shot{border-radius:14px;overflow:hidden;border:1px solid #2a2a28;box-shadow:0 30px 60px -20px #5db26f33}.ld .shot img{display:block;width:100%;height:auto}
.ld .no{font-family:var(--f-anton);color:#5db26f;font-size:20px}
.ld .f h3,.ld .gr h3{font-family:var(--f-anton);font-weight:400;font-size:clamp(30px,3.6vw,42px);line-height:1.05;text-transform:uppercase;margin:6px 0 12px}
.ld .f p,.ld .gr p{font-family:var(--f-lora),serif;color:#cfcfc8;font-size:17px;line-height:1.6}
.ld .f ul{list-style:none;margin:16px 0 0;padding:0}.ld .f li{padding:8px 0 8px 26px;position:relative;font-size:15px;color:#e6e6e0;border-top:1px solid #1d1d1b}
.ld .f li:before{content:"✓";position:absolute;left:0;color:#5db26f;font-weight:700}
.ld .gr{max-width:1300px;margin:0 auto;padding:56px 24px;text-align:center}.ld .gr p{max-width:820px;margin:0 auto 26px}
.ld .tiga{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:24px}.ld .tiga div{border:1px solid #2a2a28;border-radius:14px;padding:18px}
.ld .tiga b{font-family:var(--f-anton);font-weight:400;font-size:34px;color:#5db26f}.ld .tiga span{display:block;color:#bbb;font-family:var(--f-lora),serif}
.ld .sg{display:grid;grid-template-columns:1fr 1fr;gap:20px;max-width:1120px;margin:0 auto;padding:20px 20px 90px}
.ld .sg div{border:1px dashed #3a3a37;border-radius:16px;padding:24px}.ld .sg small{color:#5db26f;letter-spacing:2px;font-size:12px;font-weight:600;text-transform:uppercase}
.ld .sg h4{font-family:var(--f-anton);font-weight:400;font-size:26px;margin:4px 0}.ld .sg p{font-family:var(--f-lora),serif;color:#aaa}
.ld footer{text-align:center;padding:30px;color:#777;border-top:1px solid #1d1d1b;font-size:13px}.ld footer a{color:#aaa}
@media(max-width:860px){.ld .kartu,.ld .sg,.ld .tiga{grid-template-columns:1fr}.ld .f,.ld .f.r{grid-template-columns:1fr;gap:22px;padding:36px 18px}.ld .f.r .shot{order:0}}
`

function Fitur({ no, d, img, kanan }: { no: string; d: (string | string[])[]; img: string; kanan?: boolean }) {
  const [judul, isi, poin] = d as [string, string, string[]]
  return (
    <section className={`f ${kanan ? 'r' : ''}`}>
      <div className="shot"><img src={img} alt={judul} loading="lazy" /></div>
      <div>
        <div className="no">{no}</div>
        <h3>{judul}</h3>
        <p>{isi}</p>
        <ul>{poin.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
    </section>
  )
}

export default async function Beranda() {
  const [{ lang }, n] = await Promise.all([pilihanTampil(), ambilAngka().catch(() => null)])
  const t = T[lang === 'en' ? 'en' : 'id']
  const loc = lang === 'en' ? 'en-US' : 'id-ID'
  const fmt = (v: number) => v.toLocaleString(loc, { maximumFractionDigits: 0 })
  return (
    <div className={`ld ${anton.variable} ${lora.variable} ${poppins.variable}`}>
      <style>{PROFIL_CSS + CSS}</style>
      <div className="pp hdr" data-theme="dark"><SiteHeader lang={lang} tema="dark" aktif="none" terang /></div>

      <section className="hero"><div>
        <h1 className="anton">{t.judul1}<br />{t.judul2}<span>{t.judul3}</span></h1>
        <p className="lora">{t.lead}</p>
      </div></section>

      {n && (
        <div className="angka">
          <div><b>{fmt(n.kawasan)}</b><span>{t.nSubak}</span></div>
          <div><b>{fmt(n.ha)}</b><span>{t.nHa}</span></div>
          <div><b>{fmt(n.petak)}</b><span>{t.nPetak}</span></div>
        </div>
      )}

      <div className="kartu">
        <a href="/profil"><h3>{t.mitra}</h3><p>{t.mitraSub}</p><span className="ln">{t.mitraBtn}</span></a>
        <div><h3>{t.lacak}<span className="soon">{t.segera}</span></h3><p>{t.lacakSub}</p><div className="q"><span>{t.kode}</span><em>{t.lacakBtn}</em></div></div>
        <a href="/daftar"><h3>{t.daftar}</h3><p>{t.daftarSub}</p><span className="ln">{t.daftarBtn}</span></a>
      </div>

      <div className="jf"><p>{t.eyebrow}</p><h2 className="anton">{t.judulFitur}</h2></div>

      <Fitur no="01" d={t.f1} img="/media/beranda/satelit.jpg" />

      <section className="gr">
        <div className="no">02</div>
        <h3>{t.g[0]}</h3>
        <p>{t.g[1]}</p>
        <div className="shot"><img src={lang === 'en' ? '/media/beranda/grafik-en.jpg' : '/media/beranda/grafik.jpg'} alt={t.g[0]} loading="lazy" /></div>
        <div className="tiga">
          <div><b>{n ? `${fmt(Math.floor(n.citra / 1000) * 1000)}+` : '17.000+'}</b><span>{t.citra}</span></div>
          <div><b>{t.revisitB}</b><span>{t.revisit}</span></div>
          <div><b>{t.awan}</b><span>{t.awanSub}</span></div>
        </div>
      </section>

      <Fitur no="03" d={t.f3} img="/media/beranda/picu.jpg" kanan />
      <Fitur no="04" d={t.f4} img="/media/beranda/petani.jpg" />
      <Fitur no="05" d={t.f5} img="/media/beranda/profil.jpg" kanan />
      <Fitur no="06" d={t.f6} img="/media/beranda/surat.jpg" />

      <div className="jf"><p>{t.segeraHadir}</p></div>
      <div className="sg">
        <div><small>{t.s1[0]}</small><h4>{t.s1[1]}</h4><p>{t.s1[2]}</p></div>
        <div><small>{t.s2[0]}</small><h4>{t.s2[1]}</h4><p>{t.s2[2]}</p></div>
      </div>

      <footer>© Save Subak · <a href="https://savesubak.org">savesubak.org</a> · <a href="/kawasan">{t.masukTim}</a></footer>
    </div>
  )
}

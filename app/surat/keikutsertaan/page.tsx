import type { Metadata } from 'next'
import { headers } from 'next/headers'
import QRCode from 'qrcode'
import { createAdminClient } from '@/lib/supabase/admin'
import { JENIS_LABEL, type Jenis } from '@/lib/profil'
import SuratToolbar from '@/components/surat/Toolbar'

// Surat Pernyataan Keikutsertaan Program Save Subak — 1 halaman A4, kop Save Subak.
// Isi: Save Subak membantu MENDATA & MEMASARKAN (tanpa pasal hak/kewajiban, sesuai arahan Ichan 04 Des 2026).
// Pendaftaran lewat formulir /daftar (QR). ?k=<kawasanId> = isi nama otomatis + QR khusus kawasan itu.
export const metadata: Metadata = { title: 'Surat Keikutsertaan — Save Subak', robots: { index: false } }
export const dynamic = 'force-dynamic'

const garis = (isi?: string | null) => (isi ? <b>{isi}</b> : <span className="isian" />)

export default async function SuratKeikutsertaan({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  const { k } = await searchParams
  const db = createAdminClient()
  const { data: list } = await db.from('kawasan').select('id, name').order('name')
  const kw = k ? (await db.from('kawasan').select('id, name, jenis, local_term, desa, kecamatan, kabupaten, profil_token').eq('id', k).maybeSingle()).data : null
  const pengurus = kw ? (await db.from('kawasan_prajuru').select('jabatan, nama').eq('kawasan_id', kw.id).order('urut').limit(1)).data?.[0] : null

  const h = await headers()
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'sistem.savesubak.org'
  const origin = `${host.startsWith('localhost') ? 'http' : 'https'}://${host}`
  const urlDaftar = `${origin}/daftar${kw?.profil_token ? `?t=${kw.profil_token}` : ''}`
  const qr = await QRCode.toString(urlDaftar, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#1d2618', light: '#ffffff' } })
  const jenis = kw ? (JENIS_LABEL[kw.jenis as Jenis] ?? kw.local_term ?? null) : null
  const jabatan = jenis === 'Subak' ? 'Pekaseh' : jenis ? 'Ketua' : null

  return (
    <div className="sp">
      <style>{CSS}</style>
      <SuratToolbar list={(list ?? []) as { id: string; name: string }[]} pilih={kw?.id ?? null} />
      <article className="a4">
        <header className="kop">
          <img src="/logo-save-subak.png" alt="Save Subak" />
          <div>
            <h1>SAVE SUBAK</h1>
            <p>Gerakan pelestarian subak &amp; pertanian padi Bali</p>
            <p className="kecil">savesubak.org · sistem.savesubak.org</p>
          </div>
        </header>
        <div className="rule" />

        <h2>SURAT PERNYATAAN KEIKUTSERTAAN<br />PROGRAM SAVE SUBAK</h2>
        <p className="nomor">Nomor: <span className="isian pendek" /></p>

        <p>Yang bertanda tangan di bawah ini:</p>
        <table className="data"><tbody>
          <tr><td>Nama</td><td>:</td><td>{garis(pengurus?.nama)}</td></tr>
          <tr><td>Jabatan</td><td>:</td><td>{garis(pengurus?.jabatan ?? null)}{!pengurus && <span className="hint">(Pekaseh / Ketua kelompok)</span>}</td></tr>
          <tr><td>Mewakili</td><td>:</td><td>{garis(kw?.name)}{!kw && <span className="hint">(nama subak / kelompok tani / gapoktan)</span>}</td></tr>
          <tr><td>Desa / Kecamatan</td><td>:</td><td>{garis([kw?.desa, kw?.kecamatan].filter(Boolean).join(' / ') || null)}</td></tr>
          <tr><td>Kabupaten</td><td>:</td><td>{garis(kw?.kabupaten)}</td></tr>
          <tr><td>No. HP / WA</td><td>:</td><td>{garis(null)}</td></tr>
        </tbody></table>

        <p>Dengan ini menyatakan bahwa {kw ? <b>{kw.name}</b> : 'subak / kelompok yang kami wakili'} <b>bersedia ikut serta dalam Program Save Subak</b>. Dalam program ini Save Subak membantu kami untuk:</p>
        <ol>
          <li><b>Mendata sawah anggota</b> — luas, batas petak, varietas padi, dan riwayat tanam — serta memantaunya lewat citra satelit.</li>
          <li><b>Memasarkan hasil panen</b> anggota dengan membawa nama dan cerita {jenis?.toLowerCase() ?? 'subak / kelompok'} kami, sehingga pembeli dapat menelusuri asal berasnya.</li>
          <li><b>Menampilkan profil</b> {jenis?.toLowerCase() ?? 'subak / kelompok'} kami (cerita, foto, pengurus, ringkasan lahan) di savesubak.org. Nama dan nomor HP petani tidak ditampilkan untuk umum.</li>
        </ol>
        <p>Keikutsertaan ini bersifat sukarela, <b>tanpa biaya</b>, dan dapat dihentikan sewaktu-waktu dengan memberi tahu tim Save Subak.</p>

        <div className="daftar">
          <div className="qr" dangerouslySetInnerHTML={{ __html: qr }} />
          <div>
            <b>Pendaftaran data</b>
            <p>Data {jenis?.toLowerCase() ?? 'subak / kelompok'} (pengurus, munduk, sumber air, pura, batas wilayah, cerita &amp; foto) diisi lewat formulir dengan memindai kode QR ini menggunakan kamera HP.</p>
            <p className="kecil">{urlDaftar.replace(/^https?:\/\//, '').replace(/\?t=.*/, kw?.profil_token ? '  (khusus ' + kw.name + ')' : '')}</p>
          </div>
        </div>

        <p>Demikian surat pernyataan ini kami buat dengan sebenarnya.</p>
        <p className="tempat"><span className="isian" style={{ width: 150 }} />, <span className="isian" style={{ width: 170 }} /></p>

        <div className="ttd">
          <div><p>Mengetahui,<br /><b>Save Subak</b></p><div className="ruang" /><p><b className="nama">M. Ichsan Putra Andita</b><br />Pendiri</p></div>
          <div><p>Yang menyatakan,<br /><b>{jabatan ?? 'Pekaseh / Ketua'}{kw ? ` ${kw.name}` : ''}</b></p><div className="ruang" /><p><b className="nama">{pengurus?.nama ?? <span className="isian" style={{ width: 200 }} />}</b><br />Tanda tangan &amp; cap</p></div>
        </div>
      </article>
    </div>
  )
}

const CSS = `
html,body{background:#d9d6cc}
.sp{font-family:"Times New Roman",Georgia,serif;color:#1d2618;padding:16px 0 40px}
.sp .tb{font-family:system-ui,sans-serif;max-width:210mm;margin:0 auto 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:0 10px}
.sp .tb a{color:#1d2618;font-size:14px}
.sp .tb select,.sp .tb button{font:inherit;font-size:15px;padding:9px 12px;border-radius:10px;border:1px solid #9a957f;background:#fff;min-height:42px}
.sp .tb select{flex:1;min-width:180px}
.sp .tb button{background:#2f6b3a;color:#fff;border-color:#2f6b3a;font-weight:600;cursor:pointer}
.sp .a4{width:210mm;min-height:297mm;margin:0 auto;background:#fff;padding:16mm 20mm 14mm;box-shadow:0 4px 24px rgba(0,0,0,.18);font-size:12pt;line-height:1.5}
@media(max-width:830px){.sp .a4{width:auto;min-height:0;margin:0 8px;padding:20px 18px}}
.sp .kop{display:flex;align-items:center;gap:16px}
.sp .kop img{width:74px;height:74px;object-fit:contain}
.sp .kop h1{margin:0;font-family:Anton,Impact,"Arial Narrow",sans-serif;font-weight:400;font-size:28pt;letter-spacing:.04em;color:#2f6b3a;line-height:1}
.sp .kop p{margin:2px 0 0;font-size:11pt}
.sp .kecil{font-size:9.5pt!important;color:#555}
.sp .rule{border-top:3px solid #2f6b3a;border-bottom:1px solid #2f6b3a;height:4px;margin:8px 0 14px}
.sp h2{text-align:center;font-size:13pt;margin:6px 0 2px;letter-spacing:.03em;text-decoration:underline;text-underline-offset:3px}
.sp .nomor{text-align:center;margin:0 0 12px}
.sp p{margin:6px 0}
.sp .data{border-collapse:collapse;margin:4px 0 8px 14px}
.sp .data td{padding:3px 6px;vertical-align:bottom}
.sp .data td:first-child{width:130px}
.sp .isian{display:inline-block;width:min(300px,52vw);border-bottom:1px dotted #333;height:1.1em;vertical-align:bottom}
.sp .isian.pendek{width:180px}
.sp .hint{font-size:9.5pt;color:#777;margin-left:6px}
.sp ol{margin:6px 0 6px 0;padding-left:26px}.sp li{margin:3px 0}
.sp .daftar{display:flex;gap:16px;align-items:center;border:1.5px solid #2f6b3a;border-radius:4px 14px 4px 14px;padding:10px 14px;margin:12px 0;background:#f6f8f1}
.sp .qr{width:30mm;height:30mm;flex:none}.sp .qr svg{width:100%;height:100%}
.sp .daftar p{margin:3px 0;font-size:11pt}
.sp .tempat{text-align:right;margin-top:14px}
.sp .ttd{display:grid;grid-template-columns:1fr 1fr;gap:24px;text-align:center;margin-top:6px}
.sp .ruang{height:24mm}
.sp .nama{text-decoration:underline}
/* Cetak: dipadatkan supaya muat 1 halaman A4 (juga dari HP yang menambah header/footer & margin sendiri) */
@page{size:A4;margin:10mm 12mm}
@media print{
  html,body{background:#fff}
  .sp{padding:0}.sp .tb{display:none}
  .sp .a4{box-shadow:none;margin:0;width:auto;min-height:0;padding:0 4mm;font-size:10.5pt;line-height:1.38}
  .sp .kop img{width:58px;height:58px}.sp .kop h1{font-size:22pt}.sp .kop p{font-size:10pt}
  .sp .rule{margin:6px 0 10px}
  .sp h2{font-size:12pt}.sp .nomor{margin-bottom:8px}
  .sp p{margin:4px 0}.sp li{margin:2px 0}
  .sp .data td{padding:1px 6px}.sp .isian{width:300px}
  .sp .daftar{margin:8px 0;padding:8px 12px}.sp .qr{width:24mm;height:24mm}.sp .daftar p{font-size:10pt}
  .sp .tempat{margin-top:8px}
  .sp .ruang{height:17mm}
  .sp .a4,.sp .ttd{break-inside:avoid;page-break-inside:avoid}
  header.w-full{display:none!important}
}
`

'use client'

import { useState } from 'react'
import { JABATAN, JENIS_LABEL, JENIS_LAHAN, type Jenis, type JenisLahan, type Munduk, type Prajuru, type ProfilData } from '@/lib/profil'

type Foto = { path: string; url: string; caption: string; sampul: boolean }
type Teks = Omit<ProfilData, 'prajuru' | 'munduk' | 'pengisi' | 'jenis' | 'jenis_lahan' | 'lokasi' | 'jumlah_anggota' | 'luas_resmi_ha'>

async function kompres(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Gagal kompres foto'))), 'image/jpeg', 0.8))
}

export default function DaftarForm({ token, awal, namaKawasan }: { token?: string; awal?: Partial<ProfilData>; namaKawasan?: string }) {
  const [jenis, setJenis] = useState<Jenis | null>((awal?.jenis as Jenis) ?? null)
  const [t, setT] = useState<Teks>({
    nama: awal?.nama ?? namaKawasan ?? '', desa: awal?.desa ?? '', kecamatan: awal?.kecamatan ?? '', kabupaten: awal?.kabupaten ?? '',
    tahun_berdiri: awal?.tahun_berdiri ?? '', pola_tanam: awal?.pola_tanam ?? '', sumber_air: awal?.sumber_air ?? '', pura: awal?.pura ?? '',
    odalan: awal?.odalan ?? '', batas_utara: awal?.batas_utara ?? '', batas_selatan: awal?.batas_selatan ?? '', batas_timur: awal?.batas_timur ?? '',
    batas_barat: awal?.batas_barat ?? '', cerita: awal?.cerita ?? '', keunikan: awal?.keunikan ?? '', gapoktan_anggota: awal?.gapoktan_anggota ?? '',
  })
  const [anggota, setAnggota] = useState(awal?.jumlah_anggota ? String(awal.jumlah_anggota) : '')
  const [luas, setLuas] = useState(awal?.luas_resmi_ha ? String(awal.luas_resmi_ha) : '')
  const [jenisLahan, setJenisLahan] = useState<JenisLahan | null>(awal?.jenis_lahan ?? null)
  const [prajuru, setPrajuru] = useState<Prajuru[]>(awal?.prajuru?.length ? awal.prajuru : [{ jabatan: '', nama: '', hp: '' }])
  const [munduk, setMunduk] = useState<Munduk[]>(awal?.munduk ?? [])
  const [lokasi, setLokasi] = useState<{ lat: number; lng: number } | null>(null)
  const [foto, setFoto] = useState<Foto[]>([])
  const [pengisi, setPengisi] = useState({ nama: '', hp: '', peran: '' })
  const [web, setWeb] = useState('') // honeypot
  const [upl, setUpl] = useState(0)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [beres, setBeres] = useState(false)

  const set = (k: keyof Teks) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setT({ ...t, [k]: e.target.value })
  const subak = jenis === 'subak'
  const lahanBersama = jenis === 'subak' || jenis === 'kelompok_tani' || jenis === 'gapoktan'

  async function tambahFoto(files: FileList | null) {
    if (!files) return
    setErr('')
    for (const f of Array.from(files).slice(0, 12 - foto.length)) {
      setUpl((n) => n + 1)
      try {
        const fd = new FormData(); fd.append('foto', await kompres(f), 'foto.jpg')
        const r = await fetch('/api/daftar/foto', { method: 'POST', body: fd })
        const j = await r.json()
        if (!r.ok) { setErr(j.error ?? 'Gagal upload foto'); continue }
        setFoto((x) => [...x, { path: j.path, url: URL.createObjectURL(f), caption: '', sampul: x.length === 0 }])
      } catch { setErr('Gagal upload foto — cek sinyal lalu coba lagi') } finally { setUpl((n) => n - 1) }
    }
  }

  function ambilLokasi() {
    if (!navigator.geolocation) { setErr('HP tidak mendukung lokasi'); return }
    navigator.geolocation.getCurrentPosition((p) => setLokasi({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) }), () => setErr('Lokasi tidak didapat — izinkan akses lokasi di browser'), { enableHighAccuracy: true, timeout: 15000 })
  }

  async function kirim() {
    setErr('')
    if (!jenis) { setErr('Pilih jenis dulu'); return }
    if (!t.nama.trim()) { setErr('Nama wajib diisi'); return }
    if (!pengisi.nama.trim()) { setErr('Isi nama Anda (pengisi formulir) di bagian paling bawah'); return }
    if (upl > 0) { setErr('Tunggu foto selesai diunggah'); return }
    setBusy(true)
    try {
      const data = { ...t, jenis, jumlah_anggota: anggota, luas_resmi_ha: luas, jenis_lahan: jenisLahan, prajuru, munduk: subak ? munduk : [], lokasi, pengisi }
      const r = await fetch('/api/daftar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data, foto: foto.map(({ path, caption, sampul }) => ({ path, caption, sampul })), token, website: web }) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) { setErr(j.error ?? `Gagal (${r.status})`); return }
      setBeres(true); window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally { setBusy(false) }
  }

  if (beres) return (
    <div className="df"><style>{CSS}</style>
      <div className="hero"><div className="logo">save<br />subak</div><h1>TERIMA KASIH 🙏</h1>
        <p>Data <b>{t.nama}</b> sudah kami terima dan akan dicek tim Save Subak sebelum ditampilkan. Kami akan menghubungi {pengisi.hp ? `nomor ${pengisi.hp}` : 'Anda'} kalau ada yang perlu dilengkapi.</p></div>
    </div>
  )

  return (
    <div className="df"><style>{CSS}</style>
      <div className="hero">
        <div className="logo">save<br />subak</div>
        <h1>{token ? 'LENGKAPI PROFIL' : 'DAFTAR'}<br />{token ? (namaKawasan ?? '').toUpperCase() : 'SUBAK & KELOMPOK TANI'}</h1>
        <p>{token ? 'Perbarui data pengurus, munduk, cerita, dan foto. Perubahan dicek tim Save Subak dulu sebelum tampil.' : 'Ikut program Save Subak: lahan didata & dipantau satelit, hasil panen dibantu dipasarkan. Isi sebisanya — yang belum tahu boleh dikosongkan.'}</p>
      </div>

      <section><h2>1 · Jenis</h2>
        <div className="pilih">{(Object.keys(JENIS_LABEL) as Jenis[]).map((j) => <button key={j} className={jenis === j ? 'on' : ''} onClick={() => setJenis(j)}>{JENIS_LABEL[j]}</button>)}</div>
      </section>

      {jenis && <>
        <section><h2>2 · Identitas</h2>
          <label>Nama {JENIS_LABEL[jenis].toLowerCase()} *<input value={t.nama} onChange={set('nama')} placeholder={subak ? 'mis. Subak Timbul' : jenis === 'individu' ? 'nama lahan / nama petani' : 'mis. KT Sri Galih'} /></label>
          <div className="g3">
            <label>Desa<input value={t.desa} onChange={set('desa')} /></label>
            <label>Kecamatan<input value={t.kecamatan} onChange={set('kecamatan')} /></label>
            <label>Kabupaten<input value={t.kabupaten} onChange={set('kabupaten')} /></label>
          </div>
          <div className="g3">
            {jenis !== 'individu' && <label>Tahun berdiri<input value={t.tahun_berdiri} onChange={set('tahun_berdiri')} placeholder="mis. 1920 / ± abad 19" /></label>}
            {jenis !== 'individu' && <label>Jumlah anggota<input inputMode="numeric" value={anggota} onChange={(e) => setAnggota(e.target.value)} placeholder="orang" /></label>}
            <label>Perkiraan luas (ha)<input inputMode="decimal" value={luas} onChange={(e) => setLuas(e.target.value)} placeholder="mis. 25" /></label>
          </div>
          {jenis === 'gapoktan' && <label>Kelompok tani anggota<textarea value={t.gapoktan_anggota} onChange={set('gapoktan_anggota')} placeholder="satu nama per baris" rows={3} /></label>}
          {jenis === 'individu' && <div className="row"><button className="ghost" onClick={ambilLokasi}>📍 Pakai lokasi saya sekarang (berdiri di sawah)</button>{lokasi && <span className="mut">{lokasi.lat}, {lokasi.lng} ✓</span>}</div>}
          <div className="lbl">Jenis lahan</div>
          <div className="pilih kecil">{(Object.keys(JENIS_LAHAN) as JenisLahan[]).map((j) => <button key={j} className={jenisLahan === j ? 'on' : ''} onClick={() => setJenisLahan(jenisLahan === j ? null : j)}>{JENIS_LAHAN[j]}</button>)}</div>
        </section>

        <section><h2>3 · {jenis === 'individu' ? 'Kontak' : 'Pengurus'}</h2>
          {subak && <p className="mut">Pekaseh, panglima (pembantu pekaseh), penyarikan, petengen, dan lainnya. No. HP tidak ditampilkan untuk umum.</p>}
          {prajuru.map((p, i) => (
            <div key={i} className="baris">
              <select value={JABATAN[jenis].includes(p.jabatan) || !p.jabatan ? p.jabatan : '__lain'} onChange={(e) => { const v = e.target.value; const x = [...prajuru]; x[i] = { ...p, jabatan: v === '__lain' ? 'Lainnya' : v }; setPrajuru(x) }}>
                <option value="">– jabatan –</option>{JABATAN[jenis].map((j) => <option key={j} value={j}>{j}</option>)}<option value="__lain">Lainnya…</option>
              </select>
              {p.jabatan && !JABATAN[jenis].includes(p.jabatan) && <input value={p.jabatan === 'Lainnya' ? '' : p.jabatan} onChange={(e) => { const x = [...prajuru]; x[i] = { ...p, jabatan: e.target.value || 'Lainnya' }; setPrajuru(x) }} placeholder="tulis jabatan" />}
              <input value={p.nama} onChange={(e) => { const x = [...prajuru]; x[i] = { ...p, nama: e.target.value }; setPrajuru(x) }} placeholder="nama" />
              <input value={p.hp ?? ''} inputMode="tel" onChange={(e) => { const x = [...prajuru]; x[i] = { ...p, hp: e.target.value }; setPrajuru(x) }} placeholder="no. HP" />
              <button className="x" onClick={() => setPrajuru(prajuru.filter((_, k) => k !== i))} aria-label="hapus">✕</button>
            </div>
          ))}
          <button className="ghost" onClick={() => setPrajuru([...prajuru, { jabatan: '', nama: '', hp: '' }])}>＋ Tambah orang</button>
        </section>

        {subak && <section><h2>4 · Munduk / tempek</h2>
          <p className="mut">Bagian wilayah subak. Kosongkan kalau tidak ada.</p>
          {munduk.map((m, i) => (
            <div key={i} className="baris">
              <input style={{ maxWidth: 70 }} value={m.kode ?? ''} onChange={(e) => { const x = [...munduk]; x[i] = { ...m, kode: e.target.value.toUpperCase() }; setMunduk(x) }} placeholder="kode" maxLength={4} />
              <input value={m.nama} onChange={(e) => { const x = [...munduk]; x[i] = { ...m, nama: e.target.value }; setMunduk(x) }} placeholder="nama munduk" />
              <input value={m.kelian ?? ''} onChange={(e) => { const x = [...munduk]; x[i] = { ...m, kelian: e.target.value }; setMunduk(x) }} placeholder="kelian / ketua" />
              <input style={{ maxWidth: 90 }} inputMode="decimal" value={m.luas_ha ?? ''} onChange={(e) => { const x = [...munduk]; x[i] = { ...m, luas_ha: e.target.value as unknown as number }; setMunduk(x) }} placeholder="ha" />
              <button className="x" onClick={() => setMunduk(munduk.filter((_, k) => k !== i))} aria-label="hapus">✕</button>
            </div>
          ))}
          <button className="ghost" onClick={() => setMunduk([...munduk, { kode: '', nama: '', kelian: '', luas_ha: null }])}>＋ Tambah munduk</button>
        </section>}

        {lahanBersama && <section><h2>{subak ? '5' : '4'} · Air, pura & batas</h2>
          <div className="g2">
            <label>Sumber air<input value={t.sumber_air} onChange={set('sumber_air')} placeholder="mata air / empelan / sungai" /></label>
            <label>Pola tanam setahun<input value={t.pola_tanam} onChange={set('pola_tanam')} placeholder="mis. padi – padi – palawija" /></label>
            {subak && <label>Pura subak<input value={t.pura} onChange={set('pura')} placeholder="mis. Pura Ulun Suwi / Bedugul" /></label>}
            {subak && <label>Odalan<input value={t.odalan} onChange={set('odalan')} placeholder="mis. Tumpek Wariga / Purnama Kedasa" /></label>}
          </div>
          <div className="lbl">Batas wilayah</div>
          <div className="g2">
            <label>⬆ Utara<input value={t.batas_utara} onChange={set('batas_utara')} /></label>
            <label>⬇ Selatan<input value={t.batas_selatan} onChange={set('batas_selatan')} /></label>
            <label>➡ Timur<input value={t.batas_timur} onChange={set('batas_timur')} /></label>
            <label>⬅ Barat<input value={t.batas_barat} onChange={set('batas_barat')} /></label>
          </div>
        </section>}

        <section><h2>Cerita & keunikan</h2>
          <label>Cerita singkat<textarea rows={5} value={t.cerita} onChange={set('cerita')} placeholder={subak ? 'Sejarah berdirinya, asal nama, kisah para leluhur, perjuangan menjaga sawah…' : 'Cerita singkat kelompok / lahan ini'} /></label>
          <label>Keunikan<textarea rows={3} value={t.keunikan} onChange={set('keunikan')} placeholder="Varietas lokal, tradisi, cara bertani yang khas…" /></label>
        </section>

        <section><h2>Foto</h2>
          <p className="mut">Sawah, pura subak, empelan, kegiatan panen. Foto pertama jadi foto sampul (bisa diganti).</p>
          <div className="foto">
            {foto.map((f, i) => (
              <div key={f.path} className={f.sampul ? 'sampul' : ''}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.url} alt="" />
                <input value={f.caption} onChange={(e) => { const x = [...foto]; x[i] = { ...f, caption: e.target.value }; setFoto(x) }} placeholder="keterangan" />
                <div className="row">
                  <button className="mini" onClick={() => setFoto(foto.map((x, k) => ({ ...x, sampul: k === i })))}>{f.sampul ? '★ Sampul' : '☆ Jadikan sampul'}</button>
                  <button className="mini" onClick={() => setFoto(foto.filter((_, k) => k !== i))}>Hapus</button>
                </div>
              </div>
            ))}
            {foto.length < 12 && <label className="tambah">{upl > 0 ? `Mengunggah ${upl}…` : '＋ Tambah foto'}<input type="file" accept="image/*" multiple onChange={(e) => { tambahFoto(e.target.files); e.target.value = '' }} hidden /></label>}
          </div>
        </section>

        <section><h2>Pengisi formulir</h2>
          <div className="g3">
            <label>Nama Anda *<input value={pengisi.nama} onChange={(e) => setPengisi({ ...pengisi, nama: e.target.value })} /></label>
            <label>No. HP / WA<input inputMode="tel" value={pengisi.hp} onChange={(e) => setPengisi({ ...pengisi, hp: e.target.value })} /></label>
            <label>Sebagai<input value={pengisi.peran} onChange={(e) => setPengisi({ ...pengisi, peran: e.target.value })} placeholder="mis. Pekaseh / tim lapangan" /></label>
          </div>
          <input className="hp-trap" tabIndex={-1} autoComplete="off" value={web} onChange={(e) => setWeb(e.target.value)} aria-hidden="true" />
        </section>

        {err && <div className="err">{err}</div>}
        <button className="kirim" disabled={busy || upl > 0} onClick={kirim}>{busy ? 'Mengirim…' : 'Kirim data'}</button>
        <p className="mut" style={{ textAlign: 'center', marginTop: 10 }}>Data dicek tim Save Subak sebelum ditampilkan. No. HP tidak ditampilkan untuk umum.</p>
      </>}
    </div>
  )
}

const CSS = `
html,body{background:#0a0a0a}
.df{--bg:#0a0a0a;--card:#141413;--line:#2a2a28;--txt:#f4f4f0;--mut:#9a9a96;--acc:#5db26f;min-height:100vh;background:var(--bg);color:var(--txt);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:15px;line-height:1.5;padding:0 16px 60px;max-width:760px;margin:0 auto}
.df .hero{padding:28px 0 8px}.df .logo{font-weight:800;line-height:.95;font-size:20px;letter-spacing:-.02em;margin-bottom:18px}
.df h1{font-family:Anton,Impact,"Arial Narrow",sans-serif;font-weight:400;font-size:38px;line-height:1.05;margin:0 0 12px;letter-spacing:.01em}
.df .hero p{color:#c4c4be;margin:0}
.df section{background:var(--card);border:1px solid var(--line);border-radius:6px 18px 6px 18px;padding:16px;margin-top:14px}
.df h2{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin:0 0 12px}
.df label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--mut);margin-bottom:10px}
.df input,.df select,.df textarea{width:100%;padding:11px 12px;border-radius:10px;border:1px solid var(--line);background:#0f0f0e;color:var(--txt);font:inherit;font-size:15px}
.df select option{color:#111}
.df .g2,.df .g3{display:grid;gap:0 10px;grid-template-columns:1fr 1fr}.df .g3{grid-template-columns:1fr 1fr 1fr}
@media(max-width:560px){.df .g3,.df .g2{grid-template-columns:1fr}}
.df .pilih{display:flex;flex-wrap:wrap;gap:8px}
.df .pilih button,.df .ghost,.df .mini{border:1px solid var(--line);background:#0f0f0e;color:var(--txt);border-radius:999px;padding:10px 16px;font:inherit;font-size:14px;cursor:pointer}
.df .pilih.kecil button{padding:7px 12px;font-size:13px}
.df .pilih button.on{background:var(--acc);border-color:var(--acc);color:#08150b;font-weight:700}
.df .lbl{font-size:12px;color:var(--mut);margin:4px 0 6px}
.df .mut{color:var(--mut);font-size:13px}
.df .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.df .baris{display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap}.df .baris>*{flex:1;min-width:120px}
.df .baris .x{flex:none;min-width:0;width:40px;border:1px solid var(--line);background:none;color:var(--mut);border-radius:10px;cursor:pointer}
.df .foto{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.df .foto>div{border:1px solid var(--line);border-radius:12px;overflow:hidden;padding-bottom:6px}.df .foto>div.sampul{border-color:var(--acc)}
.df .foto img{width:100%;height:110px;object-fit:cover;display:block}
.df .foto input{border:0;border-radius:0;border-bottom:1px solid var(--line);font-size:13px;padding:8px}
.df .foto .row{padding:6px 6px 0}.df .mini{padding:4px 10px;font-size:12px}
.df .tambah{border:1px dashed #3d5444;border-radius:12px;min-height:150px;display:grid;place-items:center;color:var(--mut);cursor:pointer;margin:0;font-size:14px}
.df .kirim{width:100%;margin-top:18px;background:var(--acc);color:#08150b;border:0;border-radius:12px;padding:15px;font:inherit;font-weight:800;font-size:17px;cursor:pointer}
.df .kirim:disabled{opacity:.6}
.df .err{margin-top:14px;padding:10px 12px;border-radius:10px;border:1px solid #e05545;color:#ff8a80;font-size:14px}
.df .hp-trap{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
`

'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { WIZ_CSS } from '@/components/ui/wizard-css'
import { JENIS_LABEL, JENIS_LAHAN, KABUPATEN, type Jenis, type JenisLahan } from '@/lib/profil'

type K = { id: string; name: string; kode: string | null; jenis: string | null }
type M = { id: string; kawasan_id: string; kode: string | null; nama: string }

const VARIETAS = ['Mentik Susu', 'Mentik Wangi', 'Inpari 32', 'Inpari 24', 'Cempo Merah', 'Mansur']
const DRAFT = 'ss-lahan-draft'

// Saran kode 3 huruf (sama dengan lib/kode.ts — versi klien)
function saranKode(nama: string) {
  const kata = nama.toUpperCase().replace(/[^A-Z ]/g, ' ').split(/\s+/).filter((w) => w && !['SUBAK', 'KT', 'KELOMPOK', 'TANI', 'GAPOKTAN', 'POKTAN'].includes(w))
  if (!kata.length) return ''
  if (kata.length >= 3) return kata.slice(0, 3).map((w) => w[0]).join('')
  const cons = (w: string) => w[0] + w.slice(1).replace(/[AIUEO]/g, '')
  if (kata.length === 2) return (cons(kata[0]).slice(0, 2) + kata[1][0]).padEnd(3, 'X')
  return cons(kata[0]).slice(0, 3).padEnd(3, 'X')
}

const kosong = { kawasan_id: '', munduk_id: '', nama_pemilik: '', nama_penggarap: '', samaPemilik: true, hp: '', luas_are: '', jenis_lahan: '' as JenisLahan | '', varietas: '', patokan: '', catatan: '', lat: '', lng: '' }

export default function LahanForm({ kawasanAwal }: { kawasanAwal?: string }) {
  const [opsi, setOpsi] = useState<{ kawasan: K[]; munduk: M[] } | null>(null)
  const [f, setF] = useState({ ...kosong, kawasan_id: kawasanAwal ?? '' })
  const [step, setStep] = useState(0)
  const [pencatat, setPencatat] = useState('')
  const [cari, setCari] = useState('')
  const [baruK, setBaruK] = useState<{ name: string; jenis: Jenis; kode: string; desa: string; kecamatan: string; kabupaten: string } | null>(null)
  const [baruM, setBaruM] = useState<{ nama: string; kode: string } | null>(null)
  const [akurasi, setAkurasi] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [hasil, setHasil] = useState<{ kode: string } | null>(null)
  const [adaDraft, setAdaDraft] = useState(false)

  const muat = () => fetch('/api/lahan/opsi', { cache: 'no-store' }).then((r) => r.json()).then(setOpsi).catch(() => setErr('Gagal memuat daftar subak — cek sinyal'))
  useEffect(() => { muat() }, [])
  useEffect(() => {
    try {
      setPencatat(localStorage.getItem('ss-pencatat') ?? '')
      const d = localStorage.getItem(DRAFT); if (d && !kawasanAwal) setAdaDraft(true)
    } catch {}
  }, [kawasanAwal])
  // simpan otomatis supaya isian tidak hilang kalau halaman tertutup
  useEffect(() => { if (f.nama_pemilik || f.luas_are || f.lat) { try { localStorage.setItem(DRAFT, JSON.stringify({ f, step })) } catch {} } }, [f, step])

  const k = opsi?.kawasan.find((x) => x.id === f.kawasan_id) ?? null
  const mundukList = useMemo(() => (opsi?.munduk ?? []).filter((m) => m.kawasan_id === f.kawasan_id), [opsi, f.kawasan_id])
  const m = mundukList.find((x) => x.id === f.munduk_id) ?? null
  const awalan = k?.kode ? (m?.kode ? `${k.kode}-${m.kode}` : k.kode) : null
  const set = (key: keyof typeof kosong) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [key]: e.target.value })

  const STEPS = ['Subak & munduk', 'Petani', 'Lahan', 'Lokasi', 'Periksa & simpan']
  function lanjut() {
    setErr('')
    if (step === 0 && !f.kawasan_id) return setErr('Pilih subak / kelompok dulu')
    if (step === 0 && k && !k.kode) return setErr('Subak ini belum punya kode 3 huruf. Hubungi Admin atau buat ulang lewat "Subak belum ada".')
    if (step === 1 && !f.nama_pemilik.trim()) return setErr('Nama pemilik wajib diisi')
    setStep(step + 1); window.scrollTo({ top: 0 })
  }

  async function simpanSubak() {
    if (!baruK) return
    if (!baruK.kabupaten) { setErr('Kabupaten wajib dipilih'); return }
    setBusy(true); setErr('')
    try {
      const r = await fetch('/api/kawasan/cepat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(baruK) })
      const j = await r.json()
      if (!r.ok) return setErr(j.error ?? 'Gagal')
      await muat(); setF({ ...f, kawasan_id: j.id, munduk_id: '' }); setBaruK(null)
    } finally { setBusy(false) }
  }
  async function simpanMunduk() {
    if (!baruM || !f.kawasan_id) return
    setBusy(true); setErr('')
    try {
      const r = await fetch(`/api/kawasan/${f.kawasan_id}/munduk`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(baruM) })
      const j = await r.json()
      if (!r.ok) return setErr(j.error ?? 'Gagal')
      await muat(); setF({ ...f, munduk_id: j.id }); setBaruM(null)
    } finally { setBusy(false) }
  }
  function lokasiSaya() {
    setErr('')
    if (!navigator.geolocation) return setErr('HP tidak mendukung lokasi')
    navigator.geolocation.getCurrentPosition(
      (p) => { setF((x) => ({ ...x, lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) })); setAkurasi(Math.round(p.coords.accuracy)) },
      () => setErr('Lokasi tidak didapat — izinkan akses lokasi di browser, lalu coba lagi'),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 })
  }
  function tempelKoordinat(v: string) {
    const mm = v.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{2,3}\.\d+)/)
    if (mm) setF({ ...f, lat: mm[1], lng: mm[2] })
  }
  async function simpan() {
    setBusy(true); setErr('')
    try { localStorage.setItem('ss-pencatat', pencatat) } catch {}
    try {
      const r = await fetch('/api/lahan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        kawasan_id: f.kawasan_id, munduk_id: f.munduk_id || null, nama_pemilik: f.nama_pemilik, nama_penggarap: f.samaPemilik ? f.nama_pemilik : f.nama_penggarap,
        hp: f.hp, luas_are: f.luas_are, jenis_lahan: f.jenis_lahan || null, varietas: f.varietas, patokan: f.patokan, catatan: f.catatan, lat: f.lat, lng: f.lng, dibuat_oleh: pencatat,
      }) })
      const j = await r.json()
      if (!r.ok) return setErr(j.error ?? `Gagal (${r.status})`)
      setHasil({ kode: j.kode }); try { localStorage.removeItem(DRAFT) } catch {}
      window.scrollTo({ top: 0 })
    } finally { setBusy(false) }
  }
  function lagi() { setF({ ...kosong, kawasan_id: f.kawasan_id, munduk_id: f.munduk_id, jenis_lahan: f.jenis_lahan, varietas: f.varietas }); setHasil(null); setStep(1) }

  if (hasil) return (
    <div className="wz"><style>{WIZ_CSS}</style>
      <div className="hero"><div className="logo">save<br />subak</div><h1>TERSIMPAN ✓</h1></div>
      <section className="ok"><h3>{hasil.kode}</h3><p className="mut" style={{ margin: 0 }}>{f.nama_pemilik} · {k?.name}{m ? ` · ${m.nama}` : ''}{f.luas_are ? ` · ${f.luas_are} are` : ''}</p>
        <p style={{ margin: '10px 0 0', fontSize: 15 }}>Lahan masuk ke daftar <b>Belum digambar</b> di dashboard {k?.name}. Batasnya bisa digambar sekarang atau nanti.</p></section>
      <div className="nav"><div className="in">
        <button onClick={lagi}>＋ Lahan lagi</button>
        <Link href={`/kawasan/${f.kawasan_id}`} style={{ flex: 1 }}><button className="go" style={{ width: '100%' }}>✏️ Gambar batas</button></Link>
      </div></div>
    </div>
  )

  const kFilter = (opsi?.kawasan ?? []).filter((x) => !cari || x.name.toLowerCase().includes(cari.toLowerCase()))

  return (
    <div className="wz"><style>{WIZ_CSS}</style>
      <div className="hero"><div className="logo">save<br />subak</div><h1>DATA LAHAN PETANI</h1>
        <p>Catat lahan di lapangan. Kode petak dibuat otomatis, batasnya digambar belakangan.</p>
        {adaDraft && <div className="draft">Ada isian yang belum selesai. <button onClick={() => { try { const d = JSON.parse(localStorage.getItem(DRAFT) ?? ''); setF(d.f); setStep(d.step ?? 0) } catch {} setAdaDraft(false) }}>Lanjutkan</button> · <button onClick={() => { try { localStorage.removeItem(DRAFT) } catch {} setAdaDraft(false) }}>Mulai baru</button></div>}
      </div>
      <div className="prog"><div className="bar"><i style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
        <div className="lb"><span>Langkah {step + 1} dari {STEPS.length}</span><b style={{ color: '#f4f4f0' }}>{STEPS[step]}</b></div></div>

      {step === 0 && <section>
        <h2>Subak / kelompok</h2>
        {!opsi ? <p className="mut">Memuat…</p> : !baruK ? <>
          {opsi.kawasan.length > 6 && <input placeholder="🔍 Cari subak" value={cari} onChange={(e) => setCari(e.target.value)} style={{ marginBottom: 10 }} />}
          <div className="list">
            {kFilter.map((x) => <button key={x.id} className={`opt ${f.kawasan_id === x.id ? 'on' : ''}`} onClick={() => setF({ ...f, kawasan_id: x.id, munduk_id: '' })}>
              <b>{x.name}</b><small>{x.kode ? `Kode ${x.kode}` : 'belum ada kode'}{x.jenis ? ` · ${JENIS_LABEL[x.jenis as Jenis] ?? x.jenis}` : ''}</small></button>)}
          </div>
          <button className="ghost" style={{ marginTop: 10 }} onClick={() => setBaruK({ name: '', jenis: 'subak', kode: '', desa: '', kecamatan: '', kabupaten: '' })}>＋ Subak / kelompok belum ada</button>
        </> : <div className="card">
          <div className="top"><b style={{ color: '#f4f4f0' }}>Subak / kelompok baru</b><button className="x" onClick={() => setBaruK(null)}>✕</button></div>
          <div className="chips">{(['subak', 'kelompok_tani', 'gapoktan', 'individu'] as Jenis[]).map((j) => <button key={j} className={baruK.jenis === j ? 'on' : ''} onClick={() => setBaruK({ ...baruK, jenis: j })}>{JENIS_LABEL[j]}</button>)}</div>
          <label>Nama *<input value={baruK.name} onChange={(e) => setBaruK({ ...baruK, name: e.target.value, kode: baruK.kode && baruK.kode !== saranKode(baruK.name) ? baruK.kode : saranKode(e.target.value) })} placeholder="mis. Subak Grane" /></label>
          <label>Kode 3 huruf *<input value={baruK.kode} maxLength={4} onChange={(e) => setBaruK({ ...baruK, kode: e.target.value.toUpperCase().replace(/[^A-Z]/g, '') })} placeholder="mis. SGR" /></label>
          <div className="g3">
            <label>Desa<input value={baruK.desa} onChange={(e) => setBaruK({ ...baruK, desa: e.target.value })} /></label>
            <label>Kecamatan<input value={baruK.kecamatan} onChange={(e) => setBaruK({ ...baruK, kecamatan: e.target.value })} /></label>
            <label>Kabupaten *<select value={baruK.kabupaten} onChange={(e) => setBaruK({ ...baruK, kabupaten: e.target.value })}><option value="">— pilih —</option>{KABUPATEN.map((k) => <option key={k}>{k}</option>)}</select></label>
          </div>
          <button className="big" disabled={busy} onClick={simpanSubak}>{busy ? 'Menyimpan…' : 'Simpan subak'}</button>
        </div>}

        {f.kawasan_id && !baruK && <>
          <h2 style={{ marginTop: 18 }}>Munduk / tempek</h2>
          {!baruM ? <>
            <div className="chips">
              <button className={!f.munduk_id ? 'on' : ''} onClick={() => setF({ ...f, munduk_id: '' })}>Tanpa munduk</button>
              {mundukList.map((x) => <button key={x.id} className={f.munduk_id === x.id ? 'on' : ''} onClick={() => setF({ ...f, munduk_id: x.id })}>{x.kode ? `${x.kode} · ` : ''}{x.nama}</button>)}
            </div>
            <button className="ghost" onClick={() => setBaruM({ nama: '', kode: '' })}>＋ Munduk baru</button>
          </> : <div className="card">
            <div className="top"><b style={{ color: '#f4f4f0' }}>Munduk baru di {k?.name}</b><button className="x" onClick={() => setBaruM(null)}>✕</button></div>
            <label>Nama munduk *<input value={baruM.nama} onChange={(e) => setBaruM({ ...baruM, nama: e.target.value })} placeholder="mis. Munduk Mumbul" /></label>
            <label>Kode 2 huruf *<input value={baruM.kode} maxLength={3} onChange={(e) => setBaruM({ ...baruM, kode: e.target.value.toUpperCase().replace(/[^A-Z]/g, '') })} placeholder="mis. MM" /></label>
            <button className="big" disabled={busy} onClick={simpanMunduk}>{busy ? 'Menyimpan…' : 'Simpan munduk'}</button>
          </div>}
          {awalan && <p className="mut" style={{ marginTop: 12 }}>Kode petak: <b style={{ color: '#f4f4f0' }}>{awalan}-0xx</b> (nomor otomatis)</p>}
        </>}
      </section>}

      {step === 1 && <section>
        <h2>Petani</h2>
        <label>Nama pemilik *<input value={f.nama_pemilik} onChange={set('nama_pemilik')} autoComplete="off" /></label>
        <div className="chips"><button className={f.samaPemilik ? 'on' : ''} onClick={() => setF({ ...f, samaPemilik: true })}>Penggarap = pemilik</button><button className={!f.samaPemilik ? 'on' : ''} onClick={() => setF({ ...f, samaPemilik: false })}>Penggarap orang lain</button></div>
        {!f.samaPemilik && <label>Nama penggarap<input value={f.nama_penggarap} onChange={set('nama_penggarap')} autoComplete="off" /></label>}
        <label>No. HP / WA (boleh kosong)<input inputMode="tel" value={f.hp} onChange={set('hp')} /></label>
      </section>}

      {step === 2 && <section>
        <h2>Lahan</h2>
        <label>Perkiraan luas (are)<input inputMode="decimal" value={f.luas_are} onChange={set('luas_are')} placeholder="mis. 25 (1 ha = 100 are)" /></label>
        <div className="mut" style={{ marginBottom: 6 }}>Jenis lahan</div>
        <div className="chips">{(Object.keys(JENIS_LAHAN) as JenisLahan[]).map((j) => <button key={j} className={f.jenis_lahan === j ? 'on' : ''} onClick={() => setF({ ...f, jenis_lahan: f.jenis_lahan === j ? '' : j })}>{JENIS_LAHAN[j]}</button>)}</div>
        <div className="mut" style={{ marginBottom: 6 }}>Varietas biasa ditanam</div>
        <div className="chips">{VARIETAS.map((v) => <button key={v} className={f.varietas === v ? 'on' : ''} onClick={() => setF({ ...f, varietas: f.varietas === v ? '' : v })}>{v}</button>)}</div>
        <label>Atau tulis varietas lain<input value={VARIETAS.includes(f.varietas) ? '' : f.varietas} onChange={set('varietas')} /></label>
        <label>Patokan lokasi<input value={f.patokan} onChange={set('patokan')} placeholder="mis. timur pura, dekat telabah" /></label>
        <label>Catatan<textarea value={f.catatan} onChange={set('catatan')} rows={3} /></label>
      </section>}

      {step === 3 && <section>
        <h2>Titik lokasi</h2>
        <p className="mut" style={{ marginTop: 0 }}>Berdiri di sawah, lalu tekan tombol. Titik ini dipakai untuk membuka peta saat menggambar batas.</p>
        <button className="big" onClick={lokasiSaya}>📍 Pakai lokasi saya sekarang</button>
        {f.lat && <p style={{ marginTop: 12 }}>✓ {f.lat}, {f.lng}{akurasi != null && <span className="mut"> · akurasi ±{akurasi} m{akurasi > 30 ? ' (kurang tepat, coba lagi di tempat terbuka)' : ''}</span>}
          {' '}<a href={`https://maps.google.com/?q=${f.lat},${f.lng}`} target="_blank" style={{ color: '#5db26f' }}>cek di Maps</a></p>}
        <label style={{ marginTop: 14 }}>Atau tempel koordinat dari Google Maps<input placeholder="-8.48734, 115.21113" onChange={(e) => tempelKoordinat(e.target.value)} /></label>
        <p className="mut">Boleh dilewati kalau sedang tidak di lokasi.</p>
      </section>}

      {step === 4 && <section>
        <h2>Periksa sebelum simpan</h2>
        <div className="sum">
          <span>Subak</span><b>{k?.name}{m ? ` · ${m.nama}` : ''}</b>
          <span>Kode petak</span><b>{awalan}-0xx (otomatis)</b>
          <span>Pemilik</span><b>{f.nama_pemilik}</b>
          <span>Penggarap</span><b>{f.samaPemilik ? 'sama dengan pemilik' : f.nama_penggarap || '–'}</b>
          <span>No. HP</span><b>{f.hp || '–'}</b>
          <span>Luas</span><b>{f.luas_are ? `${f.luas_are} are` : '–'}</b>
          <span>Jenis lahan</span><b>{f.jenis_lahan ? JENIS_LAHAN[f.jenis_lahan] : '–'}</b>
          <span>Varietas</span><b>{f.varietas || '–'}</b>
          <span>Patokan</span><b>{f.patokan || '–'}</b>
          <span>Titik lokasi</span><b>{f.lat ? `${f.lat}, ${f.lng}` : 'belum ada'}</b>
        </div>
        <label style={{ marginTop: 14 }}>Nama pencatat<input value={pencatat} onChange={(e) => setPencatat(e.target.value)} placeholder="mis. Gede" /></label>
      </section>}

      {err && <div className="err">{err}</div>}
      <div className="nav"><div className="in">
        {step > 0 && <button onClick={() => { setErr(''); setStep(step - 1); window.scrollTo({ top: 0 }) }}>‹ Kembali</button>}
        {step < STEPS.length - 1 ? <button className="go" onClick={lanjut} disabled={!!baruK || !!baruM}>Lanjut ›</button>
          : <button className="go" onClick={simpan} disabled={busy}>{busy ? 'Menyimpan…' : '💾 Simpan lahan'}</button>}
      </div></div>
    </div>
  )
}

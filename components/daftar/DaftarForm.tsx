'use client'

import { useEffect, useState } from 'react'
import { WIZ_CSS } from '@/components/ui/wizard-css'
import { JABATAN, JENIS_LABEL, JENIS_LAHAN, KABUPATEN, emailValid, fotoUrl, hpValid, type Jenis, type JenisLahan, type Munduk, type Prajuru, type ProfilData } from '@/lib/profil'

type Foto = { path: string; caption: string; sampul: boolean }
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
  const DRAFT = `ss-daftar-${token ?? 'baru'}`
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
  const [pengisi, setPengisi] = useState({ nama: '', hp: '', email: '', peran: '' })
  const [web, setWeb] = useState('') // honeypot
  const [upl, setUpl] = useState(0)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [beres, setBeres] = useState(false)
  const [hp, setHp] = useState(false)
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<null | Record<string, unknown>>(null)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)'); const f = () => setHp(mq.matches); f()
    mq.addEventListener('change', f); return () => mq.removeEventListener('change', f)
  }, [])
  useEffect(() => { try { const d = localStorage.getItem(DRAFT); if (d) setDraft(JSON.parse(d)) } catch {} }, [DRAFT])
  // simpan otomatis supaya isian tidak hilang kalau halaman tertutup / sinyal putus
  useEffect(() => {
    if (!jenis) return
    try { localStorage.setItem(DRAFT, JSON.stringify({ jenis, t, anggota, luas, jenisLahan, prajuru, munduk, lokasi, foto, pengisi, step })) } catch {}
  }, [DRAFT, jenis, t, anggota, luas, jenisLahan, prajuru, munduk, lokasi, foto, pengisi, step])
  function pulihkan() {
    const d = draft as Record<string, never>; if (!d) return
    setJenis(d.jenis); setT(d.t); setAnggota(d.anggota); setLuas(d.luas); setJenisLahan(d.jenisLahan); setPrajuru(d.prajuru); setMunduk(d.munduk)
    setLokasi(d.lokasi); setFoto(d.foto ?? []); setPengisi({ nama: '', hp: '', email: '', peran: '', ...((d.pengisi ?? {}) as object) }); setStep(d.step ?? 0); setDraft(null)
  }

  const set = (k: keyof Teks) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setT({ ...t, [k]: e.target.value })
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
        setFoto((x) => [...x, { path: j.path, caption: '', sampul: x.length === 0 }])
      } catch { setErr('Gagal upload foto — cek sinyal lalu coba lagi') } finally { setUpl((n) => n - 1) }
    }
  }
  function ambilLokasi() {
    if (!navigator.geolocation) { setErr('HP tidak mendukung lokasi'); return }
    navigator.geolocation.getCurrentPosition((p) => setLokasi({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) }), () => setErr('Lokasi tidak didapat — izinkan akses lokasi di browser'), { enableHighAccuracy: true, timeout: 15000 })
  }

  function cekPengisi() {
    if (!pengisi.nama.trim()) return 'Isi nama Anda dulu'
    if (!hpValid(pengisi.hp)) return 'Isi No. HP / WA Anda dengan benar (mis. 0812…)'
    if (!emailValid(pengisi.email)) return 'Isi email Anda dengan benar'
    return null
  }
  async function kirim() {
    setErr('')
    if (!jenis) { setErr('Pilih jenis dulu'); return }
    if (!t.nama.trim()) { setErr('Nama wajib diisi'); return }
    if (!t.kabupaten) { setErr('Kabupaten wajib dipilih'); return }
    const salahPengisi = cekPengisi()
    if (salahPengisi) { setErr(salahPengisi); return }
    if (upl > 0) { setErr('Tunggu foto selesai diunggah'); return }
    setBusy(true)
    try {
      const data = { ...t, jenis, jumlah_anggota: anggota, luas_resmi_ha: luas, jenis_lahan: jenisLahan, prajuru, munduk: subak ? munduk : [], lokasi, pengisi }
      const r = await fetch('/api/daftar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data, foto, token, website: web }) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) { setErr(j.error ?? `Gagal (${r.status})`); return }
      try { localStorage.removeItem(DRAFT) } catch {}
      setBeres(true); window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally { setBusy(false) }
  }

  if (beres) return (
    <div className="wz"><style>{WIZ_CSS}</style>
      <div className="hero"><div className="logo">save<br />subak</div><h1>TERIMA KASIH 🙏</h1>
        <p>Data <b>{t.nama}</b> sudah kami terima dan akan dicek tim Save Subak sebelum ditampilkan. Kami akan menghubungi {pengisi.hp ? `nomor ${pengisi.hp}` : 'Anda'} kalau ada yang perlu dilengkapi.</p></div>
    </div>
  )

  // ── bagian-bagian formulir (HP: 1 bagian per layar; laptop: semua sekaligus) ──
  const S: { key: string; judul: string; isi: React.ReactNode }[] = []
  // Data pengisi WAJIB di langkah pertama (05 Des 2026): nama, No. HP/WA, email — supaya kiriman bisa dihubungi & tidak anonim
  S.push({ key: 'pengisi', judul: 'Data Anda', isi: <>
    <p className="mut" style={{ marginTop: 0 }}>Sebelum mendaftarkan subak / kelompok, isi data Anda dulu. Tim Save Subak akan menghubungi lewat nomor ini untuk memastikan pendaftaran.</p>
    <label>Nama Anda *<input value={pengisi.nama} onChange={(e) => setPengisi({ ...pengisi, nama: e.target.value })} autoComplete="name" /></label>
    <div className="g2">
      <label>No. HP / WA *<input inputMode="tel" value={pengisi.hp} onChange={(e) => setPengisi({ ...pengisi, hp: e.target.value })} placeholder="0812…" autoComplete="tel" /></label>
      <label>Email *<input type="email" inputMode="email" value={pengisi.email} onChange={(e) => setPengisi({ ...pengisi, email: e.target.value })} placeholder="nama@email.com" autoComplete="email" /></label>
    </div>
    <label>Sebagai<input value={pengisi.peran} onChange={(e) => setPengisi({ ...pengisi, peran: e.target.value })} placeholder="mis. Pekaseh / ketua / anggota / tim lapangan" /></label>
  </> })
  S.push({ key: 'jenis', judul: 'Jenis', isi: <>
    <div className="chips">{(Object.keys(JENIS_LABEL) as Jenis[]).map((j) => <button key={j} className={jenis === j ? 'on' : ''} onClick={() => setJenis(j)}>{JENIS_LABEL[j]}</button>)}</div>
  </> })
  if (jenis) {
    S.push({ key: 'id', judul: 'Identitas', isi: <>
      <label>Nama {JENIS_LABEL[jenis].toLowerCase()} *<input value={t.nama} onChange={set('nama')} placeholder={subak ? 'mis. Subak Timbul' : jenis === 'individu' ? 'nama lahan / nama petani' : 'mis. KT Sri Galih'} /></label>
      <div className="g3">
        <label>Desa<input value={t.desa} onChange={set('desa')} /></label>
        <label>Kecamatan<input value={t.kecamatan} onChange={set('kecamatan')} /></label>
        <label>Kabupaten *<select value={t.kabupaten} onChange={set('kabupaten')}><option value="">— pilih —</option>{KABUPATEN.map((k) => <option key={k}>{k}</option>)}</select></label>
      </div>
      <div className="g3">
        {jenis !== 'individu' && <label>Tahun berdiri<input value={t.tahun_berdiri} onChange={set('tahun_berdiri')} placeholder="mis. 1920 / ± abad 19" /></label>}
        {jenis !== 'individu' && <label>Jumlah anggota<input inputMode="numeric" value={anggota} onChange={(e) => setAnggota(e.target.value)} placeholder="orang" /></label>}
        <label>Perkiraan luas (ha)<input inputMode="decimal" value={luas} onChange={(e) => setLuas(e.target.value)} placeholder="mis. 25" /></label>
      </div>
      {jenis === 'gapoktan' && <label>Kelompok tani anggota<textarea value={t.gapoktan_anggota} onChange={set('gapoktan_anggota')} placeholder="satu nama per baris" rows={3} /></label>}
      {jenis === 'individu' && <><button className="big" onClick={ambilLokasi}>📍 Pakai lokasi saya (berdiri di sawah)</button>{lokasi && <p className="mut">✓ {lokasi.lat}, {lokasi.lng}</p>}<div style={{ height: 12 }} /></>}
      <div className="mut" style={{ marginBottom: 6 }}>Jenis lahan</div>
      <div className="chips">{(Object.keys(JENIS_LAHAN) as JenisLahan[]).map((j) => <button key={j} className={jenisLahan === j ? 'on' : ''} onClick={() => setJenisLahan(jenisLahan === j ? null : j)}>{JENIS_LAHAN[j]}</button>)}</div>
    </> })
    S.push({ key: 'pengurus', judul: jenis === 'individu' ? 'Kontak' : 'Pengurus', isi: <>
      {subak && <p className="mut" style={{ marginTop: 0 }}>Pekaseh, panglima (pembantu pekaseh), penyarikan, petengen, dll. No. HP tidak ditampilkan untuk umum.</p>}
      {prajuru.map((p, i) => {
        const pilihan = JABATAN[jenis], lain = !!p.jabatan && !pilihan.includes(p.jabatan)
        const ubah = (x: Partial<Prajuru>) => { const a = [...prajuru]; a[i] = { ...p, ...x }; setPrajuru(a) }
        return (
          <div key={i} className="card">
            <div className="top"><span>Orang {i + 1}</span>{prajuru.length > 1 && <button className="x" onClick={() => setPrajuru(prajuru.filter((_, k) => k !== i))}>✕ hapus</button>}</div>
            <div className="chips">{pilihan.map((j) => <button key={j} className={p.jabatan === j ? 'on' : ''} onClick={() => ubah({ jabatan: j })}>{j.split(' (')[0]}</button>)}<button className={lain ? 'on' : ''} onClick={() => ubah({ jabatan: 'Lainnya' })}>Lainnya…</button></div>
            {lain && <label>Jabatan<input value={p.jabatan === 'Lainnya' ? '' : p.jabatan} onChange={(e) => ubah({ jabatan: e.target.value || 'Lainnya' })} placeholder="tulis jabatan" /></label>}
            <label>Nama<input value={p.nama} onChange={(e) => ubah({ nama: e.target.value })} /></label>
            <label style={{ marginBottom: 0 }}>No. HP / WA<input value={p.hp ?? ''} inputMode="tel" onChange={(e) => ubah({ hp: e.target.value })} /></label>
          </div>
        )
      })}
      <button className="ghost" onClick={() => setPrajuru([...prajuru, { jabatan: '', nama: '', hp: '' }])}>＋ Tambah orang</button>
    </> })
    if (subak) S.push({ key: 'munduk', judul: 'Munduk / tempek', isi: <>
      <p className="mut" style={{ marginTop: 0 }}>Bagian wilayah subak. Lewati kalau tidak ada.</p>
      {munduk.map((m, i) => {
        const ubah = (x: Partial<Munduk>) => { const a = [...munduk]; a[i] = { ...m, ...x }; setMunduk(a) }
        return (
          <div key={i} className="card">
            <div className="top"><span>Munduk {i + 1}</span><button className="x" onClick={() => setMunduk(munduk.filter((_, k) => k !== i))}>✕ hapus</button></div>
            <div className="g2">
              <label>Nama munduk<input value={m.nama} onChange={(e) => ubah({ nama: e.target.value })} placeholder="mis. Munduk Mumbul" /></label>
              <label>Kode (2 huruf)<input value={m.kode ?? ''} maxLength={3} onChange={(e) => ubah({ kode: e.target.value.toUpperCase() })} placeholder="MM" /></label>
              <label>Kelian / ketua<input value={m.kelian ?? ''} onChange={(e) => ubah({ kelian: e.target.value })} /></label>
              <label>Luas (ha)<input inputMode="decimal" value={m.luas_ha ?? ''} onChange={(e) => ubah({ luas_ha: e.target.value as unknown as number })} /></label>
            </div>
          </div>
        )
      })}
      <button className="ghost" onClick={() => setMunduk([...munduk, { kode: '', nama: '', kelian: '', luas_ha: null }])}>＋ Tambah munduk</button>
    </> })
    if (lahanBersama) S.push({ key: 'air', judul: 'Air, pura & batas', isi: <>
      <div className="g2">
        <label>Sumber air<input value={t.sumber_air} onChange={set('sumber_air')} placeholder="mata air / empelan / sungai" /></label>
        <label>Pola tanam setahun<input value={t.pola_tanam} onChange={set('pola_tanam')} placeholder="mis. padi – padi – palawija" /></label>
        {subak && <label>Pura subak<input value={t.pura} onChange={set('pura')} placeholder="mis. Pura Ulun Suwi" /></label>}
        {subak && <label>Odalan<input value={t.odalan} onChange={set('odalan')} placeholder="mis. Tumpek Wariga" /></label>}
      </div>
      <div className="mut" style={{ marginBottom: 6 }}>Batas wilayah</div>
      <div className="g2">
        <label>⬆ Utara<input value={t.batas_utara} onChange={set('batas_utara')} /></label>
        <label>⬇ Selatan<input value={t.batas_selatan} onChange={set('batas_selatan')} /></label>
        <label>➡ Timur<input value={t.batas_timur} onChange={set('batas_timur')} /></label>
        <label>⬅ Barat<input value={t.batas_barat} onChange={set('batas_barat')} /></label>
      </div>
    </> })
    S.push({ key: 'cerita', judul: 'Cerita & foto', isi: <>
      <label>Cerita singkat<textarea rows={5} value={t.cerita} onChange={set('cerita')} placeholder={subak ? 'Sejarah berdirinya, asal nama, kisah leluhur, perjuangan menjaga sawah…' : 'Cerita singkat kelompok / lahan ini'} /></label>
      <label>Keunikan<textarea rows={3} value={t.keunikan} onChange={set('keunikan')} placeholder="Varietas lokal, tradisi, cara bertani yang khas…" /></label>
      <div className="mut">Foto sawah, pura, empelan, kegiatan panen. Foto pertama jadi sampul.</div>
      {foto.length < 12 && <div className="g2" style={{ marginTop: 10 }}>
        <label className="ghost" style={{ textAlign: 'center', justifyContent: 'center', color: '#f4f4f0', cursor: 'pointer', margin: 0 }}>{upl > 0 ? `Mengunggah ${upl}…` : '📷 Ambil foto'}<input type="file" accept="image/*" capture="environment" onChange={(e) => { tambahFoto(e.target.files); e.target.value = '' }} hidden /></label>
        <label className="ghost" style={{ textAlign: 'center', justifyContent: 'center', color: '#f4f4f0', cursor: 'pointer', margin: 0 }}>🖼 Pilih dari galeri<input type="file" accept="image/*" multiple onChange={(e) => { tambahFoto(e.target.files); e.target.value = '' }} hidden /></label>
      </div>}
      {foto.length > 0 && <div className="foto">
        {foto.map((f, i) => (
          <div key={f.path} className={f.sampul ? 'sampul' : ''}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fotoUrl(f.path) ?? ''} alt="" />
            <input value={f.caption} onChange={(e) => { const x = [...foto]; x[i] = { ...f, caption: e.target.value }; setFoto(x) }} placeholder="keterangan" />
            <div className="row">
              <button className="mini" onClick={() => setFoto(foto.map((x, k) => ({ ...x, sampul: k === i })))}>{f.sampul ? '★ Sampul' : '☆ Sampul'}</button>
              <button className="mini" onClick={() => setFoto(foto.filter((_, k) => k !== i))}>Hapus</button>
            </div>
          </div>
        ))}
      </div>}
    </> })
    S.push({ key: 'kirim', judul: 'Periksa & kirim', isi: <>
      <input className="hp-trap" tabIndex={-1} autoComplete="off" value={web} onChange={(e) => setWeb(e.target.value)} aria-hidden="true" />
      {hp && <>
        <div className="mut" style={{ margin: '4px 0 8px' }}>Ringkasan</div>
        <div className="sum">
          <span>Pengisi</span><b>{pengisi.nama} · {pengisi.hp}</b>
          <span>Jenis</span><b>{JENIS_LABEL[jenis]}</b>
          <span>Nama</span><b>{t.nama || '–'}</b>
          <span>Wilayah</span><b>{[t.desa, t.kecamatan, t.kabupaten].filter(Boolean).join(', ') || '–'}</b>
          <span>Jenis lahan</span><b>{jenisLahan ? JENIS_LAHAN[jenisLahan] : '–'}</b>
          <span>{jenis === 'individu' ? 'Kontak' : 'Pengurus'}</span><b>{prajuru.filter((p) => p.nama).map((p) => `${p.jabatan.split(' (')[0] || '–'}: ${p.nama}`).join(', ') || '–'}</b>
          {subak && <><span>Munduk</span><b>{munduk.filter((m) => m.nama).map((m) => m.nama).join(', ') || '–'}</b></>}
          <span>Foto</span><b>{foto.length} foto</b>
        </div>
      </>}
    </> })
  }

  const n = S.length, cur = Math.min(step, n - 1)
  const lanjut = () => {
    setErr('')
    if (S[cur].key === 'pengisi') { const e = cekPengisi(); if (e) return setErr(e) }
    if (S[cur].key === 'jenis' && !jenis) return setErr('Pilih jenis dulu')
    if (S[cur].key === 'id' && !t.nama.trim()) return setErr('Nama wajib diisi')
    if (S[cur].key === 'id' && !t.kabupaten) return setErr('Kabupaten wajib dipilih')
    setStep(cur + 1); window.scrollTo({ top: 0 })
  }

  return (
    <div className="wz"><style>{WIZ_CSS}</style>
      <div className="hero">
        <div className="logo">save<br />subak</div>
        <h1>{token ? 'LENGKAPI PROFIL' : 'DAFTAR'}<br />{token ? (namaKawasan ?? '').toUpperCase() : 'SUBAK & KELOMPOK TANI'}</h1>
        {(!hp || cur === 0) && <p>{token ? 'Perbarui data pengurus, munduk, cerita, dan foto. Perubahan dicek tim Save Subak dulu sebelum tampil.' : 'Ikut program Save Subak: lahan didata & dipantau satelit, hasil panen dibantu dipasarkan. Isi sebisanya — yang belum tahu boleh dikosongkan.'}</p>}
        {draft && <div className="draft">Ada isian yang belum selesai. <button onClick={pulihkan}>Lanjutkan</button> · <button onClick={() => { try { localStorage.removeItem(DRAFT) } catch {} setDraft(null) }}>Mulai baru</button></div>}
      </div>

      {hp ? <>
        <div className="prog"><div className="bar"><i style={{ width: `${jenis ? ((cur + 1) / n) * 100 : 8}%` }} /></div>
          <div className="lb"><span>Langkah {cur + 1}{jenis ? ` dari ${n}` : ''}</span><b style={{ color: '#f4f4f0' }}>{S[cur].judul}</b></div></div>
        <section><h2>{S[cur].judul}</h2>{S[cur].isi}</section>
        {err && <div className="err">{err}</div>}
        <div className="nav"><div className="in">
          {cur > 0 && <button onClick={() => { setErr(''); setStep(cur - 1); window.scrollTo({ top: 0 }) }}>‹ Kembali</button>}
          {cur < n - 1 || !jenis ? <button className="go" onClick={lanjut}>Lanjut ›</button>
            : <button className="go" disabled={busy || upl > 0} onClick={kirim}>{busy ? 'Mengirim…' : 'Kirim data ✓'}</button>}
        </div></div>
      </> : <>
        {S.map((s, i) => <section key={s.key}><h2>{i + 1} · {s.judul}</h2>{s.isi}</section>)}
        {err && <div className="err">{err}</div>}
        {jenis && <button className="big" style={{ marginTop: 16, background: '#5db26f', color: '#08150b' }} disabled={busy || upl > 0} onClick={kirim}>{busy ? 'Mengirim…' : 'Kirim data'}</button>}
      </>}
      <p className="mut" style={{ textAlign: 'center', marginTop: 14 }}>Data dicek tim Save Subak sebelum ditampilkan. No. HP tidak ditampilkan untuk umum.</p>
    </div>
  )
}

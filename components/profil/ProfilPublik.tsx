'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { Fragment, useMemo, useState } from 'react'
import type { ProfilPublik } from '@/lib/profil-publik'
import { kabDariSlug, slugKab } from '@/lib/profil'
import { PROFIL_CSS } from './profil-css'
import SiteHeader from './SiteHeader'

const PetaPublik = dynamic(() => import('./PetaPublik'), { ssr: false, loading: () => <div style={{ height: '100%', background: '#dfe7d2' }} /> })

const FASE: Record<string, [string, string]> = {
  kosong: ['Bera / olah tanah', '#8d6e63'], semai: ['Semai / baru tanam', '#3fb6d3'], vegetatif: ['Tumbuh daun', '#8bc34a'],
  generatif: ['Bunting / berbunga', '#f0a43a'], pematangan: ['Menguning', '#e0703a'],
}
const nf = (x: number, d = 1) => x.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })
const tgl = (s: string | null) => (s ? new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : null)
// Inisial dari nama inti (lewati gelar/urutan lahir Bali: I, Ni, Wayan, Made, dst.)
const inisial = (n: string) => { const w = n.split(/\s+/).filter(Boolean); const inti = w.filter((x) => !/^(i|ni|gusti|ida|bagus|ayu|made|wayan|nyoman|ketut|putu|kadek|komang|gede|gde|nengah|luh)$/i.test(x)); return ((inti.at(-1) ?? w[0] ?? '•')[0] ?? '•').toUpperCase() }

export default function ProfilPublikView({ p, pratinjau }: { p: ProfilPublik; pratinjau: boolean }) {
  const [tab, setTab] = useState<'profil' | 'lahan'>('profil')
  const [batas, setBatas] = useState(true)
  const [besar, setBesar] = useState<string | null>(null)
  // Saat pratinjau, bagian kosong tetap ditampilkan (dengan tanda) supaya admin tahu apa yang belum diisi
  const tampil = (ada: unknown) => !!ada || pratinjau
  const Kosong = () => <p className="kosong">Belum diisi — lengkapi lewat tautan “Lengkapi profil”.</p>

  const fase = useMemo(() => {
    const m = new Map<string, { n: number; ha: number }>()
    for (const x of p.petak) { const k = x.fase && FASE[x.fase] ? x.fase : '-'; const v = m.get(k) ?? { n: 0, ha: 0 }; v.n++; v.ha += x.ha; m.set(k, v) }
    return [...Object.keys(FASE), '-'].filter((k) => m.has(k)).map((k) => ({ k, label: FASE[k]?.[0] ?? 'Belum terbaca', color: FASE[k]?.[1] ?? '#b9b2a0', ...m.get(k)! }))
  }, [p.petak])
  const varietas = useMemo(() => {
    const m = new Map<string, number>()
    for (const x of p.petak) { const k = x.varietas?.trim() || 'Belum dicatat'; m.set(k, (m.get(k) ?? 0) + x.ha) }
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [p.petak])
  const petakPeta = useMemo(() => p.petak.map((x) => ({
    rings: x.rings, color: FASE[x.fase ?? '']?.[1] ?? '#b9b2a0',
    label: `${nf(x.ha, 2)} ha · ${FASE[x.fase ?? '']?.[0] ?? 'fase belum terbaca'}${x.varietas ? ` · ${x.varietas}` : ''}${x.munduk ? ` · ${x.munduk}` : ''}`,
  })), [p.petak])

  const b = p.batas
  const adaBatas = b.utara || b.selatan || b.timur || b.barat
  const ringkasFakta: [string, string | null][] = [
    ['Jenis', p.jenis], ['Desa', p.desa], ['Kecamatan', p.kecamatan], ['Kabupaten', p.kabupaten],
    ['Berdiri', p.tahunBerdiri], ['Pola tanam', p.polaTanam], ['Jenis lahan', p.jenisLahan], ['Anggota gapoktan', p.gapoktanAnggota],
  ]

  return (
    <div className="pp">
      <style>{PROFIL_CSS}</style>
      {pratinjau && <div className="pratinjau">👁 Pratinjau — profil ini belum tampil untuk umum. Tampilkan dari dashboard kawasan.</div>}

      <section className={`hero ${p.sampul ? '' : 'polos'}`} style={p.sampul ? { backgroundImage: `url(${p.sampul})` } : undefined}>
        <SiteHeader terang />
        <div className="in">
          <p className="eyebrow">{p.kabupaten && kabDariSlug(slugKab(p.kabupaten)) ? <Link href={`/profil/k/${slugKab(p.kabupaten)}`} style={{ textDecoration: 'none' }}>{p.jenis ?? 'Mitra Save Subak'} · {p.lokasi}</Link> : <>{p.jenis ?? 'Mitra Save Subak'} · {p.lokasi}</>}</p>
          <h1 className="judul">{p.nama}</h1>
          <div className="badges">
            {p.jenisLahan && <span className={`badge ${/organik/i.test(p.jenisLahan) ? 'org' : ''}`}>🌾 {p.jenisLahan}</span>}
            {p.ringkas.bersertifikat > 0 && <span className="badge org">✓ {p.ringkas.bersertifikat} petak bersertifikat organik</span>}
            <span className="badge">🛰 Dipantau satelit</span>
          </div>
        </div>
      </section>

      <div className="wrap">
        <div className="angka">
          <div><b>{nf(p.ringkas.ha, 1)}</b><span>ha terpetakan</span></div>
          <div><b>{p.ringkas.petak}</b><span>petak sawah</span></div>
          {p.luasResmiHa != null && <div><b>{nf(p.luasResmiHa, p.luasResmiHa % 1 ? 1 : 0)}</b><span>ha luas wilayah</span></div>}
          {p.jumlahAnggota != null && <div><b>{p.jumlahAnggota}</b><span>anggota</span></div>}
          {p.munduk.length > 0 && <div><b>{p.munduk.length}</b><span>munduk</span></div>}
          {p.tahunBerdiri && <div><b>{p.tahunBerdiri}</b><span>tahun berdiri</span></div>}
        </div>

        <nav className="tabs">
          <button className={tab === 'profil' ? 'on' : ''} onClick={() => setTab('profil')}>Profil {p.jenis?.toLowerCase() ?? 'subak'}</button>
          <button className={tab === 'lahan' ? 'on' : ''} onClick={() => setTab('lahan')}>Data lahan</button>
        </nav>

        {tab === 'profil' ? (
          <div className="dua">
            <div>
              {tampil(p.cerita) && <div className="kotak"><h2>Cerita</h2>{p.cerita ? <p className="cerita">{p.cerita}</p> : <Kosong />}</div>}
              {tampil(p.keunikan) && <div className="kotak"><h2>Yang membuatnya istimewa</h2>{p.keunikan ? <p className="cerita kutip">{p.keunikan}</p> : <Kosong />}</div>}
              {tampil(p.foto.length) && (
                <div className="kotak"><h2>Galeri</h2>
                  {p.foto.length ? <div className="galeri">{p.foto.map((f, i) => <figure key={i} onClick={() => setBesar(f.url)}><img src={f.url} alt={f.caption ?? p.nama} loading="lazy" />{f.caption && <figcaption>{f.caption}</figcaption>}</figure>)}</div> : <Kosong />}
                </div>
              )}
              {tampil(p.munduk.length) && (
                <div className="kotak"><h2>Munduk (bagian wilayah)</h2>
                  {p.munduk.length ? p.munduk.map((m) => (
                    <div className="baris" key={m.nama}><span><b>{m.nama}</b>{m.kelian && <span className="mut"> · Kelian {m.kelian}</span>}</span><span className="mut">{m.luasHa ? `${nf(m.luasHa)} ha` : m.petak ? `${m.petak} petak` : ''}</span></div>
                  )) : <Kosong />}
                </div>
              )}
            </div>
            <div>
              <div className="kotak"><h2>Sekilas</h2>
                <div className="fakta">{ringkasFakta.filter(([, v]) => v).map(([k, v]) => <Fragment key={k}><span>{k}</span><b style={{ fontWeight: 500 }}>{v}</b></Fragment>)}</div>
              </div>
              {tampil(p.prajuru.length) && (
                <div className="kotak"><h2>Pengurus</h2>
                  {p.prajuru.length ? <div className="orang">{p.prajuru.map((x, i) => <div key={i}><span className="ava">{inisial(x.nama)}</span><span><b style={{ fontWeight: 600 }}>{x.nama}</b><small>{x.jabatan}</small></span></div>)}</div> : <Kosong />}
                </div>
              )}
              {tampil(p.sumberAir || p.pura || p.odalan) && (
                <div className="kotak"><h2>Air & pura</h2>
                  {p.sumberAir || p.pura || p.odalan ? (
                    <div className="fakta">
                      {p.sumberAir && <><span>💧 Sumber air</span><b style={{ fontWeight: 500 }}>{p.sumberAir}</b></>}
                      {p.pura && <><span>🛕 Pura</span><b style={{ fontWeight: 500 }}>{p.pura}</b></>}
                      {p.odalan && <><span>🌸 Odalan</span><b style={{ fontWeight: 500 }}>{p.odalan}</b></>}
                    </div>
                  ) : <Kosong />}
                </div>
              )}
              {tampil(adaBatas) && (
                <div className="kotak"><h2>Batas wilayah</h2>
                  {adaBatas ? (
                    <div className="kompas">
                      <div className="u"><small>Utara</small>{b.utara ?? '–'}</div>
                      <div className="b"><small>Barat</small>{b.barat ?? '–'}</div>
                      <div className="c">{p.nama.replace(/^(subak|kelompok tani|kt)\s+/i, '').split(' ')[0]}</div>
                      <div className="t"><small>Timur</small>{b.timur ?? '–'}</div>
                      <div className="s"><small>Selatan</small>{b.selatan ?? '–'}</div>
                    </div>
                  ) : <Kosong />}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="dua">
            <div>
              <div className="kotak" style={{ padding: 12 }}>
                <div className="peta"><PetaPublik petak={petakPeta} batas={p.batasKawasan} tampilBatas={batas} /></div>
                <div className="legend" style={{ padding: '0 6px' }}>
                  {fase.map((f) => <span key={f.k}><i style={{ background: f.color }} />{f.label}</span>)}
                  {p.batasKawasan && <label style={{ marginLeft: 'auto', cursor: 'pointer' }}><input type="checkbox" checked={batas} onChange={(e) => setBatas(e.target.checked)} /> Batas wilayah</label>}
                </div>
              </div>
              {p.petak.length === 0 && <p className="kosong">Petak sawah belum dipetakan.</p>}
            </div>
            <div>
              <div className="kotak"><h2>Kondisi sawah</h2>
                <div className="bar">{fase.map((f) => <span key={f.k} title={f.label} style={{ width: `${(f.ha / (p.ringkas.ha || 1)) * 100}%`, background: f.color }} />)}</div>
                {fase.map((f) => <div className="baris" key={f.k}><span><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: f.color, marginRight: 8 }} />{f.label}</span><span className="mut">{f.n} petak · {nf(f.ha, 2)} ha</span></div>)}
                <p className="note">Dibaca dari citra satelit Sentinel{p.ringkas.scanTerakhir ? `, pembaruan terakhir ${tgl(p.ringkas.scanTerakhir)}` : ''}.</p>
              </div>
              <div className="kotak"><h2>Varietas padi</h2>
                {varietas.length ? varietas.map(([v, ha]) => <div className="baris" key={v}><b>{v}</b><span className="mut">{nf(ha, 2)} ha</span></div>) : <p className="kosong">Belum ada data.</p>}
              </div>
              {p.munduk.some((m) => m.petak) && (
                <div className="kotak"><h2>Per munduk</h2>
                  {p.munduk.map((m) => <div className="baris" key={m.nama}><b>{m.nama}</b><span className="mut">{m.petak} petak · {nf(m.haPeta, 2)} ha</span></div>)}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="ajak">
          <div><h3>Beras dari sawah ini</h3><p>Setiap butir bisa ditelusuri sampai ke petaknya.</p></div>
          <div className="badges"><a className="pill isi" href="https://savesubak.org">Kenal Save Subak</a><Link className="pill" href="/daftar">Daftarkan subak Anda</Link></div>
        </div>
      </div>
      <footer>Save Subak · Data lahan diperbarui otomatis dari satelit · Nama petani tidak ditampilkan untuk menjaga privasi</footer>
      {besar && <div className="lb" onClick={() => setBesar(null)}><img src={besar} alt="" /></div>}
    </div>
  )
}

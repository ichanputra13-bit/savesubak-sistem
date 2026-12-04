'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { Fragment, useMemo, useState } from 'react'
import type { ProfilPublik } from '@/lib/profil-publik'
import { kabDariSlug, slugKab } from '@/lib/profil'
import { enJabatan, enJenis, enLahan, FASE_LABEL, locale, tr, type Kunci, type Lang } from '@/lib/i18n-profil'
import { PROFIL_CSS } from './profil-css'
import SiteHeader from './SiteHeader'

const PetaPublik = dynamic(() => import('./PetaPublik'), { ssr: false, loading: () => <div style={{ height: '100%', background: '#dfe7d2' }} /> })

const WARNA_FASE: Record<string, string> = { kosong: '#8d6e63', semai: '#3fb6d3', vegetatif: '#8bc34a', generatif: '#f0a43a', pematangan: '#e0703a' }
// Inisial dari nama inti (lewati gelar/urutan lahir Bali: I, Ni, Wayan, Made, dst.)
const inisial = (n: string) => { const w = n.split(/\s+/).filter(Boolean); const inti = w.filter((x) => !/^(i|ni|gusti|ida|bagus|ayu|made|wayan|nyoman|ketut|putu|kadek|komang|gede|gde|nengah|luh)$/i.test(x)); return ((inti.at(-1) ?? w[0] ?? '•')[0] ?? '•').toUpperCase() }

export default function ProfilPublikView({ p, pratinjau, lang, tema }: { p: ProfilPublik; pratinjau: boolean; lang: Lang; tema: 'light' | 'dark' | null }) {
  const [tab, setTab] = useState<'profil' | 'lahan'>('profil')
  const [batas, setBatas] = useState(true)
  const [besar, setBesar] = useState<string | null>(null)
  const T = (k: Kunci) => tr(lang, k)
  const L = locale(lang)
  const nf = (x: number, d = 1) => x.toLocaleString(L, { minimumFractionDigits: d, maximumFractionDigits: d })
  const tgl = (s: string | null) => (s ? new Date(s).toLocaleDateString(L, { day: 'numeric', month: 'long', year: 'numeric' }) : null)
  // Isian subak: versi Inggris dari terjemahan otomatis bila ada; kalau belum ada pakai teks asli
  const X = (kunci: string, asli: string | null) => (lang === 'en' && asli ? p.en?.[kunci] ?? asli : asli)
  const faseNama = (f: string | null) => (f && FASE_LABEL[f] ? FASE_LABEL[f][lang === 'en' ? 1 : 0] : T('belumTerbaca'))
  // Saat pratinjau, bagian kosong tetap ditampilkan (dengan tanda) supaya admin tahu apa yang belum diisi
  const tampil = (ada: unknown) => !!ada || pratinjau
  const Kosong = () => <p className="kosong">{T('kosong')}</p>
  const jenis = enJenis(lang, p.jenis)
  const jenisLahan = enLahan(lang, p.jenisLahan)

  const fase = useMemo(() => {
    const m = new Map<string, { n: number; ha: number }>()
    for (const x of p.petak) { const k = x.fase && WARNA_FASE[x.fase] ? x.fase : '-'; const v = m.get(k) ?? { n: 0, ha: 0 }; v.n++; v.ha += x.ha; m.set(k, v) }
    return [...Object.keys(WARNA_FASE), '-'].filter((k) => m.has(k)).map((k) => ({ k, color: WARNA_FASE[k] ?? '#b9b2a0', ...m.get(k)! }))
  }, [p.petak])
  const varietas = useMemo(() => {
    const m = new Map<string, number>()
    for (const x of p.petak) { const k = x.varietas?.trim() || '-'; m.set(k, (m.get(k) ?? 0) + x.ha) }
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [p.petak])
  const petakPeta = useMemo(() => p.petak.map((x) => ({
    rings: x.rings, color: WARNA_FASE[x.fase ?? ''] ?? '#b9b2a0',
    label: `${x.ha.toLocaleString(L, { maximumFractionDigits: 2 })} ha · ${x.fase && FASE_LABEL[x.fase] ? FASE_LABEL[x.fase][lang === 'en' ? 1 : 0] : tr(lang, 'fasePetak')}${x.varietas ? ` · ${x.varietas}` : ''}${x.munduk ? ` · ${x.munduk}` : ''}`,
  })), [p.petak, lang, L])

  const b = { utara: X('batas_utara', p.batas.utara), selatan: X('batas_selatan', p.batas.selatan), timur: X('batas_timur', p.batas.timur), barat: X('batas_barat', p.batas.barat) }
  const adaBatas = b.utara || b.selatan || b.timur || b.barat
  const cerita = X('cerita', p.cerita), keunikan = X('keunikan', p.keunikan)
  const sumberAir = X('sumber_air', p.sumberAir), pura = X('pura', p.pura), odalan = X('odalan', p.odalan)
  const ringkasFakta: [string, string | null][] = [
    [T('fJenis'), jenis], [T('fDesa'), p.desa], [T('fKec'), p.kecamatan], [T('fKab'), p.kabupaten],
    [T('fBerdiri'), X('tahun_berdiri', p.tahunBerdiri)], [T('fPola'), X('pola_tanam', p.polaTanam)], [T('fLahan'), jenisLahan], [T('fGapoktan'), X('gapoktan_anggota', p.gapoktanAnggota)],
  ]
  const lokasiTeks = `${jenis ?? T('mitraSave')} · ${p.lokasi}`

  return (
    <div className="pp" data-theme={tema ?? undefined}>
      <style>{PROFIL_CSS}</style>
      {pratinjau && <div className="pratinjau">{T('pratinjau')}</div>}

      <section className={`hero ${p.sampul ? '' : 'polos'}`} style={p.sampul ? { backgroundImage: `url(${p.sampul})` } : undefined}>
        <SiteHeader lang={lang} tema={tema} terang />
        <div className="in">
          <p className="eyebrow">{p.kabupaten && kabDariSlug(slugKab(p.kabupaten)) ? <Link href={`/profil/k/${slugKab(p.kabupaten)}`} style={{ textDecoration: 'none' }}>{lokasiTeks}</Link> : lokasiTeks}</p>
          <h1 className="judul">{p.nama}</h1>
          <div className="badges">
            {jenisLahan && <span className={`badge ${/organi/i.test(jenisLahan) ? 'org' : ''}`}>🌾 {jenisLahan}</span>}
            {p.ringkas.bersertifikat > 0 && <span className="badge org">✓ {p.ringkas.bersertifikat} {T('sertif')}</span>}
            <span className="badge">🛰 {T('satelit')}</span>
          </div>
        </div>
      </section>

      <div className="wrap">
        <div className="angka">
          <div><b>{nf(p.ringkas.ha, 1)}</b><span>{T('haPeta')}</span></div>
          <div><b>{p.ringkas.petak}</b><span>{T('petak')}</span></div>
          {p.luasResmiHa != null && <div><b>{nf(p.luasResmiHa, p.luasResmiHa % 1 ? 1 : 0)}</b><span>{T('haWil')}</span></div>}
          {p.jumlahAnggota != null && <div><b>{p.jumlahAnggota}</b><span>{T('anggota')}</span></div>}
          {p.munduk.length > 0 && <div><b>{p.munduk.length}</b><span>{T('munduk')}</span></div>}
          {p.tahunBerdiri && <div><b>{X('tahun_berdiri', p.tahunBerdiri)}</b><span>{T('berdiri')}</span></div>}
        </div>

        <nav className="tabs">
          <button className={tab === 'profil' ? 'on' : ''} onClick={() => setTab('profil')}>{T('tabProfil')}</button>
          <button className={tab === 'lahan' ? 'on' : ''} onClick={() => setTab('lahan')}>{T('tabLahan')}</button>
        </nav>

        {tab === 'profil' ? (
          <div className="dua">
            <div>
              {tampil(cerita) && <div className="kotak"><h2>{T('cerita')}</h2>{cerita ? <p className="cerita">{cerita}</p> : <Kosong />}</div>}
              {tampil(keunikan) && <div className="kotak"><h2>{T('istimewa')}</h2>{keunikan ? <p className="cerita kutip">{keunikan}</p> : <Kosong />}</div>}
              {tampil(p.foto.length) && (
                <div className="kotak"><h2>{T('galeri')}</h2>
                  {p.foto.length ? <div className="galeri">{p.foto.map((f) => { const cap = X(`foto:${f.id}`, f.caption); return <figure key={f.id} onClick={() => setBesar(f.url)}><img src={f.url} alt={cap ?? p.nama} loading="lazy" />{cap && <figcaption>{cap}</figcaption>}</figure> })}</div> : <Kosong />}
                </div>
              )}
              {tampil(p.munduk.length) && (
                <div className="kotak"><h2>{T('mundukJudul')}</h2>
                  {p.munduk.length ? p.munduk.map((m) => (
                    <div className="baris" key={m.nama}><span><b>{m.nama}</b>{m.kelian && <span className="mut"> · {T('kelian')} {m.kelian}</span>}</span><span className="mut">{m.luasHa ? `${nf(m.luasHa)} ha` : m.petak ? `${m.petak} ${T('petak')}` : ''}</span></div>
                  )) : <Kosong />}
                </div>
              )}
            </div>
            <div>
              <div className="kotak"><h2>{T('sekilas')}</h2>
                <div className="fakta">{ringkasFakta.filter(([, v]) => v).map(([k, v]) => <Fragment key={k}><span>{k}</span><b style={{ fontWeight: 500 }}>{v}</b></Fragment>)}</div>
              </div>
              {tampil(p.prajuru.length) && (
                <div className="kotak"><h2>{T('pengurus')}</h2>
                  {p.prajuru.length ? <div className="orang">{p.prajuru.map((x, i) => <div key={i}><span className="ava">{inisial(x.nama)}</span><span><b style={{ fontWeight: 600 }}>{x.nama}</b><small>{enJabatan(lang, x.jabatan)}</small></span></div>)}</div> : <Kosong />}
                </div>
              )}
              {tampil(sumberAir || pura || odalan) && (
                <div className="kotak"><h2>{T('airPura')}</h2>
                  {sumberAir || pura || odalan ? (
                    <div className="fakta">
                      {sumberAir && <><span>{T('sumberAir')}</span><b style={{ fontWeight: 500 }}>{sumberAir}</b></>}
                      {pura && <><span>{T('pura')}</span><b style={{ fontWeight: 500 }}>{pura}</b></>}
                      {odalan && <><span>{T('odalan')}</span><b style={{ fontWeight: 500 }}>{odalan}</b></>}
                    </div>
                  ) : <Kosong />}
                </div>
              )}
              {tampil(adaBatas) && (
                <div className="kotak"><h2>{T('batasWil')}</h2>
                  {adaBatas ? (
                    <div className="kompas">
                      <div className="u"><small>{T('utara')}</small>{b.utara ?? '–'}</div>
                      <div className="b"><small>{T('barat')}</small>{b.barat ?? '–'}</div>
                      <div className="c">{p.nama.replace(/^(subak|kelompok tani|kt)\s+/i, '').split(' ')[0]}</div>
                      <div className="t"><small>{T('timur')}</small>{b.timur ?? '–'}</div>
                      <div className="s"><small>{T('selatan')}</small>{b.selatan ?? '–'}</div>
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
                  {fase.map((f) => <span key={f.k}><i style={{ background: f.color }} />{faseNama(f.k === '-' ? null : f.k)}</span>)}
                  {p.batasKawasan && <label style={{ marginLeft: 'auto', cursor: 'pointer' }}><input type="checkbox" checked={batas} onChange={(e) => setBatas(e.target.checked)} /> {T('batasWil')}</label>}
                </div>
              </div>
              {p.petak.length === 0 && <p className="kosong">{T('belumPeta')}</p>}
            </div>
            <div>
              <div className="kotak"><h2>{T('kondisi')}</h2>
                <div className="bar">{fase.map((f) => <span key={f.k} style={{ width: `${(f.ha / (p.ringkas.ha || 1)) * 100}%`, background: f.color }} />)}</div>
                {fase.map((f) => <div className="baris" key={f.k}><span><i style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: f.color, marginRight: 8 }} />{faseNama(f.k === '-' ? null : f.k)}</span><span className="mut">{f.n} {T('petak')} · {nf(f.ha, 2)} ha</span></div>)}
                <p className="note">{T('sumberSatelit')}{p.ringkas.scanTerakhir ? `${T('terakhir')} ${tgl(p.ringkas.scanTerakhir)}` : ''}.</p>
              </div>
              <div className="kotak"><h2>{T('varietas')}</h2>
                {varietas.length ? varietas.map(([v, ha]) => <div className="baris" key={v}><b>{v === '-' ? T('belumDicatat') : v}</b><span className="mut">{nf(ha, 2)} ha</span></div>) : <p className="kosong">{T('belumData')}</p>}
              </div>
              {p.munduk.some((m) => m.petak) && (
                <div className="kotak"><h2>{T('perMunduk')}</h2>
                  {p.munduk.map((m) => <div className="baris" key={m.nama}><b>{m.nama}</b><span className="mut">{m.petak} {T('petak')} · {nf(m.haPeta, 2)} ha</span></div>)}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="ajak">
          <div><h3>{T('berasJudul')}</h3><p>{T('berasSub')}</p></div>
          <div className="badges"><a className="pill isi" href="https://savesubak.org">{T('kenal')}</a><Link className="pill" href="/daftar">{T('daftarAnda')}</Link></div>
        </div>
      </div>
      <footer>{T('footer')}{lang === 'en' && p.en && Object.keys(p.en).length > 1 && <><br />{T('terjemahOtomatis')}</>}</footer>
      {besar && <div className="lb" onClick={() => setBesar(null)}><img src={besar} alt="" /></div>}
    </div>
  )
}

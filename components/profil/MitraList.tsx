'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { KartuSubak } from '@/lib/profil-publik'
import { slugKab } from '@/lib/profil'
import { enJenis, enLahan, locale, namaKab, tr, type Lang } from '@/lib/i18n-profil'

const PetaBali = dynamic(() => import('./PetaBali'), { ssr: false, loading: () => <div style={{ height: 300, background: '#e3e8d6', borderRadius: '6px 22px 6px 22px' }} /> })

export const WARNA_LAHAN: Record<string, string> = { organik: '#3f8f3a', konversi: '#c79a3b', regenerative: '#3c8fb0', umum: '#8a7f6a' }
const awal = (n: string) => n.replace(/^(subak|kelompok tani|kt|gapoktan)\s+/i, '').slice(0, 2).toUpperCase()

export function Kartu({ k, lang }: { k: KartuSubak; lang: Lang }) {
  const nf = (x: number) => x.toLocaleString(locale(lang), { maximumFractionDigits: 1 })
  const lahan = enLahan(lang, k.jenisLahan)
  return (
    <Link href={`/profil/${k.slug}`} className="kartu">
      <div className="img" style={k.sampul ? { backgroundImage: `url(${k.sampul})` } : undefined}>
        {!k.sampul && <span>{awal(k.nama)}</span>}
        {lahan && <em style={{ background: WARNA_LAHAN[k.jenisLahanKode ?? ''] ?? '#555' }}>{lahan}</em>}
      </div>
      <div className="isi">
        <small>{[enJenis(lang, k.jenis), k.desa ?? k.kecamatan].filter(Boolean).join(' · ')}</small>
        <b>{k.nama}</b>
        <span className="mut">{[k.ha ? `${nf(k.ha)} ha` : null, k.petak ? `${k.petak} ${lang === 'en' ? 'plots' : 'petak'}` : null, k.tahunBerdiri ? `${lang === 'en' ? 'since' : 'berdiri'} ${k.tahunBerdiri}` : null].filter(Boolean).join(' · ') || k.lokasi}</span>
      </div>
    </Link>
  )
}

// mode 'semua' = halaman depan (kartu kabupaten + cari); mode 'kab' = satu kabupaten (filter jenis lahan, dikelompokkan per kecamatan)
export default function MitraList({ list, mode, semua, lang }: { list: KartuSubak[]; mode: 'semua' | 'kab'; semua?: KartuSubak[]; lang: Lang }) {
  const nf = (x: number) => x.toLocaleString(locale(lang), { maximumFractionDigits: 1 })
  const [q, setQ] = useState('')
  const [jl, setJl] = useState('')
  const sumber = semua ?? list
  const cari = q.trim().toLowerCase()
  const hasilCari = useMemo(() => cari ? sumber.filter((k) => [k.nama, k.desa, k.kecamatan, k.kabupaten].some((v) => v?.toLowerCase().includes(cari))) : [], [cari, sumber])
  const titik = list.filter((k) => k.lat != null && k.lng != null).map((k) => ({ slug: k.slug, nama: k.nama, lat: k.lat as number, lng: k.lng as number, warna: WARNA_LAHAN[k.jenisLahanKode ?? ''] ?? '#2f6b3a' }))
  const jenisAda = [...new Set(list.map((k) => k.jenisLahanKode).filter(Boolean))] as string[]

  const kabupaten = useMemo(() => {
    const m = new Map<string, { n: number; ha: number; lahan: Set<string> }>()
    for (const k of list) { const v = m.get(k.kabupaten) ?? { n: 0, ha: 0, lahan: new Set<string>() }; v.n++; v.ha += k.ha; if (k.jenisLahan) v.lahan.add(k.jenisLahan); m.set(k.kabupaten, v) }
    return [...m.entries()].sort((a, b) => (a[0] === 'Lainnya' ? 1 : b[0] === 'Lainnya' ? -1 : b[1].n - a[1].n))
  }, [list])
  const perKec = useMemo(() => {
    const m = new Map<string, KartuSubak[]>()
    for (const k of list.filter((x) => !jl || x.jenisLahanKode === jl)) { const kec = k.kecamatan || tr(lang, 'kecKosong'); m.set(kec, [...(m.get(kec) ?? []), k]) }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [list, jl])

  return (
    <>
      <input className="cariSubak" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr(lang, 'cari')} type="search" />
      {cari ? (
        <>
          <p className="mut" style={{ margin: '4px 0 0' }}>{hasilCari.length ? `${hasilCari.length} ${tr(lang, 'hasil')}` : tr(lang, 'tidakKetemu')}</p>
          <div className="grid">{hasilCari.map((k) => <Kartu key={k.slug} k={k} lang={lang} />)}</div>
        </>
      ) : (
        <>
          {titik.length > 0 && <div style={{ marginTop: 18 }}><PetaBali titik={titik} tinggi={mode === 'semua' ? 320 : 260} /></div>}
          {mode === 'semua' ? (
            <>
              <h2 style={{ marginTop: 30 }}>{tr(lang, 'pilihKab')}</h2>
              <div className="kabGrid">
                {kabupaten.map(([kab, v]) => (
                  <Link key={kab} href={kab === 'Lainnya' ? '/profil/k/lainnya' : `/profil/k/${slugKab(kab)}`} className="kab">
                    <b>{namaKab(lang, kab)}</b>
                    <span>{v.n} {tr(lang, 'mitraN')} · {nf(v.ha)} ha</span>
                    {v.lahan.size > 0 && <small>{[...v.lahan].map((x) => enLahan(lang, x)).join(' · ')}</small>}
                    <i>→</i>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <>
              {jenisAda.length > 1 && (
                <div className="filter">
                  <button className={!jl ? 'on' : ''} onClick={() => setJl('')}>{tr(lang, 'semua')}</button>
                  {jenisAda.map((j) => <button key={j} className={jl === j ? 'on' : ''} onClick={() => setJl(j)}>{enLahan(lang, list.find((k) => k.jenisLahanKode === j)?.jenisLahan ?? null)}</button>)}
                </div>
              )}
              {perKec.map(([kec, ks]) => (
                <section key={kec} style={{ marginTop: 26 }}>
                  <h2>{kec}</h2>
                  <div className="grid" style={{ marginTop: 10 }}>{ks.map((k) => <Kartu key={k.slug} k={k} lang={lang} />)}</div>
                </section>
              ))}
            </>
          )}
        </>
      )}
    </>
  )
}

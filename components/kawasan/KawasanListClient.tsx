'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { DASH_CSS } from '@/components/kawasan-dashboard/dash.css'

const PetaBali = dynamic(() => import('@/components/profil/PetaBali'), { ssr: false, loading: () => <div style={{ height: 300 }} /> })

const hijauLabel = (v: number | null | undefined) => (v == null ? ['–', 'var(--mut)'] : v > 0.7 ? ['Sangat hijau', '#2e7d32'] : v > 0.55 ? ['Hijau', '#66bb6a'] : v > 0.4 ? ['Hijau sedang', '#cddc39'] : v > 0.2 ? ['Kurang hijau', '#f0a43a'] : ['Tanah terbuka', '#8d6e63'])
const tgl = (d: string | null | undefined) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) : '–')
const nf = (x: number, d = 1) => x.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface KawasanRow {
  id: string
  name: string
  local_term: string | null
  region: string | null
  total_area_ha: number | null
  plot_count: number
  // SUM(area_ha) petak DI KAWASAN INI SAJA (per-kawasan, dihitung server-side
  // di app/kawasan/page.tsx dari v_plots.area_ha) — BUKAN dari total_area_ha
  // di atas (kolom itu NULL untuk semua kawasan saat ini, dikonfirmasi lewat
  // investigasi Kuota Lahan 27 Juli 2026) dan BUKAN gabungan semua kawasan
  // seperti perhitungan Kuota Lahan di header (fitur terpisah).
  plot_area_ha: number
  // Ringkasan satelit (fungsi DB ringkasan_kawasan, v33 — 05 Des 2026)
  profil_publik?: boolean | null
  lat?: number | null
  lng?: number | null
  ndvi_rata?: number | null
  tergenang?: number
  kering?: number
  scan_terakhir?: string | null
}

interface Props {
  kawasanList: KawasanRow[]
  menunggu?: number
}

const LOCAL_TERM_OPTIONS = ['Subak', 'Kelompok Tani', 'Desa', 'Individu', 'Organisasi', 'Lainnya']
// Pengelompokan kartu di halaman Semua kawasan (05 Des 2026). Jenis di luar daftar masuk "Lainnya".
const KELOMPOK = ['Subak', 'Kelompok Tani', 'Desa', 'Individu', 'Organisasi', 'Lainnya']
const kelompokDari = (t: string | null) => { const x = (t ?? '').trim().toLowerCase(); return KELOMPOK.find((g) => g.toLowerCase() === x) ?? 'Lainnya' }

export default function KawasanListClient({ kawasanList, menunggu = 0 }: Props) {
  const router = useRouter()
  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState('')
  const [localTerm, setLocalTerm] = useState('Subak')
  const [localTermCustom, setLocalTermCustom] = useState('')
  const [region, setRegion] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  // Jenis yang sedang dibuka (null = ringkasan per jenis). Disimpan di #hash supaya tombol Kembali browser bekerja.
  const [grup, setGrup] = useState<string | null>(null)
  useEffect(() => {
    const baca = () => { const h = decodeURIComponent(location.hash.slice(1)); setGrup(KELOMPOK.includes(h) ? h : null) }
    baca(); window.addEventListener('hashchange', baca); return () => window.removeEventListener('hashchange', baca)
  }, [])
  const bukaGrup = (g: string | null) => { if (g) location.hash = encodeURIComponent(g); else history.pushState(null, '', location.pathname + location.search); setGrup(g); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  useEffect(() => { try { const t = localStorage.getItem('ssd-theme'); if (t === 'light' || t === 'dark') setTheme(t) } catch {} }, [])
  const toggleTheme = () => { const t = theme === 'dark' ? 'light' : 'dark'; setTheme(t); try { localStorage.setItem('ssd-theme', t) } catch {} }
  const totHa = kawasanList.reduce((a, k) => a + k.plot_area_ha, 0)
  const totPetak = kawasanList.reduce((a, k) => a + k.plot_count, 0)
  const totBasah = kawasanList.reduce((a, k) => a + (k.tergenang ?? 0), 0)
  const totKering = kawasanList.reduce((a, k) => a + (k.kering ?? 0), 0)
  const berbobot = kawasanList.filter((k) => k.ndvi_rata != null && k.plot_count > 0)
  const ndviAll = berbobot.length ? berbobot.reduce((a, k) => a + Number(k.ndvi_rata) * k.plot_count, 0) / berbobot.reduce((a, k) => a + k.plot_count, 0) : null
  const scanAll = kawasanList.map((k) => k.scan_terakhir).filter(Boolean).sort().at(-1) ?? null
  const titik = kawasanList.filter((k) => k.lat != null && k.lng != null).map((k) => ({ slug: k.id, nama: k.name, lat: k.lat as number, lng: k.lng as number, warna: hijauLabel(k.ndvi_rata)[1] === 'var(--mut)' ? '#8bc34a' : (hijauLabel(k.ndvi_rata)[1] as string) }))

  function resetForm() {
    setName('')
    setLocalTerm('Subak')
    setLocalTermCustom('')
    setRegion('')
    setError(null)
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const effectiveLocalTerm = localTerm === 'Lainnya' ? localTermCustom.trim() : localTerm
    if (!name.trim() || !effectiveLocalTerm || !region.trim()) return

    setSaving(true)
    setError(null)
    try {
      const res = await fetch('/api/kawasan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), local_term: effectiveLocalTerm, region: region.trim() }),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? 'Gagal menyimpan')
        return
      }
      setShowCreate(false)
      resetForm()
      router.push(`/kawasan/${json.id}`)
    } catch (err) {
      setError(String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <main className="ssd" data-theme={theme}>
        <style>{DASH_CSS + LIST_CSS}</style>
        <div className="hdr">
          <div style={{ flex: 1, minWidth: 200 }}>
            <h1>Dashboard Kawasan</h1>
            <div className="mut" style={{ fontSize: 13 }}>{kawasanList.length} kawasan terdaftar · dipantau satelit</div>
          </div>
          <div className="row">
            <button className="ghost" onClick={toggleTheme}>{theme === 'dark' ? '☀︎ Terang' : '☾ Gelap'}</button>
            <button className="btn" onClick={() => setShowCreate(true)}>+ Tambah Kawasan</button>
          </div>
        </div>
        <div className="terr" />
        <div className="lw">
          <div className="row" style={{ marginBottom: 14 }}>
            <Link className="ghost" href="/pendaftaran" style={menunggu ? { borderColor: 'var(--warn)', color: 'var(--warn)' } : undefined}>📥 Pendaftaran{menunggu ? ` · ${menunggu} menunggu` : ''}</Link>
            <Link className="ghost" href="/lahan/baru">📝 Data lahan petani</Link>
            <Link className="ghost" href="/surat/keikutsertaan">🖨 Surat keikutsertaan</Link>
            <Link className="ghost" href="/profil" target="_blank">🌐 Profil publik</Link>
          </div>

          <div className="strip" style={{ marginBottom: 16 }}>
            <div className="chip"><div className="l">Total terdaftar</div><div className="v">{kawasanList.length}</div><div className="s">semua jenis</div></div>
            <div className="chip"><div className="l">Total luas</div><div className="v">{nf(totHa)} ha</div><div className="s">{totPetak} petak</div></div>
            <div className="chip"><div className="l">Kehijauan rata-rata</div><div className="v" style={{ color: hijauLabel(ndviAll)[1] as string }}>{ndviAll != null ? nf(ndviAll, 2) : '–'}</div><div className="s">{hijauLabel(ndviAll)[0]} · citra cerah 60 hari</div></div>
            <div className="chip"><div className="l">Air di sawah</div><div className="v"><span style={{ color: 'var(--w)' }}>{totBasah}</span> / <span style={{ color: 'var(--dry)' }}>{totKering}</span></div><div className="s">tergenang / kering (radar)</div></div>
            <div className="chip"><div className="l">Scan terakhir</div><div className="v">{tgl(scanAll)}</div><div className="s">satelit Sentinel</div></div>
          </div>

          {kawasanList.length === 0 ? (
            <div className="card mut" style={{ textAlign: 'center', padding: 40 }}>Belum ada kawasan terdaftar. Klik “+ Tambah Kawasan” untuk mulai.</div>
          ) : (
            <div className="lgrid">
              <div>
                {grup === null ? (
                  <div className="ggrid">
                    {KELOMPOK.map((g) => {
                      const daftar = kawasanList.filter((k) => kelompokDari(k.local_term) === g)
                      const ha = daftar.reduce((x, k) => x + k.plot_area_ha, 0)
                      const petak = daftar.reduce((x, k) => x + k.plot_count, 0)
                      const kosong = daftar.length === 0
                      return (
                        <button key={g} className={`card gk ${kosong ? 'kosong' : ''}`} disabled={kosong} onClick={() => bukaGrup(g)}>
                          <div className="gn">{g}</div>
                          {kosong ? <div className="mut" style={{ marginTop: 18 }}>Belum ada yang terdaftar</div> : (
                            <>
                              <div className="ga"><b>{daftar.length}</b><span>terdaftar</span></div>
                              <div className="mut" style={{ fontSize: 13 }}>{nf(ha, 2)} ha · {petak} petak</div>
                              <div className="ln">Lihat rincian →</div>
                            </>
                          )}
                        </button>
                      )
                    })}
                  </div>
                ) : (() => {
                  const daftar = kawasanList.filter((k) => kelompokDari(k.local_term) === grup)
                  return (
                    <section>
                      <div className="row" style={{ marginBottom: 12 }}>
                        <button className="ghost" onClick={() => bukaGrup(null)}>← Semua jenis</button>
                        <b style={{ fontSize: 18 }}>{grup}</b>
                        <span className="mut">· {daftar.length} terdaftar · {nf(daftar.reduce((x, k) => x + k.plot_area_ha, 0), 2)} ha</span>
                      </div>
                      <div className="kgrid">
                        {daftar.map((k) => {
                  const [hl, hc] = hijauLabel(k.ndvi_rata)
                  const tot = (k.tergenang ?? 0) + (k.kering ?? 0)
                  return (
                    <Link key={k.id} href={`/kawasan/${k.id}`} className="card kk">
                      <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
                        <b className="nm">{k.name}</b>
                        <span className="tag">{k.local_term ?? 'Kawasan'}</span>
                      </div>
                      <div className="mut" style={{ fontSize: 12, marginTop: 2 }}>{k.region ?? '—'}{k.profil_publik ? ' · 🌐 publik' : ''}</div>
                      <div className="kpis" style={{ marginTop: 12 }}>
                        <div className="k"><div className="v">{nf(k.plot_area_ha, 2)}</div><div className="l">ha · {k.plot_count} petak</div></div>
                        <div className="k"><div className="v" style={{ color: hc as string }}>{k.ndvi_rata != null ? nf(Number(k.ndvi_rata), 2) : '–'}</div><div className="l">{hl}</div></div>
                      </div>
                      {tot > 0 && (
                        <div style={{ marginTop: 10 }}>
                          <div className="air"><i style={{ width: `${((k.tergenang ?? 0) / tot) * 100}%`, background: 'var(--w)' }} /><i style={{ flex: 1, background: 'var(--dry)' }} /></div>
                          <div className="mut" style={{ fontSize: 11, marginTop: 4 }}>{k.tergenang} tergenang · {k.kering} kering</div>
                        </div>
                      )}
                      <div className="mut" style={{ fontSize: 11, marginTop: 10 }}>🛰 Scan terakhir {tgl(k.scan_terakhir)}</div>
                    </Link>
                  )
                })}
                      </div>
                    </section>
                  )
                })()}
              </div>
            </div>
          )}
          <div className="card" style={{ marginTop: 22 }}>
            <h3>Peta kawasan</h3>
            <PetaBali titik={titik} tinggi={480} hrefPrefix="/kawasan/" zoom />
            <div className="note">Titik = pusat petak tiap kawasan. Gunakan + / − atau scroll untuk zoom, geser untuk pindah. Ketuk titik untuk membuka dashboard kawasan.</div>
          </div>
        </div>
      </main>

      {showCreate && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-md w-full my-auto">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Tambah Kawasan Baru</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Nama Kawasan <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Subak Jatiluwih, Kelompok Tani Sari Merta, …"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-green-400"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Jenis / Local Term <span className="text-red-500">*</span>
                </label>
                <select
                  value={localTerm}
                  onChange={(e) => setLocalTerm(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-green-400"
                >
                  {LOCAL_TERM_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                {localTerm === 'Lainnya' && (
                  <input
                    type="text"
                    required
                    value={localTermCustom}
                    onChange={(e) => setLocalTermCustom(e.target.value)}
                    placeholder="Sebutkan istilah lokal…"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mt-2 focus:outline-none focus:ring-1 focus:ring-green-400"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Region / Lokasi <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="Tabanan, Bali"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-green-400"
                />
              </div>

              {error && (
                <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white text-sm py-2.5 rounded-xl font-semibold transition-colors"
                >
                  {saving ? 'Menyimpan…' : 'Simpan Kawasan'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowCreate(false); resetForm() }}
                  disabled={saving}
                  className="flex-1 border border-gray-200 text-sm text-gray-600 py-2.5 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}

const LIST_CSS = `
.ssd .lw{max-width:1460px;margin:0 auto;padding:16px 22px 40px}
.ssd a.ghost{text-decoration:none;display:inline-block}
.ssd .lgrid{display:block}
.ssd .ggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
.ssd button.gk{text-align:left;cursor:pointer;color:inherit;font:inherit;transition:border-color .2s,transform .2s}
.ssd button.gk:hover:not(:disabled){border-color:var(--g);transform:translateY(-2px)}
.ssd button.gk.kosong{opacity:.5;cursor:default}
.ssd .gk .gn{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:var(--leaf);font-weight:700}
.ssd .gk .ga{display:flex;align-items:baseline;gap:8px;margin:10px 0 2px}.ssd .gk .ga b{font-size:40px;line-height:1}.ssd .gk .ga span{color:var(--mut)}
.ssd .gk .ln{margin-top:12px;font-size:13px;color:var(--g);font-weight:600}
.ssd .kgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px;align-content:start}
.ssd a.kk{display:block;color:inherit;text-decoration:none;transition:border-color .2s,transform .2s}
.ssd a.kk:hover{border-color:var(--g);transform:translateY(-2px)}
.ssd .kk .nm{font-size:16px}
.ssd .tag{font-size:10px;padding:2px 8px;border-radius:99px;background:var(--chip);color:var(--leaf);white-space:nowrap;font-weight:600}
.ssd .air{display:flex;height:7px;border-radius:99px;overflow:hidden;gap:2px}
.ssd .air i{display:block;height:100%}
@media(max-width:1000px){.ssd .lgrid{grid-template-columns:1fr}}
`

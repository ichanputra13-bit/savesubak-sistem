'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { JENIS_LABEL, JENIS_LAHAN, type FotoInput, type Jenis, type ProfilData } from '@/lib/profil'

export interface Item {
  id: string; status: 'menunggu' | 'disetujui' | 'ditolak'; kawasan_id: string | null; jenis: Jenis; nama: string
  data: ProfilData; foto: FotoInput[]; pengisi_nama: string | null; pengisi_hp: string | null; pengisi_email?: string | null; catatan_admin: string | null
  created_at: string; reviewed_at: string | null; kawasan: { name: string } | null
}

const tgl = (s: string) => new Date(s).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export default function PendaftaranClient({ items, storageBase }: { items: Item[]; storageBase: string }) {
  const router = useRouter()
  const [buka, setBuka] = useState<string | null>(items.find((i) => i.status === 'menunggu')?.id ?? null)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const menunggu = items.filter((i) => i.status === 'menunggu')
  const lain = items.filter((i) => i.status !== 'menunggu')
  const salin = (teks: string) => { try { navigator.clipboard.writeText(teks) } catch {} }

  async function aksi(id: string, a: 'setujui' | 'tolak') {
    let catatan = ''
    if (a === 'tolak') { const c = window.prompt('Alasan ditolak (boleh kosong):'); if (c === null) return; catatan = c }
    setBusy(id); setErr('')
    try {
      const r = await fetch(`/api/pendaftaran/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ aksi: a, catatan }) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) { setErr(j.error ?? `Gagal (${r.status})`); return }
      router.refresh()
    } finally { setBusy('') }
  }

  const Kartu = ({ it }: { it: Item }) => {
    const d = it.data, open = buka === it.id
    return (
      <div className={`pk ${it.status}`}>
        <button className="head" onClick={() => setBuka(open ? null : it.id)}>
          <span><b>{it.nama}</b> <span className="mut">· {JENIS_LABEL[it.jenis]}{it.kawasan_id ? ` · lengkapi profil ${it.kawasan?.name ?? ''}` : ' · pendaftaran baru'}</span></span>
          <span className="mut">{tgl(it.created_at)} · {it.status}</span>
        </button>
        {open && (
          <div className="isi">
            <div className="kv">
              <span>Pengisi</span><b>{it.pengisi_nama ?? '–'}{it.pengisi_hp ? ` · ${it.pengisi_hp}` : ''}{it.pengisi_email ? ` · ${it.pengisi_email}` : ''}{d.pengisi?.peran ? ` (${d.pengisi.peran})` : ''}</b>
              <span>Wilayah</span><b>{[d.desa, d.kecamatan, d.kabupaten].filter(Boolean).join(', ') || '–'}</b>
              <span>Berdiri / anggota / luas</span><b>{d.tahun_berdiri || '–'} · {d.jumlah_anggota ?? '–'} orang · {d.luas_resmi_ha ?? '–'} ha</b>
              <span>Jenis lahan</span><b>{d.jenis_lahan ? JENIS_LAHAN[d.jenis_lahan] : '–'}</b>
              {d.sumber_air && <><span>Sumber air</span><b>{d.sumber_air}</b></>}
              {d.pola_tanam && <><span>Pola tanam</span><b>{d.pola_tanam}</b></>}
              {d.pura && <><span>Pura / odalan</span><b>{d.pura}{d.odalan ? ` · ${d.odalan}` : ''}</b></>}
              {(d.batas_utara || d.batas_selatan || d.batas_timur || d.batas_barat) && <><span>Batas</span><b>U: {d.batas_utara || '–'} · S: {d.batas_selatan || '–'} · T: {d.batas_timur || '–'} · B: {d.batas_barat || '–'}</b></>}
              {d.lokasi && <><span>Lokasi</span><b><a href={`https://maps.google.com/?q=${d.lokasi.lat},${d.lokasi.lng}`} target="_blank">{d.lokasi.lat}, {d.lokasi.lng}</a></b></>}
              {d.gapoktan_anggota && <><span>Poktan anggota</span><b style={{ whiteSpace: 'pre-line' }}>{d.gapoktan_anggota}</b></>}
            </div>
            {d.prajuru.length > 0 && <><h4>Pengurus</h4><ul>{d.prajuru.map((p, i) => <li key={i}>{p.jabatan}: <b>{p.nama}</b>{p.hp ? ` · ${p.hp}` : ''}</li>)}</ul></>}
            {d.munduk.length > 0 && <><h4>Munduk</h4><ul>{d.munduk.map((m, i) => <li key={i}>{m.kode ? `${m.kode} · ` : ''}<b>{m.nama}</b>{m.kelian ? ` · kelian ${m.kelian}` : ''}{m.luas_ha ? ` · ${m.luas_ha} ha` : ''}</li>)}</ul></>}
            {d.cerita && <><h4>Cerita</h4><p>{d.cerita}</p></>}
            {d.keunikan && <><h4>Keunikan</h4><p>{d.keunikan}</p></>}
            {it.foto.length > 0 && <div className="foto">{it.foto.map((f) => (
              // eslint-disable-next-line @next/next/no-img-element
              <a key={f.path} href={storageBase + f.path} target="_blank"><img src={storageBase + f.path} alt={f.caption ?? ''} />{f.sampul && <span>sampul</span>}</a>
            ))}</div>}
            {it.status === 'menunggu' ? (
              <div className="row">
                <button className="ok" disabled={!!busy} onClick={() => aksi(it.id, 'setujui')}>{busy === it.id ? 'Memproses…' : it.kawasan_id ? '✅ Setujui & perbarui profil' : '✅ Setujui & buat kawasan'}</button>
                <button className="no" disabled={!!busy} onClick={() => aksi(it.id, 'tolak')}>Tolak</button>
              </div>
            ) : (
              <div className="mut">{it.status} {it.reviewed_at ? tgl(it.reviewed_at) : ''}{it.catatan_admin ? ` · ${it.catatan_admin}` : ''}{it.kawasan_id && it.status === 'disetujui' && <> · <Link href={`/kawasan/${it.kawasan_id}`}>buka kawasan →</Link></>}</div>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <main className="pd"><style>{CSS}</style>
      <div className="top"><h1>Pendaftaran subak & kelompok</h1>
        <div className="row"><Link href="/kawasan" className="ghost">← Semua kawasan</Link><button className="ghost" onClick={() => salin(`${location.origin}/daftar`)}>📋 Salin link formulir daftar</button></div>
      </div>
      <p className="mut">Formulir publik: <b>/daftar</b> (tanpa password). Isinya baru masuk ke sistem setelah disetujui di sini.</p>
      {err && <div className="err">{err}</div>}
      <h2>Menunggu ({menunggu.length})</h2>
      {menunggu.length === 0 && <p className="mut">Tidak ada pendaftaran baru.</p>}
      {menunggu.map((it) => <Kartu key={it.id} it={it} />)}
      {lain.length > 0 && <><h2>Riwayat</h2>{lain.map((it) => <Kartu key={it.id} it={it} />)}</>}
    </main>
  )
}

const CSS = `
.pd{max-width:900px;margin:0 auto;padding:20px 16px 60px;color:#1c2a21;font-size:14px}
.pd .top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.pd h1{font-size:22px;font-weight:800;margin:0}.pd h2{font-size:15px;margin:22px 0 8px}.pd h4{margin:12px 0 4px;font-size:13px}
.pd .mut{color:#6b7a6f}.pd .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.pd .ghost{border:1px solid #d6dfd3;background:#fff;border-radius:10px;padding:7px 12px;cursor:pointer;font:inherit;font-size:13px;color:inherit;text-decoration:none}
.pd .pk{border:1px solid #d6dfd3;border-radius:12px;background:#fff;margin-bottom:8px;overflow:hidden}
.pd .pk.menunggu{border-color:#5db26f}.pd .pk.ditolak{opacity:.6}
.pd .head{all:unset;cursor:pointer;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;width:100%;box-sizing:border-box;padding:12px 14px}
.pd .isi{padding:0 14px 14px;border-top:1px solid #eef2ec}
.pd .kv{display:grid;grid-template-columns:170px 1fr;gap:6px 12px;margin-top:12px}.pd .kv span{color:#6b7a6f}
@media(max-width:560px){.pd .kv{grid-template-columns:1fr}}
.pd ul{margin:0;padding-left:18px}.pd p{margin:0;white-space:pre-line}
.pd .foto{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.pd .foto a{position:relative}
.pd .foto img{width:120px;height:90px;object-fit:cover;border-radius:8px;display:block}
.pd .foto span{position:absolute;left:4px;top:4px;background:#5db26f;color:#fff;font-size:10px;padding:1px 6px;border-radius:6px}
.pd .ok{background:#2f8a46;color:#fff;border:0;border-radius:10px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer;margin-top:14px}
.pd .no{background:#fff;color:#c0392b;border:1px solid #e3b5ae;border-radius:10px;padding:10px 16px;font:inherit;cursor:pointer;margin-top:14px}
.pd .err{border:1px solid #e05545;color:#c0392b;border-radius:10px;padding:10px;margin:10px 0}
`

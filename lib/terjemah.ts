import { getVercelOidcToken } from '@vercel/oidc'
import { createAdminClient } from '@/lib/supabase/admin'

// Terjemahan otomatis isian profil subak → Inggris dengan Gemini.
// Utama: Google Gemini API langsung (env GEMINI_API_KEY — kunci Healthtix, diisi Ichan di Vercel; tanpa kartu kredit).
// Cadangan: Vercel AI Gateway (butuh kartu kredit terdaftar di Vercel). Gagal = diam (halaman EN menampilkan teks asli).
const MODEL = 'google/gemini-3-flash'
const MODEL_GEMINI = ['gemini-3-flash', 'gemini-2.5-flash'] // dicoba berurutan (model lama bisa dipensiunkan Google)
const PERINTAH = 'You translate Indonesian text about Balinese subak (traditional rice irrigation communities) into natural, warm English for international rice buyers. Keep Balinese terms (subak, pekaseh, munduk, pura, odalan, tempek, Tri Hita Karana, sasih) and all proper names as they are; you may add a short explanation in parentheses the first time a Balinese term appears in a long text. Do not add facts. Reply ONLY with a JSON object with exactly the same keys as the input, values translated.'

async function viaGemini(isi: Record<string, string>): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY?.trim().replace(/^["']|["']$/g, '')
  if (!key) return null
  let r: Response | null = null
  for (const m of MODEL_GEMINI) {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: PERINTAH }] },
        contents: [{ role: 'user', parts: [{ text: JSON.stringify(isi) }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
      }),
    })
    if (r.ok) break
    console.error('[terjemah] gemini', m, r.status, `kunci: ${key.slice(0, 3)}… panjang ${key.length}`, (await r.text()).slice(0, 200))
    if (r.status !== 404) return null // kunci salah / kuota: tidak perlu coba model lain
  }
  if (!r?.ok) return null
  const j = await r.json()
  return (j.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('') || null
}
export const KOLOM_TERJEMAH = ['cerita', 'keunikan', 'pola_tanam', 'sumber_air', 'pura', 'odalan', 'batas_utara', 'batas_selatan', 'batas_timur', 'batas_barat', 'tahun_berdiri', 'gapoktan_anggota'] as const

async function token() {
  if (process.env.AI_GATEWAY_API_KEY) return process.env.AI_GATEWAY_API_KEY
  try { return await getVercelOidcToken() } catch { return null }
}

async function viaGateway(isi: Record<string, string>): Promise<string | null> {
  const t = await token()
  if (!t) return null
  const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: PERINTAH },
        { role: 'user', content: JSON.stringify(isi) },
      ],
    }),
  })
  if (!r.ok) { console.error('[terjemah] gateway', r.status, (await r.text()).slice(0, 300)); return null }
  const j = await r.json()
  return j.choices?.[0]?.message?.content ?? null
}

async function terjemahkanTeks(isi: Record<string, string>): Promise<Record<string, string> | null> {
  if (!Object.keys(isi).length) return null
  const teks = (await viaGemini(isi)) ?? (await viaGateway(isi))
  if (!teks) return null
  try {
    const out = JSON.parse(teks.replace(/^```(?:json)?\s*|\s*```$/g, '')) as Record<string, unknown>
    return Object.fromEntries(Object.keys(isi).map((k) => [k, typeof out[k] === 'string' ? (out[k] as string) : isi[k]]))
  } catch { return null }
}

// Terjemahkan satu kawasan dan simpan ke kawasan.terjemahan_en. Kembalikan true kalau berhasil.
export async function terjemahkanKawasan(kawasanId: string): Promise<boolean> {
  const db = createAdminClient()
  const [{ data: k }, { data: foto }] = await Promise.all([
    db.from('kawasan').select(KOLOM_TERJEMAH.join(', ')).eq('id', kawasanId).maybeSingle(),
    db.from('kawasan_foto').select('id, caption').eq('kawasan_id', kawasanId),
  ])
  if (!k) return false
  const isi: Record<string, string> = {}
  for (const c of KOLOM_TERJEMAH) { const v = (k as unknown as Record<string, unknown>)[c]; if (typeof v === 'string' && v.trim()) isi[c] = v.trim() }
  for (const f of foto ?? []) if (f.caption?.trim()) isi[`foto:${f.id}`] = f.caption.trim()
  if (!Object.keys(isi).length) { await db.from('kawasan').update({ terjemahan_en: {} }).eq('id', kawasanId); return true }
  const out = await terjemahkanTeks(isi)
  if (!out) return false
  const { error } = await db.from('kawasan').update({ terjemahan_en: { ...out, _dibuat: new Date().toISOString() } }).eq('id', kawasanId)
  return !error
}

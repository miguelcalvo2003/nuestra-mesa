import { createClient } from '@supabase/supabase-js'
export const db = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
  global: { fetch: (url, o = {}) => {
    const h = new Headers(o.headers); h.set('x-pin', localStorage.getItem('pin') || '')
    return fetch(url, { ...o, headers: h })
  } }
})
const avg = l => { const v = l.filter(n => n > 0); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null }
export const personScore = (r = {}, kind) => r.manual || avg((kind === 'home' ? ['0','1','2'] : ['0','1','2','3']).map(i => r[i]))
export const totalScore = (r, kind) => avg([personScore(r.a, kind), personScore(r.b, kind)])
export const fmt = n => n == null ? '–' : Number(n).toLocaleString('es-ES', { maximumFractionDigits: 2 })

const decode = s => { try { return decodeURIComponent(s) } catch { return s } }
const N = '(-?\\d{1,3}\\.\\d+)'
const PATTERNS = [
  `!3d${N}!4d${N}`,
  `(?:[?&](?:q|query|ll|center|destination|daddr)=(?:loc:)?|/search/|/place/|/dir//|geo:)\\s*${N},\\s*${N}`,
  `@${N},${N}`
].map(p => new RegExp(p))

export function coords(url) {
  const text = decode(url).replace(/\+/g, ' ')
  for (const p of PATTERNS) {
    const m = text.match(p)
    if (m && Math.abs(m[1]) <= 90 && Math.abs(m[2]) <= 180) return { lat: +m[1], lng: +m[2] }
  }
  return null
}

async function geocode(url) {
  const u = new URL(url)
  const place = u.searchParams.get('q') || decode(u.pathname.match(/\/place\/([^/]+)/)?.[1] || '').replace(/\+/g, ' ')
  if (!place) return null
  // Primero el texto completo; si no aparece, solo la dirección
  for (const q of [place, place.split(',').slice(1).join(',')]) {
    if (!q.trim()) continue
    const [hit] = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`).then(r => r.json())
    if (hit) return { lat: +hit.lat, lng: +hit.lon, approx: true }
  }
  return null
}

export async function locate(text) {
  let url = text.match(/https?:\/\/\S+/)?.[0]
  if (!url) return coords(text)
  if (/maps\.app\.goo\.gl|goo\.gl\/maps/.test(url)) {
    const data = await fetch(`/api/expand?url=${encodeURIComponent(url)}`).then(r => r.json())
    if (!data.url) return null
    url = data.url
  }
  return coords(url) || geocode(url)
}

export async function upload(file) {
  const img = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(img.width, img.height))
  const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.8))
  const path = `${crypto.randomUUID()}.jpg`
  const { error } = await db.storage.from('fotos').upload(path, blob, { contentType: 'image/jpeg' })
  if (error) throw error
  return db.storage.from('fotos').getPublicUrl(path).data.publicUrl
}

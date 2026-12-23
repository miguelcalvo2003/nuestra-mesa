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
export const coords = url => {
  const m = url.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/) || url.match(/(?:@|[?&]q=|query=)(-?\d+\.\d+),(-?\d+\.\d+)/)
  return m ? { lat: +m[1], lng: +m[2] } : null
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

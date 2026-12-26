const isShort = u => /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps)\//.test(u)

export default async function handler(req, res) {
  let url = String(req.query.url || '')
  if (!isShort(url)) return res.status(400).json({ error: 'Enlace no admitido' })
  try {
    for (let n = 0; n < 5 && isShort(url); n++) {
      const r = await fetch(url, { redirect: 'manual' })
      const next = r.headers.get('location')
      if (!next) break
      url = new URL(next, url).href
    }
    res.status(200).json({ url })
  } catch {
    res.status(502).json({ error: 'No se pudo abrir el enlace' })
  }
}

import { useState } from 'react'
import { db, upload, coords, totalScore, personScore, fmt } from './lib'
import { PEOPLE, MOMENTS, TYPES, CRITERIA } from './config'
import Stars from './Stars'
import MapView from './MapView'

const RANGES = ['1-10 €','10-20 €','20-30 €','30-40 €','40-50 €','Más de 50 €']

export const isDelivery = e => e.ratings?.delivery ?? (!!e.platform && !e.platform.includes('€'))

export function EdenredTag() {
  return <span className="inline-flex items-center gap-1">
    <img src="/edenred.png" alt="" className="h-4 w-4 object-contain" onError={e => { e.currentTarget.style.display = 'none' }} />
    Edenred
  </span>
}

export default function EntryForm({ entry, onClose }) {
  const [f, set] = useState(entry), [busy, setBusy] = useState(false)
  const up = p => set(o => ({ ...o, ...p }))
  const wish = f.kind === 'wish', place = (wish ? f.wish_target : f.kind) === 'place'
  const input = (key, label, props) => <label className="block text-sm">{label}
    <input className="field" value={f[key] ?? ''} onChange={e => up({ [key]: e.target.value })} {...props} /></label>
  const select = (key, label, list) => <label className="block text-sm">{label}
    <select className="field" value={f[key] || ''} onChange={e => up({ [key]: e.target.value })}>
      <option value="">Elegir</option>{list.map(x => <option key={x}>{x}</option>)}</select></label>
  const rate = (who, key, v) => up({ ratings: { ...f.ratings, [who]: { ...f.ratings?.[who], [key]: v } } })
  const flag = (key, value) => set(o => ({ ...o, ratings: { ...o.ratings, [key]: value } }))
  const check = (key, checked, label) => <label className="flex items-center gap-2 text-sm">
    <input type="checkbox" className="h-5 w-5 accent-clay" checked={!!checked} onChange={e => flag(key, e.target.checked)} />
    {label}</label>
  async function photos(e) {
    setBusy(true)
    try { for (const file of e.target.files) { const url = await upload(file); set(o => ({ ...o, photos: [...(o.photos || []), url] })) } }
    catch (err) { alert('No se pudo subir la foto: ' + err.message) }
    setBusy(false)
  }
  async function save(e) {
    e.preventDefault(); setBusy(true)
    const delivery = place && !!isDelivery(f)
    const row = { ...f,
      date: wish ? null : f.date || null,
      moment: wish ? null : f.moment,
      price: wish || f.price === '' ? null : f.price,
      platform: wish ? (f.platform?.includes('€') ? f.platform : '') : delivery ? 'Delivery' : '',
      ratings: { ...f.ratings, delivery, edenred: place && !!f.ratings?.edenred },
      score: wish ? null : totalScore(f.ratings || {}, f.kind) }
    const { error } = await db.from('entries').upsert(row).select().single()
    setBusy(false)
    error ? alert('No se pudo guardar: ' + error.message) : onClose()
  }
  return <div className="fixed inset-0 z-30 overflow-y-auto bg-paper p-4">
    <form onSubmit={save} className="mx-auto max-w-xl space-y-3 pb-10">
      <h2 className="text-3xl">{entry.id ? 'Editar recuerdo' : 'Nuevo recuerdo'}</h2>
      {!entry.id && <label className="block text-sm">¿Dónde lo guardamos?
        <select className="field" value={f.kind} onChange={e => up({ kind: e.target.value, platform: '' })}>
          <option value="place">Establecimiento</option>
          <option value="home">Casa</option>
          <option value="wish">Wishlist</option>
        </select></label>}
      {wish && <label className="block text-sm">¿Qué queréis probar?
        <select className="field" value={f.wish_target || 'place'} onChange={e => up({ wish_target: e.target.value })}>
          <option value="place">Establecimiento</option>
          <option value="home">Casa</option>
        </select></label>}
      {input('name', place ? 'Sitio o plato' : 'Plato', { required: true })}
      <div className="grid grid-cols-2 gap-3">
        {!wish && input('date', 'Fecha', { type: 'date', required: true })}
        {!wish && select('moment', 'Momento', MOMENTS)}
        {select('type', 'Tipo de comida', TYPES)}
        {wish ? select('platform', 'Precio por persona', RANGES)
          : input('price', 'Precio total (€)', { type: 'number', min: 0, step: '0.01' })}
      </div>
      {place && <>
        {input('area', 'Barrio o ubicación')}
        <div className="flex flex-wrap gap-5">
          {check('delivery', isDelivery(f), '¿Fue delivery?'.replace(wish ? 'Fue' : '', wish ? 'Es' : ''))}
          {check('edenred', f.ratings?.edenred, <EdenredTag />)}
        </div>
        {input('maps_url', 'Enlace de Google Maps', { type: 'url', onChange: e => up({ maps_url: e.target.value, ...coords(e.target.value) }) })}
        <p className="text-sm">{f.lat != null ? 'Punto marcado.' : 'Toca el mapa para marcar el punto.'}</p>
        <MapView point={f} onPick={up} className="h-56" />
      </>}
      <label className="block text-sm">Fotos (la primera es la principal)<input type="file" accept="image/*" multiple onChange={photos} className="field" /></label>
      <div className="flex flex-wrap gap-2">{f.photos?.map(u => <button type="button" key={u} className="relative" aria-label="Quitar foto"
        onClick={() => up({ photos: f.photos.filter(x => x !== u) })}><img src={u} alt="" className="h-20 w-20 rounded object-cover" /><span className="absolute right-1 top-0 rounded bg-card px-1">×</span></button>)}</div>
      {!wish && Object.entries(PEOPLE).map(([who, name]) => <div key={who} className="card p-3">
        <div className="flex items-center justify-between"><h3 className="text-xl">{name}: {fmt(personScore(f.ratings?.[who], f.kind))}</h3>
          <Stars label={`Nota global de ${name}`} value={personScore(f.ratings?.[who], f.kind) || 0} onChange={v => rate(who, 'manual', v)} /></div>
        <details className="text-sm"><summary className="cursor-pointer text-olive">Por categorías</summary>
          {CRITERIA[f.kind].map((c, i) => <div key={c} className="flex justify-between py-1">{c}
            <Stars label={c} value={f.ratings?.[who]?.[i] || 0} onChange={v => rate(who, i, v)} /></div>)}
          <button type="button" className="ghost" onClick={() => rate(who, 'manual', 0)}>Calcular nota con las categorías</button>
        </details></div>)}
      <label className="block text-sm">Notas<textarea className="field" rows="3" value={f.notes || ''} onChange={e => up({ notes: e.target.value })} /></label>
      <div className="flex gap-2"><button className="btn flex-1" disabled={busy}>{busy ? 'Un momento…' : 'Guardar'}</button>
        <button type="button" className="ghost" onClick={onClose}>Cancelar</button></div>
    </form></div>
}

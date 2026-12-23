import { useEffect, useState } from 'react'
import { Store, Home, Bookmark, Map as MapIcon, BarChart3, Lock, Plus, Pencil, Trash2 } from 'lucide-react'
import { db, fmt, personScore } from './lib'
import { PEOPLE, MOMENTS, TYPES, CRITERIA } from './config'
import EntryForm from './EntryForm'
import MapView from './MapView'
import Stats from './Stats'
const TABS = [['place','Sitios',Store],['home','En casa',Home],['wish','Wishlist',Bookmark],['map','Mapa',MapIcon],['stats','Cifras',BarChart3]]
const today = () => new Date().toLocaleDateString('sv')
const SORTS = {
  'Más recientes': (a, b) => (b.date || b.created_at).localeCompare(a.date || a.created_at),
  'Mejor valorados': (a, b) => (b.score || 0) - (a.score || 0),
  'Más baratos': (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
  'Más caros': (a, b) => (b.price ?? -1) - (a.price ?? -1)
}
const NONE = { q: '', type: '', moment: '', min: '', max: '', score: '', sort: 'Más recientes' }
export default function App() {
  const [items, setItems] = useState([]), [tab, setTab] = useState('place'), [f, setF] = useState(NONE)
  const [edit, setEdit] = useState(false), [form, setForm] = useState(null), [compact, setCompact] = useState(false), [error, setError] = useState('')
  async function load() {
    const { data, error } = await db.from('entries').select('*')
    setError(error ? 'No se pudo cargar el diario. Revisa la conexión y las claves de Supabase.' : '')
    if (data) setItems(data)
  }
  useEffect(() => {
    load(); db.rpc('check_pin').then(r => setEdit(r.data === true))
    const ch = db.channel('mesa').on('postgres_changes', { event: '*', schema: 'public', table: 'entries' }, load).subscribe()
    addEventListener('focus', load)
    return () => { db.removeChannel(ch); removeEventListener('focus', load) }
  }, [])
  async function unlock() {
    const pin = prompt('PIN para editar'); if (!pin) return
    localStorage.setItem('pin', pin.trim())
    const { data } = await db.rpc('check_pin')
    if (data) setEdit(true); else { localStorage.removeItem('pin'); alert('PIN incorrecto') }
  }
  async function remove(i) {
    if (!confirm(`¿Borrar «${i.name}»?`)) return
    const { error } = await db.from('entries').delete().eq('id', i.id)
    if (error) return alert(error.message)
    if (i.photos.length) await db.storage.from('fotos').remove(i.photos.map(u => u.split('/').pop()))
    load()
  }
  const list = items.filter(i => i.kind === tab
    && `${i.name} ${i.notes} ${i.area}`.toLowerCase().includes(f.q.toLowerCase())
    && (!f.type || i.type === f.type) && (!f.moment || i.moment === f.moment)
    && (!f.min || (i.price != null && i.price >= +f.min)) && (!f.max || (i.price != null && i.price <= +f.max))
    && (!f.score || i.score >= +f.score)).sort(SORTS[f.sort])
  const field = (k, props) => <input className="field" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} {...props} />
  const select = (k, label, opts) => <select className="field" aria-label={label} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })}>
    {k !== 'sort' && <option value="">{label}</option>}{opts.map(o => <option key={o}>{o}</option>)}</select>
  return <div className="mx-auto max-w-5xl px-4 pt-[calc(env(safe-area-inset-top)+1rem)] pb-28 md:pb-10">
    <header className="mb-5 flex items-center justify-between border-b-4 border-double border-sand pb-3">
      <h1 className="text-4xl">Nuestra mesa</h1>
      {edit ? <button className="btn" onClick={() => setForm({ kind: ['home','wish'].includes(tab) ? tab : 'place', wish_target: 'place', date: today(), photos: [], ratings: {} })}><Plus size={18}/>Añadir</button>
        : <button className="ghost" onClick={unlock}><Lock size={14}/>Editar</button>}
    </header>
    <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-sand bg-card pb-[env(safe-area-inset-bottom)] md:static md:mb-5 md:justify-start md:gap-2 md:border-0 md:bg-transparent">
      {TABS.map(([k, label, Icon]) => <button key={k} onClick={() => { setTab(k); setF(NONE) }}
        className={`flex flex-col items-center gap-1 p-2 text-xs md:flex-row md:text-base ${tab === k ? 'font-bold text-clay' : ''}`}><Icon size={19}/>{label}</button>)}
    </nav>
    {error && <p role="alert" className="mb-3 text-clay">{error}</p>}
    {tab === 'map' ? <><p className="mb-2 text-sm"><span className="text-clay">● Visitados</span> <span className="ml-3 text-olive">● Pendientes</span></p>
      <MapView items={items.filter(i => i.kind === 'place' || (i.kind === 'wish' && i.wish_target === 'place'))} /></>
    : tab === 'stats' ? <Stats items={items} /> : <>
      {field('q', { type: 'search', placeholder: 'Buscar plato, sitio o nota' })}
      <div className="my-2 flex gap-2 overflow-x-auto">{TYPES.map(t => <button key={t} onClick={() => setF({ ...f, type: f.type === t ? '' : t })}
        className={`ghost shrink-0 ${f.type === t ? '!bg-olive text-card' : ''}`}>{t}</button>)}</div>
      <div className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-5">
        {select('moment', 'Momento', MOMENTS)}{field('min', { type: 'number', placeholder: 'Desde €' })}{field('max', { type: 'number', placeholder: 'Hasta €' })}
        {select('score', 'Nota mínima', ['3','3.5','4','4.5','5'])}{select('sort', 'Ordenar', Object.keys(SORTS))}
        <button className="ghost justify-center" onClick={() => setCompact(!compact)}>{compact ? 'Ver tarjetas' : 'Ver ranking'}</button>
      </div>
      {!list.length && <p className="py-10 text-center font-serif text-2xl">Aquí aún no hay nada. Añadid una entrada o quitad filtros.</p>}
      <div className={compact ? 'space-y-2' : 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3'}>{list.map((i, n) => <article key={i.id} className="card">
        {!compact && i.photos[0] && <img src={i.photos[0]} alt={i.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />}
        <div className="p-3">
          <div className="flex justify-between gap-2"><h2 className="text-2xl">{compact && `${n + 1}. `}{i.name}</h2>{i.score && <b className="whitespace-nowrap text-clay">★ {fmt(i.score)}</b>}</div>
          <p className="text-sm text-olive">{[i.type, i.moment, i.area, i.platform, i.date?.split('-').reverse().join('/'), i.price != null && fmt(i.price) + ' €'].filter(Boolean).join(', ')}</p>
          {!compact && <details className="mt-2 text-sm"><summary className="cursor-pointer">Notas y desglose</summary>
            <p className="my-2 whitespace-pre-wrap">{i.notes}</p>
            {i.kind !== 'wish' && Object.entries(PEOPLE).map(([who, name]) => <div key={who} className="mb-2"><b>{name}: {fmt(personScore(i.ratings[who], i.kind))}</b>
              {CRITERIA[i.kind].map((c, k) => <div key={c} className="flex justify-between"><span>{c}</span><span>{fmt(i.ratings[who]?.[k] || null)}</span></div>)}</div>)}
            <div className="flex flex-wrap gap-2">{i.photos.map(u => <a key={u} href={u} target="_blank" rel="noreferrer"><img src={u} alt="" className="h-14 w-14 rounded object-cover"/></a>)}</div>
          </details>}
          {edit && <div className="mt-3 flex flex-wrap gap-2">
            {i.kind === 'wish' && <button className="btn" onClick={() => setForm({ ...i, kind: i.wish_target || 'place', date: today() })}>Marcar como probado</button>}
            <button className="ghost" onClick={() => setForm(i)}><Pencil size={14}/>Editar</button>
            <button className="ghost" onClick={() => remove(i)}><Trash2 size={14}/>Borrar</button></div>}
        </div></article>)}</div>
    </>}
    {form && <EntryForm entry={form} onClose={() => { setForm(null); load() }} />}
  </div>
}

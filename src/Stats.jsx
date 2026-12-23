import { fmt } from './lib'
export default function Stats({ items }) {
  const done = items.filter(i => i.kind !== 'wish'), of = k => done.filter(i => i.kind === k)
  const sum = l => l.reduce((a, i) => a + Number(i.price || 0), 0)
  const rated = done.filter(i => i.score), counts = {}
  done.forEach(i => i.type && (counts[i.type] = (counts[i.type] || 0) + 1))
  const data = [['Gastado fuera', fmt(sum(of('place'))) + ' €'], ['Gastado en casa', fmt(sum(of('home'))) + ' €'],
    ['Comidas registradas', done.length], ['Nota media', rated.length ? fmt(rated.reduce((a, i) => a + +i.score, 0) / rated.length) : '–'],
    ['Lo que más repetimos', Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || '–']]
  return <div className="space-y-6">
    <dl className="card divide-y divide-sand">{data.map(([k, v]) => <div key={k} className="flex items-baseline justify-between p-4"><dt>{k}</dt><dd className="font-serif text-3xl font-bold">{v}</dd></div>)}</dl>
    {[['place','Cinco mejores sitios'], ['home','Cinco mejores comidas caseras']].map(([k, title]) => <section key={k}>
      <h2 className="mb-2 text-2xl">{title}</h2>
      <ol className="card list-inside list-decimal p-4">{of(k).filter(i => i.score).sort((a, b) => b.score - a.score).slice(0, 5)
        .map(i => <li key={i.id} className="py-1">{i.name} <b className="float-right text-clay">★ {fmt(i.score)}</b></li>)}</ol></section>)}
  </div>
}

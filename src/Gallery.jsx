import { useEffect, useRef, useState } from 'react'

export default function Gallery({ photos, name }) {
  const [index, setIndex] = useState(0), [open, setOpen] = useState(false)
  const start = useRef(null)
  const total = photos.length, current = index % total
  const move = step => setIndex(i => (i % total + step + total) % total)

  useEffect(() => {
    if (!open) return
    const key = e => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'ArrowRight') move(1)
    }
    addEventListener('keydown', key)
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', key); document.body.style.overflow = '' }
  }, [open, total])

  const swipe = {
    onTouchStart: e => { start.current = e.touches.length === 1 ? e.touches[0].clientX : null },
    onTouchEnd: e => {
      if (start.current == null) return
      const dx = e.changedTouches[0].clientX - start.current
      if (Math.abs(dx) > 40 && total > 1) move(dx < 0 ? 1 : -1)
    }
  }
  const arrows = style => total > 1 && [[-1,'‹','Foto anterior','left-2'], [1,'›','Foto siguiente','right-2']].map(([step, sign, label, side]) =>
    <button type="button" key={step} aria-label={label} onClick={e => { e.stopPropagation(); move(step) }}
      className={`absolute top-1/2 -translate-y-1/2 h-11 w-11 rounded-full text-3xl leading-none ${style} ${side}`}>{sign}</button>)

  return <div>
    <div className="relative" {...swipe}>
      <button type="button" className="block w-full" aria-label="Ampliar foto" onClick={() => setOpen(true)}>
        <img src={photos[current]} alt={name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
      </button>
      {arrows('bg-card/80')}
    </div>
    {total > 1 && <div className="flex gap-2 overflow-x-auto px-3 pt-2">
      {photos.map((url, k) => k !== current && <button type="button" key={url} aria-label={`Ver foto ${k + 1}`} onClick={() => setIndex(k)} className="shrink-0">
        <img src={url} alt="" loading="lazy" className="h-14 w-14 rounded border border-sand object-cover" />
      </button>)}
    </div>}
    {open && <div role="dialog" aria-modal="true" aria-label={name} onClick={() => setOpen(false)} {...swipe}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95">
      <img src={photos[current]} alt={name} onClick={e => e.stopPropagation()} className="max-h-full max-w-full object-contain" />
      {arrows('bg-white/20 text-white')}
      <button type="button" aria-label="Cerrar" onClick={() => setOpen(false)}
        className="absolute right-3 top-[calc(env(safe-area-inset-top)+0.75rem)] h-11 w-11 rounded-full bg-white/20 text-3xl leading-none text-white">×</button>
    </div>}
  </div>
}

import { useEffect, useRef } from 'react'
import L from 'leaflet'
export default function MapView({ items = [], point, onPick, className = 'h-[65vh]' }) {
  const el = useRef(), map = useRef(), layer = useRef(), pick = useRef(onPick)
  pick.current = onPick
  useEffect(() => {
    map.current = L.map(el.current).setView([40.4168, -3.7038], 12)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map.current)
    layer.current = L.layerGroup().addTo(map.current)
    map.current.on('click', e => pick.current?.({ lat: e.latlng.lat, lng: e.latlng.lng }))
    return () => map.current.remove()
  }, [])
  useEffect(() => {
    layer.current.clearLayers()
    const pts = point?.lat != null ? [point] : items.filter(i => i.lat != null && i.lng != null)
    pts.forEach(i => {
      const m = L.circleMarker([i.lat, i.lng], { radius: 9, color: '#FFFDF9', weight: 2, fillOpacity: 1,
        fillColor: i.kind === 'wish' ? '#6B7A5E' : '#9E4A3E' }).addTo(layer.current)
      if (!i.name || onPick) return
      const box = document.createElement('div')
      const add = (tag, props) => box.appendChild(Object.assign(document.createElement(tag), props))
      if (i.photos?.[0]) add('img', { src: i.photos[0], alt: '', width: 180 })
      add('h3', { textContent: i.name })
      add('p', { textContent: i.score ? `★ ${Number(i.score).toFixed(1)}` : 'Pendiente' })
      add('a', { textContent: 'Abrir en Google Maps', target: '_blank', rel: 'noreferrer',
        href: /^https?:/.test(i.maps_url) ? i.maps_url : `https://www.google.com/maps?q=${i.lat},${i.lng}` })
      m.bindPopup(box)
    })
    if (pts.length) map.current.fitBounds(pts.map(p => [p.lat, p.lng]), { maxZoom: 15, padding: [30, 30] })
  }, [items, point?.lat, point?.lng])
  return <div ref={el} className={`card isolate ${className}`} />
}

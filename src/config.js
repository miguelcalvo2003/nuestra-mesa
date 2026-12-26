export const PEOPLE = { a: 'Marciano', b: 'Marciana' }
export const MOMENTS = ['Desayuno','Almuerzo','Comida','Merienda','Cena','Aperitivo']
export const TYPES = ['Italiana','Japonesa','China','Coreana','Mexicana','Americana','Española','Libanesa','Turca','Griega','Tapas','Casera','Dulce','Otra']
const FLAGS = { Italiana:'🇮🇹', Japonesa:'🇯🇵', China:'🇨🇳', Coreana:'🇰🇷', Mexicana:'🇲🇽', Americana:'🇺🇸', Española:'🇪🇸', Libanesa:'🇱🇧', Turca:'🇹🇷', Griega:'🇬🇷' }
export const typeLabel = t => FLAGS[t] || t
export const CRITERIA = {
  place: ['Sabor','Cantidad','Calidad-precio','Ambiente/Servicio'],
  home: ['Sabor','Precio','Dificultad/Tiempo']
}
export const TAGS = [
  { key: 'delivery', label: 'Delivery' },
  { key: 'edenred', label: 'Edenred', logo: '/edenred.png' },
  { key: 'thefork', label: 'TheFork', logo: '/thefork.png' },
  { key: 'tgtg', label: 'Too Good To Go', logo: '/toogoodtogo.png' }
]

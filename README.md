# Nuestra mesa

## Estructura
    diario/
    ├─ index.html, package.json, vite.config.js, .env.example, .gitignore
    ├─ supabase.sql
    ├─ public/  manifest.webmanifest, sw.js, icon-192.png, icon-512.png
    └─ src/     main.jsx, App.jsx, EntryForm.jsx, MapView.jsx, Stats.jsx,
                Stars.jsx, lib.js, config.js (nombres), index.css

## 1. Supabase
1. Crea un proyecto gratuito en supabase.com.
2. En SQL Editor, pega supabase.sql, cambia CAMBIA-ESTE-PIN y pulsa Run (una sola vez).
   Usa una contraseña larga sin tildes ni eñes: un PIN de 4 cifras se puede adivinar probando.
3. Copia la URL del proyecto y la clave pública (anon o publishable). Nunca la service_role.

Para cambiar el PIN: update private.secret set pin = 'nuevo' where true;

## 2. En tu ordenador (Node 20 o superior)
    cp .env.example .env     # rellena URL y clave
    npm install
    npm run dev

## 3. Vercel
1. Sube la carpeta a un repositorio de GitHub (.env queda fuera).
2. En Vercel: Add New > Project, importa el repositorio (detecta Vite).
3. Añade VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en Environment Variables y pulsa Deploy.

## 4. En el móvil
iPhone: Safari > Compartir > Añadir a pantalla de inicio.
Android: Chrome > menú > Instalar aplicación.

## Notas
- Las coordenadas se extraen de enlaces largos de Google Maps. Con enlaces cortos
  (maps.app.goo.gl), toca el punto en el mapa.
- Cualquiera con el enlace puede ver todo, fotos incluidas.
- La app necesita conexión; no guarda el diario para usarlo sin internet.

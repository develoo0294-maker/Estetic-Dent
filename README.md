# Clínica Dental Estetic Dent Sede Ventanilla

## Local (Node 20 o superior)
    npm install
    cp .env.example .env.local
    npm run dev

## Supabase
1. Crea un proyecto y ejecuta `supabase/migrations/001_init.sql` en SQL Editor (una sola vez).
2. Copia URL, anon key y service role key (Project Settings → API) a `.env.local`.
3. Agrega especialistas reales en `dentists` (`photo_url` = URL de la foto). Sin filas, la web muestra marcadores.
4. Aprueba reseñas reales con `is_approved = true`.
5. Las citas entran como `pending` en `appointments`; confírmalas o cancélalas desde Table Editor.

## GitHub
    git init
    git add .
    git commit -m "Web Estetic Dent Ventanilla"
    git branch -M main
    git remote add origin https://github.com/TU_USUARIO/estetic-dent.git
    git push -u origin main

## Vercel
Add New → Project → importa el repositorio (detecta Next.js). En Environment Variables agrega las cuatro de `.env.example` y despliega. Si cambias una variable, vuelve a desplegar. `SUPABASE_SERVICE_ROLE_KEY` nunca lleva el prefijo `NEXT_PUBLIC_`.

## Antes de publicar
- Verifica textos de tratamientos y "Por qué Estetic Dent" con la clínica.
- El formulario no limita solicitudes repetidas: activa una regla de rate limit en Vercel Firewall para `/api/appointments`.
- Publica un aviso de privacidad (Ley 29733).

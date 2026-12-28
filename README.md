# MiDardo.com

Guía especializada en español sobre el mundo de los dardos para principiantes, aficionados y jugadores competitivos de España y Latinoamérica. Incluye **portada cinematográfica Scroll-Film estilo Ravel**, **Marcador Digital Interactivo (301, 501 Double Out con asistente de cierres desde 170 y Cricket / Cut-Throat)**, **Recomendador de Dardos y Dianas** según peso, material, experiencia y tipo de diana, arquitectura SEO de **300 artículos verificados (0% canibalización)**, bóveda ISR en Vercel (`revalidate = 86400`), **Amazon Afiliados** y **Chat IA en español**.

## Arquitectura y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Vercel ISR (`revalidate = 86400`, `$0 USD`).
- **Home Cinemática Scroll-Film (Estilo Ravel adaptado a Dardos):** Tipografía `Hanken Grotesk` (`600` y `900`), paleta `--ink: #100d0c`, `--paper: #ece0d8`, `--red: #c8101a`, `--cobalt: #0a2a9c`, `--ochre: #7a4a00`, escenario `700svh` con captura `requestVideoFrameCallback` y curva Hermite monótona, 5 overlays deslizantes en español, riel derecho con diana en rotación y trazo SVG rojo autodibujado hacia las modalidades de Punta de Acero y Diana Electrónica.
- **Herramientas Interactivas Nativas:**
  - **Marcador Digital (`/marcador/` y Home):** 301, 501 (Double Out / Straight Out, detector de *Bust*, tabla matemática de *checkouts* en vivo y *3-Dart Average*) y Cricket estándar / Cut-Throat hasta 4 jugadores.
  - **Recomendador de Dardos (`/recomendador/` y Home):** Filtra por tipo de diana, nivel de experiencia, material del barril, rango de peso y presupuesto entre 24 modelos reales de Winmau, Target, Red Dragon, Harrows, Unicorn, Gran Board, Karella, Viper y Cuesoul.
- **300 Artículos Únicos Verificados (0% Canibalización):**
  - **160 artículos transaccionales** (`70` análisis de modelo individual, `34` guías por tipo/peso/presupuesto, `24` comparativas VS, `18` rankings pilares y `14` guías de marca en Amazon), mínimo estricto **1,100 palabras**.
  - **140 artículos informativos** basados en tendencias de **Google Trends** en español (medidas 1,73 m / 2,37 m, reglas 501/301/Cricket y 20+ modalidades, cierres 170 y números *bogey*, biomecánica, materiales y fenómeno PDC / Luke Littler), mínimo estricto **850 palabras** y **0 imágenes**.
  - **Exactamente 20 fotografías realistas `.webp < 100 KB`** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`) exclusivamente en 20 artículos transaccionales destacados del Día 1, exhibidos en la galería visual de la Home.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0`):** **60 artículos activos el Día 1 (20%)** repartidos en los 8 clusters + **240 artículos en bóveda (80%)** liberados automáticamente a **2 artículos diarios (60/mes = 20% mensual)** durante 120 días en orden Round-Robin anti-canibalización, con soporte `VAULT_PAUSE_UNTIL`.
- **Monetización y Chat IA:** Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`) con geolocalización y `rel="nofollow sponsored"`, Google AdSense Auto Ads (`ca-pub-1070738569472471`) + `public/ads.txt`, y Chat IA en español (`gpt-4o-mini`) conectado a Supabase (`midardo-chat`) con estadísticas en `charlielingan.com/admin`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/manage_vault.mjs status` — Estado en tiempo real de la bóveda ISR y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente artículos de la bóveda
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización del mapa de 300 artículos
- `node scripts/rebuild-article-index.mjs` — Reconstruir índice ligero `data/article-index.json` y conteos de palabras
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión, clichés IA y enlaces de los 300 artículos
- `node scripts/audit-site.mjs` — Auditoría integral de archivos, 20 imágenes WebP `< 100 KB`, legal y propietario
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope estricto de 20

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Perú · `info@charlielingan.com`).

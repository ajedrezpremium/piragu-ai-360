# PIRAGU AI 360

> Plataforma agéntica de innovación para la **Federación Galega de Piragüismo** (@fegapiraguismo) y el programa **Business Factory Sport (BFSport)**.  
> **Demo v2.0** — Next.js 14 + Supabase + Vercel + motor LLM multi-proveedor con fallback gratuito.

![Stack](https://img.shields.io/badge/Next.js-14-black) ![Supabase](https://img.shields.io/badge/Supabase-ready-3ECF8E) ![Vercel](https://img.shields.io/badge/Vercel-ready-black) ![Version](https://img.shields.io/badge/demo-v2.0-0ea5e9) ![License](https://img.shields.io/badge/license-MIT-blue)

Producción: [https://piragu-ai-360.vercel.app](https://piragu-ai-360.vercel.app)

## Novedades de la versión 2.0

- **PIRAGU AI 2.0 (agente más inteligente)** — prompts v2.0, router de intención ampliado, base RAG con bloques de directorio/galería/balizas y **contexto operativo V2 en vivo**: cuando la consulta lo requiere, el agente recibe las entidades del directorio, el estado de las balizas, las zonas peligrosas y la evaluación de riesgo calculada con Haversine. Todo ello sin exponer claves ni datos personales.
- **Directorio `/directorio`** — **40 entidades** (federaciones, organismos, clubes, escuelas e instituciones) de Galicia, España e internacional, con búsqueda, filtros por ámbito/tipo/verificadas, estadísticas, descripciones GL/ES/EN, etiquetas y enlaces de contacto. Distingue fichas verificadas de fichas orientativas demo.
- **Galería `/galeria`** — **12 ilustraciones SVG locales** en 6 categorías (sprint, kayak de mar, naturaleza, slalom, clubes y escuelas, eventos), con filtros, visor ampliado accesible (teclado `←` `→` `Esc`, cierre por fondo, bloqueo de scroll) y textos alternativos GL/ES/EN.
- **Balizas GPS `/balizas`** — seguimiento de **10 balizas** por actividad (adestramento, ocio, competición) y estado (normal, atención, SOS, sin señal), mapa esquemático de Galicia con **6 zonas peligrosas** (viento, oleaje, corriente, rocas, reserva, tráfico), movimiento simulado cada 4 s, panel de detalle con batería/última señal/rumbo/velocidad, evaluación de riesgo, recomendaciones por zona, SOS simulado y comprobación de **«Mi posición»** con geolocalización del navegador procesada solo en local.
- **Turismo y acceso a la práctica `/turismo` (actualizado en V2.0)** — oferta actualizada de **clubes, escuelas y operadores** (16 operadores: 7 clubes, 6 escuelas y 3 empresas de turismo activo) con **20 ofertas** en 5 zonas: **11 experiencias puntuales para visitantes** (rutas guiadas, travesías, alquiler, grupos, salidas al atardecer) y **9 programas de práctica regular para residentes** (cursos mensuales, entrenamiento continuado, bonos y sesiones inclusivas). Incluye pestañas visitantes/residentes, filtros por zona/categoría/nivel/operador, ficha de cada operador y **reserva rápida** en un paso (fecha, turno, plazas, nombre y teléfono) con referencia, precio estimado y lista «Mis reservas» guardada en el navegador (demo local; en producción Supabase `tourism_bookings`).
- **Calidad y operación** — landing y dashboard integran los módulos V2, esquema Supabase ampliado, batería de **50 preguntas** reproducible y esta documentación.

## Módulos V1 (siguen operativos)

- **Landing ejecutiva** con estado en vivo de rías/embalses, selector de perfil y acceso a todos los módulos.
- **Dashboard unificado** con KPIs en tiempo real y nuevos accesos V2.
- **Widget flotante "PIRAGU AI"** (esquina inferior derecha, en todas las páginas) con selector de departamento y acciones rápidas.
- **5 módulos funcionales** con datos mock realistas del piragüismo gallego:
  - `/rendimiento` — Análise técnica do rendemento (vídeo/GPX, métricas de palada, feedback IA)
  - `/clubes` — Xestión dixital de entidades náuticas (licencias, cuotas, regatas, comunicados)
  - `/seguridad` — Seguridade e control na auga (embarcaciones en agua, check-in/out, alertas, SOS)
  - `/inventario` — Inventario e xestión do material (catálogo, estados, QR, incidencias)
  - `/turismo` — Acceso á práctica e turismo náutico V2.0 (oferta de clubes, escuelas y operadores; visitantes vs residentes; reserva rápida; «Mis reservas»)
- **Idiomas** GL / ES / EN, tema claro/oscuro y diseño responsive.
- **Supabase** listo para Auth, PostgreSQL y Storage (esquema SQL incluido; opcional).

## Arquitectura del motor LLM (fallback)

El endpoint `POST /api/piragu-agent` usa un motor multi-proveedor (`lib/llm/engine.ts`) que:

1. Detecta qué proveedores tienen clave configurada.
2. Prueba en orden de prioridad: **Groq** (rápido, free) → **OpenRouter** (modelos `:free`) → **Gemini** (free) → **Grok**.
3. Dentro de cada proveedor alterna varios modelos gratuitos por disponibilidad; si uno falla (rate limit, error, timeout) pasa al siguiente modelo o proveedor.
4. Si no hay ninguna clave o todos fallan, responde en **modo demo** con respuestas contextuales basadas en el megaprompt, el RAG local y los datos mock (incluidos directorio, galería y balizas).

Todos los proveedores se consumen vía API compatible con OpenAI (`chat/completions`), lo que mantiene el motor simple y uniforme.

Respuesta de `POST /api/piragu-agent`:

```json
{
  "ok": true,
  "reply": "…",
  "agent": { "id": "orchestrator", "name": "PIRAGU AI", "department": "Orquestador Central" },
  "routedTo": "orchestrator",
  "provider": "groq",
  "model": "openai/gpt-oss-120b",
  "latencyMs": 950,
  "mode": "live",
  "version": "2.0.0",
  "tried": ["groq:openai/gpt-oss-120b"],
  "rag": { "chunks": [{ "id": "directorio-v2", "title": "Directorio V2.0 de entidades de piragüismo" }] },
  "contextV2": ["directorio"]
}
```

`GET /api/piragu-agent` devuelve el estado del motor (`version: "2.0.0"`, proveedores configurados, agentes y capacidades V2).

## Arranque rápido

```bash
# 1. Instalar dependencias
npm install

# 2. (Opcional) Configurar variables de entorno
cp .env.example .env.local
# Edita .env.local con tus claves (basta con UNA clave LLM para IA real)

# 3. Levantar en desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Comprobación de tipos y build de producción:

```bash
npm run typecheck
npm run build
```

## Variables de entorno

Ver [`.env.example`](.env.example). Mínimo recomendado para IA real:

- `GROQ_API_KEY` — gratuita en [console.groq.com](https://console.groq.com)

Otras claves opcionales (fallback): `OPENROUTER_API_KEY`, `GEMINI_API_KEY`, `GROK_API_KEY`. Se puede forzar un modelo con `GROQ_MODEL`, `OPENROUTER_MODEL`, `GEMINI_MODEL`, `GROK_MODEL` o una lista con `*_MODELS`.

Para Supabase (persistencia real):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

> Ninguna clave debe prefijarse con `NEXT_PUBLIC_` salvo las de Supabase. Las claves LLM solo se usan en el servidor (`/api/piragu-agent`).

## Supabase (opcional)

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Ejecuta el SQL de [`supabase/schema.sql`](supabase/schema.sql) en el SQL Editor.
3. Copia URL y anon key a `.env.local`.

El esquema v2.0 incluye las tablas V1 (`profiles`, `clubs`, `licenses`, `fleet_items`, `fleet_incidents`, `water_checkins`, `training_sessions`, `tour_routes`, `tour_bookings`, `agent_messages`) y las nuevas tablas V2:

- `directory_entities` — fichas del directorio (tipo, ámbito, ciudad, país, descripciones GL/ES/EN, web, email, teléfono, `verified`, `tags`).
- `directory_suggestions` — propuestas de alta o corrección de entidades.
- `gallery_items` — metadatos localizados de las ilustraciones.
- `hazard_zones` — zonas peligrosas (tipo, nivel, centro, radio km, recomendaciones GL/ES/EN).
- `gps_beacons` — balizas por embarcación (actividad, estado, última posición, rumbo, velocidad, batería, última señal).
- `beacon_positions` — histórico de telemetría por baliza.
- `beacon_alerts` — alertas de proximidad/intrusión en zonas peligrosas y eventos SOS.
- `tourism_operators` — clubes, escuelas y operadores de turismo activo con zona, contacto y verificación.
- `tourism_offers` — oferta puntual (visitantes) y regular (residentes): categoría, nivel, duración, frecuencia, precio/unidad, horarios, plazas y etiquetas.
- `tourism_bookings` — reservas rápidas y solicitudes de plaza (referencia, oferta, operador, fecha, turno, plazas, total estimado, contacto, estado).

La demo funciona sin Supabase usando datos estáticos/listos para migrar (`lib/data/directorio.ts`, `lib/data/galeria.ts`, `lib/data/balizas.ts`, `lib/data/turismo.ts`).

## Privacidad y seguridad

- La comprobación **«Mi posición»** de `/balizas` usa la API `geolocation` del navegador y calcula la distancia a las zonas peligrosas **en el cliente**; las coordenadas no se envían ni se almacenan.
- Las posiciones de las balizas, la meteorología y el botón SOS son **simulados** en la demo. En una emergencia real: **112** / Salvamento Marítimo **900 202 202**.
- Las fichas del directorio y del módulo de turismo marcadas como orientativas son ejemplos demo; las verificadas apuntan a canales oficiales de referencia.
- En `/turismo`, **«Mis reservas»** se guarda solo en `localStorage` del navegador (no se envía a ningún servidor en la demo). Los correos de operadores usan el dominio reservado `example` y no son direcciones reales.

## Batería de 50 preguntas

`scripts/battery-50.mjs` lanza 50 preguntas (técnicas, comerciales, administrativas y de piragüismo) contra el endpoint del agente y verifica palabras clave/conceptos esperados en cada respuesta. Registra `mode`, `provider`, `model`, `latencyMs` y el resultado de cada comprobación.

```bash
# Contra producción (por defecto https://piragu-ai-360.vercel.app)
npm run battery

# Contra otra URL (p. ej. local)
node scripts/battery-50.mjs --url http://localhost:3000 --out docs/battery-50-local.json --md docs/battery-50-local.md
```

Salida:

- `docs/battery-50-results.json` — resultado completo por pregunta (modo, proveedor, modelo, latencia, checks, extracto de respuesta).
- `docs/battery-50-report.md` — informe legible con métricas agregadas y fallos.

Opciones: `--url <base>`, `--out <json>`, `--md <markdown>`, `--only <id,id>`, `--concurrency <n>`, `--timeout <ms>`.

## Despliegue en Vercel

1. Sube el repo a GitHub (`main`).
2. Importa el proyecto en [vercel.com](https://vercel.com).
3. Añade las variables de entorno (al menos una `*_API_KEY` para IA real).
4. Deploy.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

## Estructura

```
app/
  page.tsx                   # Landing ejecutiva (V2.0)
  dashboard/                 # Dashboard unificado
  rendimiento/               # Módulo 1 · Rendimiento
  clubes/                    # Módulo 2 · Clubes
  seguridad/                 # Módulo 3 · Seguridad
  inventario/                # Módulo 4 · Inventario
  turismo/                   # Módulo 5 · Turismo y acceso a la práctica (V2.0)
  directorio/                # V2.0 · Directorio de 40 entidades
  galeria/                   # V2.0 · Galería de 12 ilustraciones
  balizas/                   # V2.0 · Balizas GPS y zonas peligrosas
  api/piragu-agent/route.ts  # Endpoint del agente (RAG + contexto V2)
components/
  PiraguFloatingAgent.tsx    # Widget flotante PIRAGU AI
  Navbar.tsx                 # Navegación GL/ES/EN con módulos V2
lib/
  agents/prompts.ts          # Megaprompt v2.0 + 5 subagentes + router
  agents/v2-context.ts       # Contexto operativo V2 (directorio, balizas, galería, turismo)
  llm/engine.ts              # Motor LLM multi-proveedor con fallback
  rag/piraguismo.ts          # Base de conocimiento local (V1 + bloques V2)
  data/mock.ts               # Datos mock V1
  data/directorio.ts         # Directorio V2 (40 entidades)
  data/galeria.ts            # Galería V2 (12 ilustraciones)
  data/balizas.ts            # Balizas GPS, zonas peligrosas y Haversine
  data/turismo.ts            # Turismo V2 (16 operadores, 20 ofertas puntuales/regulares)
public/galeria/              # 12 ilustraciones SVG locales
scripts/
  battery-50.mjs             # Batería de 50 preguntas
docs/
  battery-50-report.md       # Informe de la última ejecución
  battery-50-results.json    # Resultados detallados
supabase/
  schema.sql                 # Esquema de base de datos (V1 + V2)
```

## Licencia

MIT — Demo v2.0 construida para Fegapiraguismo / BFSport. Créditos: **CHESS AI AGENCY**.

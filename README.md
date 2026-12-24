# PIRAGU AI 360

> Plataforma agéntica de innovación para la **Federación Galega de Piragüismo** (@fegapiraguismo) y el programa **Business Factory Sport (BFSport)**.
> **v3.0 (bloque 1)** — Next.js 16 + React 19 + Supabase + Vercel + motor LLM multi-proveedor con fallback gratuito.

![Stack](https://img.shields.io/badge/Next.js-14-black) ![Supabase](https://img.shields.io/badge/Supabase-ready-3ECF8E) ![Vercel](https://img.shields.io/badge/Vercel-ready-black) ![Version](https://img.shields.io/badge/release-v3.0-0ea5e9) ![License](https://img.shields.io/badge/license-MIT-blue)

Producción: [https://piragu-ai-360.vercel.app](https://piragu-ai-360.vercel.app)

## Novedades de la versión 3.0

Las 5 mejoras del plan (`PLAN_5_MEJORAS.md`), implementadas y verificadas con tests unitarios, E2E y comprobaciones manuales contra Supabase real:

1. **Seguridad náutica real** — IPS (`*` / `**` / `***`) por zona con meteorología real de Open-Meteo (forecast + marine), reglas de incompleto que nunca bajan de `**` en bocas/corrientes, anulaciones manuales del guardián con motivo y caducidad (máx. 6 h), check-in/check-out persistidos con token de cierre, aviso de retraso y flujo SOS en dos pasos con protocolo 112 / Salvamento 900 202 202.
2. **Supabase productivo** — migración versionada con las tablas V2 que faltaban, tablas nuevas de check-in/out, SOS, anulaciones IPS y analítica, roles (`deportista`, `entrenador`, `club_admin`, `operador`, `federacion`, `admin`, `turista`), RLS por club/operador, login con enlace mágico (`/login` + `/auth/callback`), reservas reales en servidor con cancelación por token y pago opcional con Stripe Checkout + webhook firmado.
3. **Agente IA live-first, acotado y transparente** — validación Zod estricta (mensaje ≤ 2 000 caracteres, historial ≤ 10 mensajes, solo roles `user`/`assistant`), rate limit por IP (memoria + Upstash opcional), límite diario, presupuesto de proveedor, `AGENT_DISABLED` como kill switch, salida sanitizada, logs estructurados sin PII y aviso visible de IA en el widget.
4. **PWA offline para el agua** — manifest instalable, iconos 192/512/maskable, service worker propio (network-first en navegación con fallback a `/offline`, cache-first en assets, **nunca** cachea `/api/*`), banner de sin conexión, botón «Instalar app» y cola offline para check-in/out con sincronización al volver la red.
5. **Calidad, blindaje y SEO** — CI en GitHub Actions, 50 tests unitarios (Vitest), 16 flujos E2E funcionales y 13 auditorías de accesibilidad WCAG 2.2 AA con axe (Playwright), CSP con nonce por petición vía `middleware.ts` (sin `'unsafe-inline'` en scripts), cabeceras de seguridad también en local, `sitemap.ts`, `robots.ts`, Open Graph/Twitter, JSON-LD con nonce, enlace de salto y `main` accesible, analítica propia agregada y sin cookies (`/api/analytics`).

## Seguridad náutica (`/seguridad`)

- **IPS (Índice de Peligrosidad de Salida)** — 12 zonas: Costa da Morte–Muxía, Touriñán, Fisterra, Bocana de la Ría de Vigo–Cíes, Ría de Arousa–bateas, Ría de Vigo, Ría de Pontevedra, Aldán, Miño–Tui, Miño–presa, Ribeira Sacra y Verducido. El nivel es `máximo(meteo, peligros intrínsecos de la zona, anulación manual)`.
- **Meteorología real** — [Open-Meteo](https://open-meteo.com) (forecast + marine, sin clave). Si falla una variable, la zona se marca **incompleto** con el dato que falta; en bocas/corrientes nunca se muestra por debajo de `**` con datos incompletos. Los valores cacheados nunca se presentan como «en directo»: la UI muestra hora de cálculo y fuente. Los avisos oficiales de AEMET se integran vía [Meteoalarm](https://meteoalarm.org) (feed pública, sin clave) y se aplican como factor del IPS cuando afectan a la zona; si el feed no responde se indica que no están disponibles. MeteoGalicia y Puertos del Estado están pendientes.
- **Anulaciones manuales** — `POST /api/safety/overrides` con token de guardián (`SAFETY_OVERRIDE_TOKEN`), motivo obligatorio y caducidad máxima 6 h. Sin token configurado el endpoint queda desactivado.
- **Check-in / check-out** — `POST /api/checkins` registra deportista, embarcación, tipo, zona, hora de salida, regreso estimado y contacto en tierra (opcional). Devuelve un `closeToken` de un solo uso que **solo** se guarda en el dispositivo; el listado público nunca expone token ni contacto de emergencia. El estado pasa a `retraso` si se supera la hora estimada y a `regresado` al cerrar. Funciona sin conexión gracias a la cola offline.
- **SOS** — confirmación en dos pasos, geolocalización opcional, registro del evento en servidor y protocolo visible (llamar al **112**, Salvamento Marítimo **900 202 202**). La copia es honesta: registrar el aviso **no** contacta automáticamente a Salvamento; hay que llamar al 112. Cancelación solo con el token del dispositivo.
- **IPS en contexto** — tablero completo en `/seguridad` y chip compacto en `/balizas` y `/turismo`, con ficha «¿Por qué este nivel?».

## Reservas y pagos (`/turismo`)

- Las reservas se crean con `POST /api/bookings` (validación Zod de oferta, fecha futura en Europe/Madrid, turno, plazas, nombre y teléfono), se persisten en Supabase (o memoria si no hay configuración) con referencia `TUR-V-…` / `TUR-R-…` y se pueden cancelar con `DELETE /api/bookings` usando el token de cancelación.
- **Pago opcional**: si `STRIPE_SECRET_KEY` es válida se crea una sesión de Stripe Checkout y la respuesta incluye `checkoutUrl`; el webhook `POST /api/payments/webhook` verifica la firma (`STRIPE_WEBHOOK_SECRET`) y marca la reserva como `confirmada` + `pagado`. Sin claves, la reserva queda como **solicitud** con `paymentStatus: "no_requerido"`.
- La página muestra la persistencia activa (Supabase o memoria) y el último IPS real.

## Agente IA (`POST /api/piragu-agent`)

Motor multi-proveedor (`lib/llm/engine.ts`): **Groq → OpenRouter → Gemini → Grok**, con varios modelos gratuitos por proveedor y modo demo honesto como respaldo.

- **Endurecimiento**: Zod estricto (cuerpo máximo, `message` ≤ 2 000, `history` ≤ 10 con roles `user`/`assistant`, sin campos extra), rate limit por IP (`AGENT_RATE_LIMIT_PER_MIN` = 20, `AGENT_RATE_LIMIT_PER_DAY` = 300; Upstash Redis si está configurado, memoria si no), `LLM_BUDGET_MS`, sanitización de salida Markdown y errores genéricos.
- **Kill switch**: `AGENT_DISABLED=true` ⇒ `503 agent_disabled` sin desplegar código.
- **Transparencia**: aviso visible en el widget («Asistente de IA…»), contador de caracteres, historial sin duplicar el mensaje actual, manejo de `429`/`Retry-After` y errores de red.
- **Observabilidad sin PII**: logs JSON con hash de IP, proveedor, modelo, latencia, modo y errores; nunca el texto de las consultas.
- `GET /api/piragu-agent` expone versión (`3.0.0`), proveedores configurados, hardening y capacidades.

## API pública

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/safety/ips` | IPS de las 12 zonas con meteo real y anulaciones activas (`Cache-Control: no-store`). |
| `GET` / `POST` | `/api/safety/overrides` | Lista activas / crea anulación (cabecera `x-admin-token`, motivo, caducidad ≤ 6 h). |
| `POST` | `/api/admin/seed` | Siembra idempotente del catálogo de `lib/data/*` en Supabase (cabecera `x-admin-token` = `ADMIN_TOKEN`). Devuelve recuento por tabla. |
| `GET` | `/api/panel` | KPIs agregados del panel de club/operador (salidas, reservas, SOS, balizas) sin PII, con persistencia (`supabase`/`memory`). |
| `GET` / `POST` / `PATCH` | `/api/checkins` | Listado público sin PII sensible / alta (201 + `closeToken`) / check-out con token. |
| `POST` / `PATCH` | `/api/sos` | Alta de aviso SOS (201 + protocolo) / cancelación con token. |
| `POST` / `DELETE` | `/api/bookings` | Crear solicitud de reserva / cancelar con token. |
| `POST` | `/api/payments/webhook` | Webhook Stripe firmado (503 si no está configurado). |
| `GET` / `POST` | `/api/piragu-agent` | Estado del agente / consulta validada y limitada. |
| `POST` | `/api/analytics` | Vista agregada por ruta (sin cookies ni PII). |

Todas las rutas API responden con `Cache-Control: no-store`, validan el cuerpo con Zod, limitan la tasa por IP y aplican límites de tamaño.

## PWA y offline

- `public/manifest.webmanifest` (`display: standalone`, theme color, iconos 192/512 + maskable) y `public/apple-touch-icon.png`.
- `public/sw.js` propio (sin dependencias): precachea el shell y `/offline`, navegación network-first → caché → `/offline`, assets cache-first con actualización en segundo plano, y **nunca** cachea `/api/*` ni peticiones no-GET.
- `components/PwaRegistrar.tsx`: registra el service worker, muestra banner sin conexión, ofrece «Instalar app» cuando el navegador lo permite y envía un ping agregado a `/api/analytics`.
- Cola offline (`lib/client/offline-queue.ts`) para check-in/out en `/seguridad`; se sincroniza al recuperar conexión o al recargar.
- Las páginas visitadas y `/offline` funcionan sin red; los datos cacheados siempre llevan sello de tiempo y nunca se muestran como en directo.

## Módulos V1 y V2 (siguen operativos)

- Landing ejecutiva, dashboard, widget flotante, idiomas GL/ES/EN, tema claro/oscuro, tamaño de letra y voz.
- `/rendimiento`, `/clubes`, `/seguridad`, `/inventario`, `/turismo`, `/directorio` (40 entidades), `/galeria` (12 ilustraciones), `/balizas` (10 balizas, 6 zonas peligrosas, «Mi posición» con geolocalización procesada en el cliente), `/login` y `/offline`.

## Arranque rápido

```bash
# 1. Instalar dependencias
npm install

# 2. (Opcional) Configurar variables de entorno
cp .env.example .env.local   # rellena Supabase, una clave LLM, etc.

# 3. Levantar en desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

```bash
npm run typecheck     # TypeScript estricto
npm run lint          # ESLint (next lint)
npm test              # Tests unitarios (Vitest): IPS, validación, seguridad
npm run build         # Build de producción
npm run test:e2e      # E2E (Playwright) contra build de producción en modo memoria
npm run battery       # Batería de 50 preguntas contra el agente (opcional)
node scripts/backup-supabase.mjs  # Backup lógico de Supabase a backups/ (ignorado por git)
```

Los E2E usan `playwright.config.ts`: arrancan `next start` en el puerto 3100 con `PIRAGU_FORCE_MEMORY=1`, sin tocar Supabase ni necesitar claves externas. La primera vez: `npx playwright install chromium`.

## Variables de entorno

Ver [`.env.example`](.env.example) con la lista completa y comentada. Resumen:

- **App/SEO**: `NEXT_PUBLIC_APP_URL` (canónica; `NEXT_PUBLIC_SITE_URL` como alternativa).
- **Supabase**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (solo servidor). En Supabase → Authentication → URL Configuration añade `/auth/callback` a las Redirect URLs.
- **Agente**: `GROQ_API_KEY`, `OPENROUTER_API_KEY`, `GEMINI_API_KEY`, `GROK_API_KEY` (opcionales, basta una), `AGENT_DISABLED`, `AGENT_RATE_LIMIT_PER_MIN`, `AGENT_RATE_LIMIT_PER_DAY`, `LLM_BUDGET_MS`.
- **Seguridad**: `SAFETY_OVERRIDE_TOKEN` (mín. 12 caracteres).
- **Rate limit distribuido (opcional)**: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`.
- **Pagos (opcional)**: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`.
- **Modo memoria (tests/CI)**: `PIRAGU_FORCE_MEMORY=1`.

> Ninguna clave secreta debe llevar el prefijo `NEXT_PUBLIC_`. Si tenías `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY` de la v2, bórrala de Vercel y de `.env.local` (el servidor la acepta como fallback, pero no debe estar expuesta en el cliente).

## Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Ejecuta [`supabase/schema.sql`](supabase/schema.sql) en el SQL Editor (incluye V1 + V2 + bloque v3.0), o aplica solo la migración nueva [`supabase/migrations/202612210000_v3_block1.sql`](supabase/migrations/202612210000_v3_block1.sql) si ya tenías las tablas V1. Es idempotente.
3. Copia URL, anon key y service role a `.env.local` / Vercel.
4. Configura las Redirect URLs de Auth (`/auth/callback`).

La migración v3 crea/actualiza: `directory_entities`, `directory_suggestions`, `gallery_items`, `hazard_zones`, `gps_beacons`, `beacon_positions`, `beacon_alerts`, `tourism_operators`, `tourism_offers`, `tourism_bookings`, `safety_sos_events`, `safety_overrides`, `page_views`; añade roles y helpers (`managed_club_id()`, `is_admin()`, alta automática de perfil sin auto-admin), RLS por club/operador, y deja las escrituras públicas (check-in/out, SOS, reservas, vistas, anulaciones) **solo** a través de las API routes del servidor con `service_role`. Sin Supabase configurado (o con `PIRAGU_FORCE_MEMORY=1`) las APIs usan un almacén en memoria etiquetado como `persistence: "memory"`.

## Calidad y CI

- **Unitarios (Vitest, 52 tests)**: `tests/unit/ips.test.ts` (niveles, incompleto, override, formato), `tests/unit/official-alerts.test.ts` (feed AEMET/Meteoalarm), `tests/unit/validation.test.ts` (esquemas Zod de agente, check-in, SOS, reserva, override), `tests/unit/security.test.ts` (sanitización, rate limit, validación de tokens), `tests/unit/admin.test.ts` (token de administración), `tests/unit/payments.test.ts` (configuración Stripe y firma HMAC del webhook).
- **E2E (Playwright, 16 tests)**: `tests/e2e/critical.spec.ts` cubre portada sin errores de consola + cabeceras + nonce CSP, PWA/manifest/SW/robots/sitemap, IPS real (12 zonas) con avisos oficiales, check-in/out y SOS con tokens, reservas (alta, cancelación, validaciones), hardening del agente, seed de administración, panel de KPIs, UI de `/seguridad`, UI de reserva en `/turismo`, widget del agente y flujo offline del service worker.
- **Accesibilidad (axe-core, 13 páginas)**: `tests/e2e/a11y.spec.ts` audita WCAG 2.2 AA (A/AA) en portada, seguridad, turismo, balizas, directorio, galería, contacto, login, offline, legal, privacidad, cookies y dashboard: 0 violaciones.
- **CI**: `.github/workflows/ci.yml` (Node 20): `npm ci`, typecheck, lint, tests unitarios, build, Chromium y E2E con `PIRAGU_FORCE_MEMORY=1`; sube artefactos si falla.
- **Seguridad**: ver `SECURITY.md` (fuera del repo, en la carpeta del proyecto). CSP con nonce por petición en `middleware.ts`, `Permissions-Policy` con `geolocation=(self)` (restaura «Mi posición» en `/balizas`), HSTS solo sobre HTTPS, y todas las cabeceras aplicadas también en local.
- **SEO/A11y**: `app/sitemap.ts` (páginas públicas, sin `/login` ni `/api`), `app/robots.ts`, metadatos y Open Graph/Twitter en `app/layout.tsx`, JSON-LD `Organization`/`WebSite` con nonce, enlace «Saltar al contenido», `main#main-content`.

## Despliegue en Vercel

1. Sube el repo a GitHub (`main`); la CI de `.github/workflows/ci.yml` debe estar en verde.
2. Importa el proyecto en [vercel.com](https://vercel.com).
3. Variables de entorno en Vercel (Production y Preview):
   - `NEXT_PUBLIC_APP_URL=https://piragu-ai-360.vercel.app`
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (marcada como sensible) — **elimina** `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY` si existe
   - `SAFETY_OVERRIDE_TOKEN` (mín. 12 caracteres, aleatorio)
   - Al menos una clave LLM (`GROQ_API_KEY` recomendada) y `AGENT_DISABLED=false`
   - Opcionales: `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`, `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_APP_URL` con el dominio real y Redirect URL `https://<dominio>/auth/callback` en Supabase
4. Deploy. En Vercel, el webhook de Stripe (si se activa) apunta a `https://<dominio>/api/payments/webhook`.
5. Verifica tras desplegar: cabeceras (`content-security-policy` con nonce, `permissions-policy` con `geolocation=(self)`), `/api/safety/ips` en directo, una reserva y un check-in reales, y el flujo offline en móvil.

## Estado y pendientes conocidos

- **Pagos**: el camino Stripe (checkout + webhook firmado) está implementado pero **no probado en vivo** con claves reales; sin claves opera como solicitud de reserva.
- **Auth**: login por enlace mágico implementado; el flujo completo de correo no se ha podido probar E2E sin acceso a un buzón.
- **Avisos oficiales**: el IPS usa Open-Meteo y avisos de AEMET vía Meteoalarm; integrar MeteoGalicia/Puertos del Estado requiere validación y condiciones de uso.
- **SOS**: registra el evento y muestra el protocolo; no envía SMS/correo a contactos ni a Salvamento (siempre llamar al 112). La notificación automática a operador en reservas y el envío de correos quedan para la fase de piloto.
- **Seed Supabase**: las páginas V2 siguen leyendo `lib/data/*`; las tablas `directory_*`, `gallery_items`, `hazard_zones`, `tourism_*` están listas para sembrarse en la fase de panel de club/operador.
- **PWA**: verificado en Chromium (E2E); falta prueba en iOS Safari y Android Chrome reales.
- **Seguridad**: pendientes MFA, DPA con proveedores, backups con restauración probada, Dependabot/gitleaks y asignación de responsables (`SECURITY.md`). La CSP mantiene `style-src 'unsafe-inline'` (estilos de Next/Tailwind) y `'unsafe-eval'` solo en desarrollo.

## Batería de 50 preguntas

`scripts/battery-50.mjs` lanza 50 preguntas contra el endpoint del agente y verifica palabras clave en cada respuesta. Salida en `docs/battery-50-results.json` y `docs/battery-50-report.md`.

```bash
npm run battery                                                  # contra producción
node scripts/battery-50.mjs --url http://localhost:3000 --out docs/battery-50-local.json --md docs/battery-50-local.md
```

Opciones: `--url <base>`, `--out <json>`, `--md <markdown>`, `--only <id,id>`, `--concurrency <n>`, `--timeout <ms>`.

## Estructura

```
app/
  page.tsx, dashboard/, rendimiento/, clubes/, seguridad/, inventario/,
  turismo/, directorio/, galeria/, balizas/, login/, auth/callback/, offline/
  api/safety/ips, safety/overrides, checkins, sos, bookings, payments/webhook,
      analytics, piragu-agent
  sitemap.ts, robots.ts, layout.tsx
components/
  IpsBoard.tsx, PiraguFloatingAgent.tsx, PwaRegistrar.tsx, Navbar.tsx, Footer.tsx, SettingsProvider.tsx
lib/
  safety/ (zones, ips, weather) · server/ (checkins, sos, bookings, overrides, payments, analytics, fallback-store)
  security/ (rate-limit, sanitize) · validation/schemas.ts · client/ (use-ips, offline-queue)
  llm/engine.ts · agents/ · rag/ · data/ (directorio, galeria, balizas, turismo, mock)
middleware.ts               # CSP con nonce + cabeceras + refresco de sesión Supabase
public/
  manifest.webmanifest, sw.js, icons/, apple-touch-icon.png, og-image.png, galeria/
scripts/
  generate-assets.ps1       # regenera iconos PWA y og-image.png
  battery-50.mjs
tests/
  unit/ (ips, validation, security) · e2e/critical.spec.ts
supabase/
  schema.sql                # V1 + V2 + bloque v3.0
  migrations/202612210000_v3_block1.sql
.github/workflows/ci.yml
```

## Licencia

MIT — v3.0 construida para Fegapiraguismo / BFSport. Créditos: **CHESS AI AGENCY**.

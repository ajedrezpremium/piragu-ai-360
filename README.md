# PIRAGU AI 360

> Plataforma agéntica oficial de innovación para la **Federación Galega de Piragüismo** (@fegapiraguismo) y el programa **Business Factory Sport (BFSport)**.  
> **Demo v1.0 (gratuita)** — Next.js 14 + Supabase + Vercel + Motor LLM multi-proveedor con fallback.

![Stack](https://img.shields.io/badge/Next.js-14-black) ![Supabase](https://img.shields.io/badge/Supabase-ready-3ECF8E) ![Vercel](https://img.shields.io/badge/Vercel-ready-black) ![License](https://img.shields.io/badge/license-MIT-blue)

## Qué incluye

- **Landing ejecutiva** con estado en vivo de rías/embalses, selector de perfil y acceso a los 5 módulos BFSport.
- **Dashboard unificado** con KPIs en tiempo real.
- **Widget flotante "PIRAGU AI"** (esquina inferior derecha, en todas las páginas) con selector de departamento y acciones rápidas.
- **5 módulos funcionales** con datos mock realistas del piragüismo gallego:
  - `/rendimiento` — Análise técnica do rendemento (vídeo/GPX, métricas de palada, feedback IA)
  - `/clubes` — Xestión dixital de entidades náuticas (licencias, cuotas, regatas, comunicados)
  - `/seguridad` — Seguridade e control na auga (embarcaciones en agua, check-in/out, alertas, SOS)
  - `/inventario` — Inventario e xestión do material (catálogo, estados, QR, incidencias)
  - `/turismo` — Acceso á práctica e turismo náutico (rutas, dificultad, mareas, reservas)
- **Motor LLM con fallback automático** (gratuito): Groq → Gemini → OpenRouter → Grok. Funciona en **modo demo** sin claves.
- **Supabase** listo para Auth, PostgreSQL y Storage (esquema SQL incluido).

## Arquitectura del motor LLM (fallback)

El endpoint `POST /api/piragu-agent` usa un motor multi-proveedor (`lib/llm/engine.ts`) que:

1. Detecta qué proveedores tienen clave configurada.
2. Prueba en orden de prioridad: **Groq** (rápido, free) → **Gemini** (free) → **OpenRouter** (modelos :free) → **Grok**.
3. Si un proveedor falla (rate limit, error, timeout), cae automáticamente al siguiente.
4. Si no hay ninguna clave, responde en **modo demo** con respuestas contextuales inteligentes basadas en el megaprompt y los datos mock.

Todos los proveedores se consumen vía API compatible con OpenAI (`chat/completions`), lo que mantiene el motor simple y uniforme.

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

## Variables de entorno

Ver [`.env.example`](.env.example). Mínimo recomendado para IA real:

- `GROQ_API_KEY` — gratuita en [console.groq.com](https://console.groq.com)

Para Supabase (persistencia real):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Supabase (opcional)

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Ejecuta el SQL de [`supabase/schema.sql`](supabase/schema.sql) en el SQL Editor.
3. Copia URL y anon key a `.env.local`.

La demo funciona sin Supabase usando datos mock realistas.

## Despliegue en Vercel

1. Sube el repo a GitHub.
2. Importa el proyecto en [vercel.com](https://vercel.com).
3. Añade las variables de entorno (al menos una `*_API_KEY` para IA real).
4. Deploy.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

## Estructura

```
app/
  page.tsx                 # Landing ejecutiva
  dashboard/               # Dashboard unificado
  rendimiento/             # Módulo 1
  clubes/                  # Módulo 2
  seguridad/               # Módulo 3
  inventario/              # Módulo 4
  turismo/                 # Módulo 5
  api/piragu-agent/route.ts  # Endpoint del agente (stream-ready)
components/
  PiraguFloatingAgent.tsx    # Widget flotante PIRAGU AI
lib/
  agents/prompts.ts        # Megaprompt + 5 subagentes + router
  llm/engine.ts            # Motor LLM multi-proveedor con fallback
  data/mock.ts             # Datos mock realistas
supabase/
  schema.sql               # Esquema de base de datos
```

## Licencia

MIT — Demo v1.0 construida para Fegapiraguismo / BFSport.

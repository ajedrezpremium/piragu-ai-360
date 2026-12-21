/* PIRAGU AI 360 · Service Worker v3.0
 *
 * Reglas de seguridad:
 *  - Las respuestas de /api/* NUNCA se guardan en caché (IPS, check-in, SOS,
 *    reservas y agente siempre van a la red para no mostrar datos antiguos
 *    como si fueran actuales).
 *  - Las páginas usan red primero y caen a la última copia cacheada o a /offline.
 *  - Los recursos estáticos con hash (_next/static, iconos, fuentes) usan caché primero.
 */

const VERSION = "piragu-v3-2026-12-21";
const STATIC_CACHE = `${VERSION}-static`;
const PAGES_CACHE = `${VERSION}-pages`;
const OFFLINE_URL = "/offline";

const PRECACHE = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/apple-touch-icon.png",
  "/favicon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      await Promise.allSettled(PRECACHE.map((url) => cache.add(new Request(url, { cache: "reload" }))));
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("piragu-") && key !== STATIC_CACHE && key !== PAGES_CACHE)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

function isCacheableAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/favicon.svg" ||
    url.pathname === "/apple-touch-icon.png" ||
    url.pathname === "/manifest.webmanifest" ||
    /\.(?:css|js|woff2?|png|jpg|jpeg|svg|webp|ico)$/.test(url.pathname)
  );
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Solo mismo origen; el resto (Supabase, etc.) va directo a la red.
  if (url.origin !== self.location.origin) return;

  // API y datos sensibles/en vivo: solo red, jamás caché.
  if (url.pathname.startsWith("/api/")) return;

  // Navegaciones (documentos HTML): red primero, luego caché, luego /offline.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const fresh = await fetch(request);
          if (fresh && fresh.ok && !url.pathname.startsWith("/offline")) {
            const cache = await caches.open(PAGES_CACHE);
            cache.put(request, fresh.clone()).catch(() => undefined);
          }
          return fresh;
        } catch {
          const cached = await caches.match(request, { ignoreSearch: true });
          if (cached) return cached;
          const offline = await caches.match(OFFLINE_URL);
          if (offline) return offline;
          return new Response(
            "<!doctype html><html lang='es'><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Sin conexión · PIRAGU AI 360</title><body style='margin:0;background:#0A192F;color:#F0F7FF;font-family:system-ui,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px;text-align:center'><div><h1>Sin conexión</h1><p>No hay red y esta página no está en caché.</p><p><a href='/'>Volver al inicio</a></p></div></body></html>",
            { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
          );
        }
      })()
    );
    return;
  }

  // Recursos estáticos: caché primero, red de respaldo.
  if (isCacheableAsset(url)) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        try {
          const fresh = await fetch(request);
          if (fresh && fresh.ok) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, fresh.clone()).catch(() => undefined);
          }
          return fresh;
        } catch {
          return cached || Response.error();
        }
      })()
    );
  }

  // Resto de peticiones same-origin (RSC, prefetch...): red directa.
});

import { NextRequest, NextResponse } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

const PROTECTED_FILE_RE =
  /^\/(?:_next\/static|_next\/image|favicon\.svg|icons\/|manifest\.webmanifest|sw\.js|og-image\.png|apple-touch-icon\.png|robots\.txt|sitemap\.xml)/;

function createNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function buildCsp(nonce: string, isDev: boolean): string {
  const scriptSrc = ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", isDev ? "'unsafe-eval'" : ""]
    .filter(Boolean)
    .join(" ");
  const connectSrc = ["'self'", "https://*.supabase.co", "wss://*.supabase.co", "https://openrouter.ai", "https://api.openrouter.ai", isDev ? "ws: wss:" : ""]
    .filter(Boolean)
    .join(" ");
  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://api.qrserver.com https://*.supabase.co",
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    "frame-src 'self' https://www.google.com https://www.google.es",
    "worker-src 'self'",
    "manifest-src 'self'",
    "media-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ];
  if (!isDev) directives.push("upgrade-insecure-requests");
  return directives.join("; ");
}

function applySecurityHeaders(response: NextResponse, csp: string, isHttps: boolean): void {
  const h = response.headers;
  h.set("Content-Security-Policy", csp);
  h.set("X-Content-Type-Options", "nosniff");
  h.set("Referrer-Policy", "strict-origin-when-cross-origin");
  h.set("X-Frame-Options", "SAMEORIGIN");
  h.set("Permissions-Policy", "camera=(), microphone=(self), geolocation=(self), payment=(self), fullscreen=(self)");
  h.set("Cross-Origin-Resource-Policy", "same-origin");
  if (isHttps) h.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
}

/**
 * Middleware v3.0:
 *  - CSP estricta con nonce por petición (Next.js lee el nonce de la cabecera CSP
 *    de la petición y lo aplica a sus scripts inline).
 *  - Refresco de la sesión de Supabase solo si hay cookie de sesión.
 *  - Cabeceras de seguridad también en local (no dependen solo de Vercel).
 */
const AUTH_REQUIRED_PATHS = ["/dashboard"];

function requiresAuth(pathname: string): boolean {
  return AUTH_REQUIRED_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PROTECTED_FILE_RE.test(pathname)) return NextResponse.next();

  const isDev = process.env.NODE_ENV !== "production";
  const nonce = createNonce();
  const csp = buildCsp(nonce, isDev);
  const isApi = pathname.startsWith("/api/");
  const proto = request.headers.get("x-forwarded-proto") || request.nextUrl.protocol.replace(":", "");
  const isHttps = proto === "https";

  const supabaseUrlForAuth = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonForAuth = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const authConfigured = Boolean(supabaseUrlForAuth && supabaseAnonForAuth);
  const hasAuthCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"));
  // Gate solo cuando la auth está configurada (producción real). En demo/memoria se mantiene abierto.
  if (!isApi && authConfigured && requiresAuth(pathname) && !hasAuthCookie) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    const redirect = NextResponse.redirect(loginUrl);
    applySecurityHeaders(redirect, csp, isHttps);
    return redirect;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  // Next.js solo aplica el nonce a sus scripts si la CSP viaja en la petición.
  if (!isApi) requestHeaders.set("Content-Security-Policy", csp);

  let response = NextResponse.next({ request: { headers: requestHeaders } });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!isApi && supabaseUrl && supabaseAnon && hasAuthCookie) {
    try {
      const supabase = createServerClient(supabaseUrl, supabaseAnon, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            requestHeaders.set(
              "cookie",
              request.cookies
                .getAll()
                .map((c) => `${c.name}=${c.value}`)
                .join("; ")
            );
            response = NextResponse.next({ request: { headers: requestHeaders } });
            cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          },
        },
      });
      await supabase.auth.getUser();
    } catch {
      // Un fallo de Supabase Auth nunca debe tumbar la página.
    }
  }

  applySecurityHeaders(response, csp, isHttps);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.svg|icons/|manifest\\.webmanifest|sw\\.js|og-image\\.png|apple-touch-icon\\.png|robots\\.txt|sitemap\\.xml).*)",
  ],
};

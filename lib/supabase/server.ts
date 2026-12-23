import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";
import { createServerClient as createSsrServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Cliente de servidor con service_role (SOLO servidor; nunca en componentes cliente).
 * Acepta el nombre nuevo SUPABASE_SERVICE_ROLE_KEY y, por compatibilidad con
 * entornos locales antiguos, el antiguo prefijado NEXT_PUBLIC_*.
 */
export function createServerClient(): SupabaseClient | null {
  // Test seam: permite forzar el almacén en memoria (tests E2E sin tocar Supabase).
  if (process.env.PIRAGU_FORCE_MEMORY === "1") return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createSupabaseClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function isSupabaseServerConfigured(): boolean {
  if (process.env.PIRAGU_FORCE_MEMORY === "1") return false;
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY)
  );
}

/**
 * Cliente de Supabase ligado a las cookies de la sesión (anon key + RLS).
 * Para Server Components, Route Handlers y Server Actions con usuario autenticado.
 */
export async function createAuthServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  const cookieStore = await cookies();
  return createSsrServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Llamado desde un Server Component: se ignora (el middleware refresca la sesión).
        }
      },
    },
  });
}

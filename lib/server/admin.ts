import { timingSafeEqual } from "crypto";

/** Comparación en tiempo constante de tokens de administración (nunca con ===). */
export function adminTokenMatches(expected: string | null | undefined, provided: string | null | undefined): boolean {
  if (!expected || !provided) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(provided);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** ADMIN_TOKEN se considera configurado solo si tiene 12 caracteres o más. */
export function configuredAdminToken(): string | null {
  const token = process.env.ADMIN_TOKEN || "";
  return token.length >= 12 ? token : null;
}

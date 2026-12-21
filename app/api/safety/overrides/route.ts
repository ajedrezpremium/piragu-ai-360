import { timingSafeEqual } from "crypto";
import { getSafetyZone } from "@/lib/safety/zones";
import { isValidOverrideWindow } from "@/lib/safety/ips";
import { overrideCreateSchema, firstIssue } from "@/lib/validation/schemas";
import { createOverride, listActiveOverrides } from "@/lib/server/overrides";
import { clientIpFromHeaders } from "@/lib/security/sanitize";
import { rateLimit } from "@/lib/security/rate-limit";
import { jsonError, jsonOk, rateLimitResponse, readJsonBody } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function adminTokenConfigured(): string | null {
  const token = process.env.SAFETY_OVERRIDE_TOKEN || process.env.ADMIN_TOKEN || "";
  // Un token de menos de 12 caracteres se considera no configurado (evita placeholders).
  return token.length >= 12 ? token : null;
}

function tokenMatches(expected: string, received: string | null): boolean {
  if (!received) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(received);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** GET: anulaciones activas (público, sin datos sensibles). */
export async function GET() {
  const overrides = await listActiveOverrides().catch(() => []);
  return jsonOk({ overrides });
}

/**
 * POST /api/safety/overrides · solo guardián de seguridad (cabecera x-admin-token).
 * Motivo obligatorio y caducidad máxima de 6 h.
 */
export async function POST(req: Request) {
  const ip = clientIpFromHeaders(req.headers);
  const rl = await rateLimit(ip, { limit: 10, windowMs: 60_000, prefix: "override" });
  if (!rl.success) return rateLimitResponse(rl.retryAfterSec, rl.limit);

  const expected = adminTokenConfigured();
  if (!expected) {
    return jsonError(503, "La anulación manual no está configurada (define SAFETY_OVERRIDE_TOKEN).", { code: "not_configured" });
  }
  if (!tokenMatches(expected, req.headers.get("x-admin-token"))) {
    return jsonError(401, "No autorizado", { code: "unauthorized" });
  }

  const body = await readJsonBody(req);
  if (!body.ok) return jsonError(400, "JSON no válido");
  const parsed = overrideCreateSchema.safeParse(body.data);
  if (!parsed.success) return jsonError(400, firstIssue(parsed.error), { code: "validation_error" });

  const zone = getSafetyZone(parsed.data.zoneId);
  if (!zone) return jsonError(400, "Zona no válida", { code: "validation_error" });

  const windowCheck = isValidOverrideWindow(parsed.data.expiresAt);
  if (!windowCheck.ok) return jsonError(400, windowCheck.error || "Caducidad no válida", { code: "validation_error" });

  try {
    const override = await createOverride({
      zoneId: zone.id,
      level: parsed.data.level,
      reason: parsed.data.reason,
      createdBy: parsed.data.createdBy || "guardian",
      expiresAt: new Date(parsed.data.expiresAt).toISOString(),
    });
    return jsonOk({ override }, 201);
  } catch (err) {
    console.error("[overrides] create failed", err instanceof Error ? err.message : "error");
    return jsonError(500, "No se pudo guardar la anulación");
  }
}

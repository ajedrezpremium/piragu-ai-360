import { firstIssue, sosCancelSchema, sosCreateSchema } from "@/lib/validation/schemas";
import { cancelSosEvent, createSosEvent } from "@/lib/server/sos";
import { clientIpFromHeaders } from "@/lib/security/sanitize";
import { rateLimit } from "@/lib/security/rate-limit";
import { jsonError, jsonOk, rateLimitResponse, readJsonBody } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMERGENCY_PROTOCOL = {
  emergency: "112",
  salvage: "900 202 202",
  instructions: [
    "Llama al 112 y activa el chaleco y el silbato o luz si los llevas.",
    "Mantén la calma y permanece junto a la embarcación.",
    "Indica tu posición, rumbo y número de personas.",
  ],
};

/**
 * POST /api/sos · registra un evento SOS real (no simulado) con coordenadas
 * opcionales del dispositivo. Devuelve un token para cancelarlo si fue un error.
 */
export async function POST(req: Request) {
  const ip = clientIpFromHeaders(req.headers);
  const rl = await rateLimit(ip, { limit: 10, windowMs: 60_000, prefix: "sos-post" });
  if (!rl.success) return rateLimitResponse(rl.retryAfterSec, rl.limit);

  const body = await readJsonBody(req);
  if (!body.ok) return jsonError(400, "JSON no válido");
  const parsed = sosCreateSchema.safeParse(body.data);
  if (!parsed.success) return jsonError(400, firstIssue(parsed.error), { code: "validation_error" });

  try {
    const created = await createSosEvent(parsed.data);
    return jsonOk({ ...created, protocol: EMERGENCY_PROTOCOL }, 201);
  } catch (err) {
    console.error("[sos] create failed", err instanceof Error ? err.message : "error");
    return jsonError(500, "No se pudo registrar el aviso SOS");
  }
}

/** PATCH /api/sos · cancela un SOS activado por error (requiere token). */
export async function PATCH(req: Request) {
  const ip = clientIpFromHeaders(req.headers);
  const rl = await rateLimit(ip, { limit: 20, windowMs: 60_000, prefix: "sos-patch" });
  if (!rl.success) return rateLimitResponse(rl.retryAfterSec, rl.limit);

  const body = await readJsonBody(req);
  if (!body.ok) return jsonError(400, "JSON no válido");
  const parsed = sosCancelSchema.safeParse(body.data);
  if (!parsed.success) return jsonError(400, firstIssue(parsed.error), { code: "validation_error" });

  try {
    const result = await cancelSosEvent(parsed.data.id, parsed.data.cancelToken);
    if (!result.ok) return jsonError(result.code === "not_found" ? 404 : 403, result.error, { code: result.code });
    return jsonOk({ status: "cancelado" });
  } catch (err) {
    console.error("[sos] cancel failed", err instanceof Error ? err.message : "error");
    return jsonError(500, "No se pudo cancelar el SOS");
  }
}

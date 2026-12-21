import { checkinCreateSchema, checkinCheckoutSchema, firstIssue } from "@/lib/validation/schemas";
import { checkoutCheckin, createCheckin, listCheckins } from "@/lib/server/checkins";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";
import { clientIpFromHeaders } from "@/lib/security/sanitize";
import { rateLimit } from "@/lib/security/rate-limit";
import { jsonError, jsonOk, rateLimitResponse, readJsonBody } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/checkins · últimas 24 h (sin tokens ni contactos). */
export async function GET(req: Request) {
  const ip = clientIpFromHeaders(req.headers);
  const rl = await rateLimit(ip, { limit: 120, windowMs: 60_000, prefix: "checkins-get" });
  if (!rl.success) return rateLimitResponse(rl.retryAfterSec, rl.limit);

  try {
    const checkins = await listCheckins(24);
    return jsonOk({
      checkins,
      persistence: isSupabaseServerConfigured() ? "supabase" : "memory",
      serverTime: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[checkins] list failed", err instanceof Error ? err.message : "error");
    return jsonError(500, "No se pudieron cargar las salidas");
  }
}

/** POST /api/checkins · registra una salida y devuelve el token de cierre (una sola vez). */
export async function POST(req: Request) {
  const ip = clientIpFromHeaders(req.headers);
  const rl = await rateLimit(ip, { limit: 20, windowMs: 60_000, prefix: "checkins-post" });
  if (!rl.success) return rateLimitResponse(rl.retryAfterSec, rl.limit);

  const body = await readJsonBody(req);
  if (!body.ok) return jsonError(400, "JSON no válido");
  const parsed = checkinCreateSchema.safeParse(body.data);
  if (!parsed.success) return jsonError(400, firstIssue(parsed.error), { code: "validation_error" });

  try {
    const result = await createCheckin(parsed.data);
    return jsonOk(result, 201);
  } catch (err) {
    console.error("[checkins] create failed", err instanceof Error ? err.message : "error");
    return jsonError(500, "No se pudo registrar la salida");
  }
}

/** PATCH /api/checkins · check-out con el token de cierre de la salida. */
export async function PATCH(req: Request) {
  const ip = clientIpFromHeaders(req.headers);
  const rl = await rateLimit(ip, { limit: 40, windowMs: 60_000, prefix: "checkins-patch" });
  if (!rl.success) return rateLimitResponse(rl.retryAfterSec, rl.limit);

  const body = await readJsonBody(req);
  if (!body.ok) return jsonError(400, "JSON no válido");
  const parsed = checkinCheckoutSchema.safeParse(body.data);
  if (!parsed.success) return jsonError(400, firstIssue(parsed.error), { code: "validation_error" });

  try {
    const result = await checkoutCheckin(parsed.data.id, parsed.data.closeToken);
    if (!result.ok) {
      return jsonError(result.code === "not_found" ? 404 : 403, result.error, { code: result.code });
    }
    return jsonOk({ checkin: result.checkin });
  } catch (err) {
    console.error("[checkins] checkout failed", err instanceof Error ? err.message : "error");
    return jsonError(500, "No se pudo cerrar la salida");
  }
}

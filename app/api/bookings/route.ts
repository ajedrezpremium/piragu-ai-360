import { bookingCancelSchema, bookingCreateSchema, firstIssue } from "@/lib/validation/schemas";
import { BookingError, cancelBooking, createBooking } from "@/lib/server/bookings";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";
import { clientIpFromHeaders } from "@/lib/security/sanitize";
import { rateLimit } from "@/lib/security/rate-limit";
import { jsonError, jsonOk, rateLimitResponse, readJsonBody } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function publicOrigin(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL || "";
  if (/^https?:\/\//.test(configured)) return configured.replace(/\/$/, "");
  try {
    return new URL(req.url).origin;
  } catch {
    return "https://piragu-ai-360.vercel.app";
  }
}

/** POST /api/bookings · persiste la reserva (Supabase o memoria) y crea Checkout si hay Stripe. */
export async function POST(req: Request) {
  const ip = clientIpFromHeaders(req.headers);
  const rl = await rateLimit(ip, { limit: 15, windowMs: 60_000, prefix: "bookings-post" });
  if (!rl.success) return rateLimitResponse(rl.retryAfterSec, rl.limit);

  const body = await readJsonBody(req);
  if (!body.ok) return jsonError(400, "JSON no válido");
  const parsed = bookingCreateSchema.safeParse(body.data);
  if (!parsed.success) return jsonError(400, firstIssue(parsed.error), { code: "validation_error" });

  try {
    const result = await createBooking(parsed.data, publicOrigin(req));
    return jsonOk({ booking: result, persistence: isSupabaseServerConfigured() ? "supabase" : "memory" }, 201);
  } catch (err) {
    if (err instanceof BookingError) {
      return jsonError(400, err.message, { code: err.code });
    }
    console.error("[bookings] create failed", err instanceof Error ? err.message : "error");
    return jsonError(500, "No se pudo guardar la reserva");
  }
}

/** DELETE /api/bookings · cancela una solicitud pendiente (requiere token de cancelación). */
export async function DELETE(req: Request) {
  const ip = clientIpFromHeaders(req.headers);
  const rl = await rateLimit(ip, { limit: 20, windowMs: 60_000, prefix: "bookings-delete" });
  if (!rl.success) return rateLimitResponse(rl.retryAfterSec, rl.limit);

  const body = await readJsonBody(req);
  if (!body.ok) return jsonError(400, "JSON no válido");
  const parsed = bookingCancelSchema.safeParse(body.data);
  if (!parsed.success) return jsonError(400, firstIssue(parsed.error), { code: "validation_error" });

  try {
    const result = await cancelBooking(parsed.data.reference, parsed.data.cancelToken);
    if (!result.ok) {
      return jsonError(result.code === "not_found" ? 404 : 403, result.error, { code: result.code });
    }
    return jsonOk({ reference: parsed.data.reference, status: result.status });
  } catch (err) {
    console.error("[bookings] cancel failed", err instanceof Error ? err.message : "error");
    return jsonError(500, "No se pudo cancelar la reserva");
  }
}

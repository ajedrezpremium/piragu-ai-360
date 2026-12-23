import { getPanelKpis } from "@/lib/server/panel";
import { clientIpFromHeaders } from "@/lib/security/sanitize";
import { rateLimit } from "@/lib/security/rate-limit";
import { jsonError, jsonOk, rateLimitResponse } from "@/lib/server/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/panel · KPIs agregados para el panel de club/operador.
 * Sin PII: solo recuentos, estados y totales. Supabase o memoria (etiquetada).
 */
export async function GET(req: Request) {
  const ip = clientIpFromHeaders(req.headers);
  const rl = await rateLimit(ip, { limit: 60, windowMs: 60_000, prefix: "panel" });
  if (!rl.success) return rateLimitResponse(rl.retryAfterSec, rl.limit);

  try {
    const kpis = await getPanelKpis();
    return jsonOk({ ...kpis });
  } catch {
    return jsonError(500, "No se pudieron calcular los indicadores del panel.", { code: "panel_failed" });
  }
}

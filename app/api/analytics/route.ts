import { NextResponse } from "next/server";
import { analyticsSchema } from "@/lib/validation/schemas";
import { recordPageView } from "@/lib/server/analytics";
import { clientIpFromHeaders } from "@/lib/security/sanitize";
import { rateLimit } from "@/lib/security/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/analytics · contador agregado de vistas (sin cookies, sin IP, sin user-agent). */
export async function POST(req: Request) {
  const ip = clientIpFromHeaders(req.headers);
  const rl = await rateLimit(ip, { limit: 60, windowMs: 60_000, prefix: "analytics" });
  if (!rl.success) return new NextResponse(null, { status: 204 });

  try {
    const parsed = analyticsSchema.safeParse(await req.json());
    if (!parsed.success) return new NextResponse(null, { status: 204 });
    const path = parsed.data.path;
    if (!path.startsWith("/api") && !path.startsWith("/_next") && path !== "/offline") {
      await recordPageView(path).catch(() => undefined);
    }
  } catch {
    // La analítica nunca debe afectar a la experiencia
  }
  return new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}

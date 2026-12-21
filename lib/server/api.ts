import { NextResponse } from "next/server";

export function jsonError(status: number, error: string, extra?: Record<string, unknown>) {
  return NextResponse.json({ ok: false, error, ...(extra ?? {}) }, { status, headers: { "Cache-Control": "no-store" } });
}

export function jsonOk<T extends Record<string, unknown>>(body: T, status = 200, headers?: Record<string, string>) {
  return NextResponse.json({ ok: true, ...body }, { status, headers: { "Cache-Control": "no-store", ...(headers ?? {}) } });
}

export async function readJsonBody(req: Request): Promise<{ ok: true; data: unknown } | { ok: false }> {
  try {
    const data = await req.json();
    return { ok: true, data };
  } catch {
    return { ok: false };
  }
}

export function rateLimitResponse(retryAfterSec: number, limit: number) {
  return NextResponse.json(
    { ok: false, error: "Demasiadas peticiones. Inténtalo de nuevo en unos segundos.", code: "rate_limited", limit },
    { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": String(retryAfterSec) } }
  );
}

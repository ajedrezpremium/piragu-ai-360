// Rate limiting ligero para las API routes.
// - Si hay Upstash Redis configurado (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN)
//   usa un contador atómico compartido entre instancias (ventana fija).
// - Si no, usa memoria del proceso (suficiente para desarrollo y como respaldo).
// Nunca lanza: ante un fallo del backend cae a memoria para no tumbar la API.

export type RateLimitOptions = {
  limit: number;
  windowMs: number;
  prefix?: string;
};

export type RateLimitResult = {
  success: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSec: number;
  backend: "upstash" | "memory";
};

type Entry = { count: number; resetAt: number };

const buckets = new Map<string, Entry>();
const MAX_BUCKETS = 5000;

function memoryLimit(key: string, opts: RateLimitOptions, now: number): RateLimitResult {
  if (buckets.size > MAX_BUCKETS) {
    Array.from(buckets.entries()).forEach(([k, v]) => {
      if (v.resetAt <= now) buckets.delete(k);
    });
    if (buckets.size > MAX_BUCKETS) buckets.clear();
  }
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + opts.windowMs;
    buckets.set(key, { count: 1, resetAt });
    return {
      success: true,
      limit: opts.limit,
      remaining: Math.max(0, opts.limit - 1),
      resetAt,
      retryAfterSec: Math.ceil(opts.windowMs / 1000),
      backend: "memory",
    };
  }
  existing.count += 1;
  const success = existing.count <= opts.limit;
  return {
    success,
    limit: opts.limit,
    remaining: Math.max(0, opts.limit - existing.count),
    resetAt: existing.resetAt,
    retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    backend: "memory",
  };
}

async function upstashLimit(key: string, opts: RateLimitOptions, now: number): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  try {
    const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
    const incrRes = await fetch(`${url.replace(/\/$/, "")}/incr/${encodeURIComponent(key)}`, {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(2000),
    });
    if (!incrRes.ok) return null;
    const incr = (await incrRes.json()) as { result?: number };
    const count = Number(incr.result);
    if (!Number.isFinite(count)) return null;
    let ttlMs = opts.windowMs;
    if (count === 1) {
      await fetch(`${url.replace(/\/$/, "")}/pexpire/${encodeURIComponent(key)}/${opts.windowMs}`, {
        method: "POST",
        headers,
        signal: AbortSignal.timeout(2000),
      }).catch(() => undefined);
    } else {
      const ttlRes = await fetch(`${url.replace(/\/$/, "")}/pttl/${encodeURIComponent(key)}`, {
        method: "GET",
        headers,
        signal: AbortSignal.timeout(2000),
      }).catch(() => null);
      if (ttlRes?.ok) {
        const ttl = (await ttlRes.json()) as { result?: number };
        if (typeof ttl.result === "number" && ttl.result > 0) ttlMs = ttl.result;
      }
    }
    const resetAt = now + ttlMs;
    return {
      success: count <= opts.limit,
      limit: opts.limit,
      remaining: Math.max(0, opts.limit - count),
      resetAt,
      retryAfterSec: Math.max(1, Math.ceil(ttlMs / 1000)),
      backend: "upstash",
    };
  } catch {
    return null;
  }
}

export async function rateLimit(rawKey: string, opts: RateLimitOptions): Promise<RateLimitResult> {
  const now = Date.now();
  const prefix = opts.prefix ?? "rl";
  const key = `${prefix}:${rawKey}`;
  const remote = await upstashLimit(key, opts, now);
  return remote ?? memoryLimit(key, opts, now);
}

/** Solo para tests: vacía los contadores en memoria. */
export function __resetMemoryRateLimiter(): void {
  buckets.clear();
}

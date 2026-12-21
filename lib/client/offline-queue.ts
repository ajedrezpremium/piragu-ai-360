// Cola offline para check-in / check-out (solo cliente).
// Si el navegador pierde la conexión, la salida se guarda en localStorage y se
// envía automáticamente al recuperar la conexión. Nunca se encolan datos de
// seguridad como el IPS ni alertas SOS (un SOS debe llamar siempre al 112).

import type { CreateCheckinInput } from "@/lib/types/domain";

export type QueuedItem =
  | { kind: "checkin"; queueId: string; payload: CreateCheckinInput; queuedAt: string }
  | { kind: "checkout"; queueId: string; checkinId: string; closeToken: string; queuedAt: string };

const QUEUE_KEY = "piragu-offline-queue-v1";
const TOKENS_KEY = "piragu-checkin-tokens-v1";
export const QUEUE_FLUSHED_EVENT = "piragu:queue-flushed";
export const CHECKINS_CHANGED_EVENT = "piragu:checkins-changed";

function hasStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function randomId(): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  } catch {
    // contexto no seguro: fallback
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function readQueue(): QueuedItem[] {
  if (!hasStorage()) return [];
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is QueuedItem =>
        item &&
        typeof item === "object" &&
        (item.kind === "checkin" || item.kind === "checkout") &&
        typeof item.queueId === "string"
    );
  } catch {
    return [];
  }
}

function writeQueue(items: QueuedItem[]): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
  } catch {
    // almacenamiento lleno o no disponible
  }
}

export function enqueueCheckin(payload: CreateCheckinInput): QueuedItem {
  const item: QueuedItem = { kind: "checkin", queueId: randomId(), payload, queuedAt: new Date().toISOString() };
  writeQueue([...readQueue(), item]);
  return item;
}

export function enqueueCheckout(checkinId: string, closeToken: string): QueuedItem {
  const item: QueuedItem = {
    kind: "checkout",
    queueId: randomId(),
    checkinId,
    closeToken,
    queuedAt: new Date().toISOString(),
  };
  writeQueue([...readQueue(), item]);
  return item;
}

export function queueSize(): number {
  return readQueue().length;
}

// ---------------------------------------------------------------------------
// Tokens de cierre (solo se guardan en el dispositivo que registró la salida)
// ---------------------------------------------------------------------------
export function readCheckinTokens(): Record<string, string> {
  if (!hasStorage()) return {};
  try {
    const raw = window.localStorage.getItem(TOKENS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === "string" && v.length > 0) out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

function writeCheckinTokens(tokens: Record<string, string>): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
  } catch {
    // sin persistencia local
  }
}

export function saveCheckinToken(id: string, token: string): void {
  const tokens = readCheckinTokens();
  tokens[id] = token;
  writeCheckinTokens(tokens);
}

export function removeCheckinToken(id: string): void {
  const tokens = readCheckinTokens();
  if (id in tokens) {
    delete tokens[id];
    writeCheckinTokens(tokens);
  }
}

export function notifyCheckinsChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CHECKINS_CHANGED_EVENT));
}

// ---------------------------------------------------------------------------
// Flush de la cola
// ---------------------------------------------------------------------------
let flushing = false;

export async function flushOfflineQueue(): Promise<{ processed: number; failed: number; remaining: number }> {
  if (flushing || typeof window === "undefined") return { processed: 0, failed: 0, remaining: readQueue().length };
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { processed: 0, failed: 0, remaining: readQueue().length };
  }
  flushing = true;
  const queue = readQueue();
  const remaining: QueuedItem[] = [];
  let processed = 0;
  let failed = 0;

  try {
    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      try {
        if (item.kind === "checkin") {
          const res = await fetch("/api/checkins", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item.payload),
          });
          if (res.ok) {
            const data = (await res.json()) as { checkin?: { id?: string }; closeToken?: string };
            if (data.checkin?.id && data.closeToken) saveCheckinToken(data.checkin.id, data.closeToken);
            processed += 1;
          } else if (res.status >= 400 && res.status < 500 && res.status !== 429) {
            failed += 1; // datos inválidos: no reintentar indefinidamente
          } else {
            remaining.push(...queue.slice(i));
            break;
          }
        } else {
          const res = await fetch("/api/checkins", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: item.checkinId, closeToken: item.closeToken }),
          });
          if (res.ok) {
            removeCheckinToken(item.checkinId);
            processed += 1;
          } else if (res.status >= 400 && res.status < 500 && res.status !== 429) {
            removeCheckinToken(item.checkinId);
            failed += 1;
          } else {
            remaining.push(...queue.slice(i));
            break;
          }
        }
      } catch {
        remaining.push(...queue.slice(i));
        break;
      }
    }
    writeQueue(remaining);
  } finally {
    flushing = false;
  }

  if (processed > 0 || failed > 0) {
    window.dispatchEvent(
      new CustomEvent(QUEUE_FLUSHED_EVENT, { detail: { processed, failed, remaining: remaining.length } })
    );
    notifyCheckinsChanged();
  }
  return { processed, failed, remaining: remaining.length };
}

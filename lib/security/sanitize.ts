import { createHash } from "crypto";

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const DANGEROUS_BLOCKS = [
  /<script\b[^>]*>[\s\S]*?<\/script\s*>/gi,
  /<iframe\b[^>]*>[\s\S]*?<\/iframe\s*>/gi,
  /<object\b[^>]*>[\s\S]*?<\/object\s*>/gi,
  /<style\b[^>]*>[\s\S]*?<\/style\s*>/gi,
  /<(script|iframe|object|embed|form|base|meta|link)\b[^>]*>/gi,
];

/**
 * Saneado defensivo de la salida del modelo antes de devolverla al cliente.
 * El widget ya renderiza texto plano (solo negritas), pero esto evita que
 * etiquetas peligrosas o caracteres de control viajen a otros consumidores.
 */
export function sanitizeAssistantText(raw: string, maxLength = 12000): string {
  let out = String(raw ?? "").replace(/\r\n?/g, "\n").replace(CONTROL_CHARS, "");
  for (const re of DANGEROUS_BLOCKS) out = out.replace(re, "");
  out = out.replace(/[ \t]+\n/g, "\n").replace(/\n{4,}/g, "\n\n\n").trim();
  if (out.length > maxLength) out = `${out.slice(0, maxLength - 1).trimEnd()}…`;
  return out;
}

/** Envuelve contenido no confiable (RAG, contexto) evitando que cierre la etiqueta. */
export function wrapUntrustedData(label: string, content: string): string {
  const safe = String(content ?? "").replace(/<\/?(datos_no_confiables|contexto_recuperado)[^>]*>/gi, "");
  return `<${label}>\n${safe}\n</${label}>`;
}

/** Hash corto de IP para métricas sin almacenar el dato personal. */
export function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 12);
}

/** Extrae la IP del cliente a partir de cabeceras estándar de proxy. */
export function clientIpFromHeaders(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
  return headers.get("x-real-ip")?.trim() || "unknown";
}

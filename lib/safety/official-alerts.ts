// Avisos oficiales de AEMET a través del agregador europeo Meteoalarm (CAP/Atom, sin clave).
// Reglas: se cachean 5 min, si la fuente falla se devuelve "unavailable" (nunca un aviso inventado)
// y solo se consideran los avisos de Galicia que aún no han caducado.

import type { IpsOfficialAlert } from "./ips";

export type OfficialAlertSeverity = "amarilla" | "naranja" | "roja";

export type OfficialAlert = {
  area: string;
  areaCode: string | null;
  event: string;
  severity: OfficialAlertSeverity;
  onset: string | null;
  expires: string | null;
  identifier: string | null;
};

export type OfficialAlertsResult = {
  status: "ok" | "unavailable";
  source: string;
  fetchedAt: string;
  alerts: OfficialAlert[];
};

export const OFFICIAL_ALERTS_SOURCE = "Meteoalarm (AEMET)";
export const OFFICIAL_ALERTS_FEED = "https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-spain";

const CACHE_MS = 5 * 60 * 1000;
let cache: { at: number; result: OfficialAlertsResult } | null = null;

const SEVERITY_ORDER: Record<OfficialAlertSeverity, number> = { amarilla: 1, naranja: 2, roja: 3 };

// Términos que identifican zonas de aviso de Galicia en el feed nacional.
const GALICIA_TERMS = [
  "galicia",
  "a coruna",
  "coruna",
  "lugo",
  "ourense",
  "pontevedra",
  "marina",
  "rias baixas",
  "mino",
  "sacra",
  "arousa",
  "fisterra",
  "barbanza",
  "morrazo",
];

// Zona del IPS → términos del área oficial que le afectan.
const ZONE_AREA_TERMS: Record<string, string[]> = {
  "costa-morte": ["coruna"],
  tourinan: ["coruna"],
  fisterra: ["coruna"],
  "bocana-vigo": ["pontevedra", "rias baixas"],
  arosa: ["pontevedra", "rias baixas", "arousa"],
  vigo: ["pontevedra", "rias baixas"],
  pontevedra: ["pontevedra", "rias baixas"],
  aldan: ["pontevedra", "rias baixas"],
  "mino-tui": ["pontevedra", "mino"],
  "mino-presa": ["ourense", "mino"],
  "ribeira-sacra": ["lugo", "ourense", "sacra", "mino"],
  verducido: ["pontevedra"],
};

export function normalizeArea(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function isGaliciaArea(area: string): boolean {
  const a = normalizeArea(area);
  return GALICIA_TERMS.some((t) => a.includes(t));
}

export function severityFromCap(value: string | null): OfficialAlertSeverity {
  const v = (value || "").toLowerCase();
  if (v === "extreme") return "roja";
  if (v === "severe") return "naranja";
  return "amarilla";
}

function decodeEntities(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

function tag(entry: string, name: string): string | null {
  const m = new RegExp(`<${name}>([\\s\\S]*?)</${name}>`).exec(entry);
  return m ? decodeEntities(m[1].trim()) : null;
}

/** Parsea el Atom/CAP de Meteoalarm y devuelve solo avisos vigentes de Galicia, sin duplicados. */
export function parseMeteoalarm(xml: string, now: Date = new Date()): OfficialAlert[] {
  const entries = xml
    .split("<entry>")
    .slice(1)
    .map((chunk) => chunk.split("</entry>")[0]);
  const out: OfficialAlert[] = [];
  const seen = new Set<string>();
  for (const entry of entries) {
    const area = tag(entry, "cap:areaDesc");
    if (!area || !isGaliciaArea(area)) continue;
    const expires = tag(entry, "cap:expires");
    if (expires && Date.parse(expires) < now.getTime()) continue;
    const event = tag(entry, "cap:event") || "Aviso";
    const identifier = tag(entry, "cap:identifier");
    const key = identifier || `${area}|${event}|${expires}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      area,
      areaCode: /<value>(ES\d+)<\/value>/.exec(entry)?.[1] ?? null,
      event,
      severity: severityFromCap(tag(entry, "cap:severity")),
      onset: tag(entry, "cap:onset"),
      expires,
      identifier,
    });
  }
  return out.sort((a, b) => SEVERITY_ORDER[b.severity] - SEVERITY_ORDER[a.severity]);
}

/** Aviso oficial más grave que afecta a una zona del IPS (o null). */
export function alertForZone(zoneId: string, alerts: OfficialAlert[]): IpsOfficialAlert {
  const terms = ZONE_AREA_TERMS[zoneId];
  if (!terms || alerts.length === 0) return null;
  let best: IpsOfficialAlert = null;
  for (const alert of alerts) {
    const area = normalizeArea(alert.area);
    if (!terms.some((t) => area.includes(t))) continue;
    if (!best || SEVERITY_ORDER[alert.severity] > SEVERITY_ORDER[best]) best = alert.severity;
  }
  return best;
}

/** Descarga (con caché de 5 min) los avisos oficiales. Nunca lanza. */
export async function getOfficialAlerts(): Promise<OfficialAlertsResult> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.result;
  const fetchedAt = new Date().toISOString();
  try {
    // Sin cabecera Accept propia: el feed responde 406 a application/atom+xml.
    const res = await fetch(OFFICIAL_ALERTS_FEED, {
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const result: OfficialAlertsResult = {
      status: "ok",
      source: OFFICIAL_ALERTS_SOURCE,
      fetchedAt,
      alerts: parseMeteoalarm(xml),
    };
    cache = { at: Date.now(), result };
    return result;
  } catch {
    // No se cachea el fallo: el siguiente intento vuelve a probar la fuente.
    return { status: "unavailable", source: OFFICIAL_ALERTS_SOURCE, fetchedAt, alerts: [] };
  }
}

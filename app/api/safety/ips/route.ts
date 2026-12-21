import { NextResponse } from "next/server";
import { SAFETY_ZONES } from "@/lib/safety/zones";
import { computeIps, type IpsOverride, type ZoneIpsPayload } from "@/lib/safety/ips";
import { getWeatherSnapshot, WEATHER_SOURCE } from "@/lib/safety/weather";
import { listActiveOverrides } from "@/lib/server/overrides";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/safety/ips
 * IPS orientativo por zona con datos meteorológicos reales (Open-Meteo) y
 * anulaciones manuales activas del guardián de seguridad.
 */
export async function GET() {
  const snapshot = await getWeatherSnapshot();
  const overrides = await listActiveOverrides().catch(() => []);
  const overrideByZone = new Map<string, IpsOverride>();
  // listActiveOverrides viene ordenado de más reciente a más antiguo
  for (const o of overrides) {
    if (!overrideByZone.has(o.zoneId)) {
      overrideByZone.set(o.zoneId, {
        id: o.id,
        level: o.level,
        reason: o.reason,
        createdBy: o.createdBy,
        expiresAt: o.expiresAt,
      });
    }
  }

  const zones: ZoneIpsPayload[] = SAFETY_ZONES.map((zone) => {
    const obs = snapshot.observations[zone.id] ?? null;
    const result = computeIps(zone, obs, { override: overrideByZone.get(zone.id) ?? null });
    return {
      ...result,
      zone: {
        id: zone.id,
        name: zone.name,
        shortName: zone.shortName,
        kind: zone.kind,
        marine: zone.marine,
        hazards: zone.hazards,
        zoneFloor: zone.zoneFloor,
        requiresComplete: zone.requiresComplete,
        lat: zone.lat,
        lon: zone.lon,
      },
    };
  });

  return NextResponse.json(
    {
      ok: true,
      generatedAt: new Date().toISOString(),
      fetchedAt: snapshot.fetchedAt,
      source: snapshot.source || WEATHER_SOURCE,
      cacheTtlSec: 300,
      zones,
      errors: snapshot.errors.length ? snapshot.errors.slice(0, 6) : undefined,
      notes: {
        officialAlertsIntegrated: false,
        disclaimer:
          "IPS orientativo calculado con viento, rachas, oleaje y visibilidad de Open-Meteo. No integra todavía avisos oficiales de AEMET/MeteoGalicia ni sustituye la decisión del patrón.",
      },
    },
    {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
      },
    }
  );
}

import { NextResponse } from "next/server";
import { SAFETY_ZONES } from "@/lib/safety/zones";
import { computeIps, EMPTY_OBSERVATION, type IpsOverride, type ZoneIpsPayload } from "@/lib/safety/ips";
import { getWeatherSnapshot, WEATHER_SOURCE } from "@/lib/safety/weather";
import { alertForZone, getOfficialAlerts } from "@/lib/safety/official-alerts";
import { listActiveOverrides } from "@/lib/server/overrides";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/safety/ips
 * IPS orientativo por zona con datos meteorológicos reales (Open-Meteo), avisos
 * oficiales de AEMET vía Meteoalarm (cuando están disponibles) y anulaciones
 * manuales activas del guardián de seguridad.
 */
export async function GET() {
  const [snapshot, official, overrides] = await Promise.all([
    getWeatherSnapshot(),
    getOfficialAlerts().catch(() => null),
    listActiveOverrides().catch(() => []),
  ]);
  const officialOk = official?.status === "ok";
  const officialAlerts = officialOk ? official.alerts : [];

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
    const base = snapshot.observations[zone.id] ?? null;
    const alert = alertForZone(zone.id, officialAlerts);
    const obs = base
      ? { ...base, alert }
      : alert
      ? { ...EMPTY_OBSERVATION, alert }
      : null;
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
        officialAlertsIntegrated: officialOk,
        officialAlertsSource: official?.source ?? null,
        officialAlertsFetchedAt: official?.fetchedAt ?? null,
        officialAlerts: officialAlerts.map((a) => ({
          area: a.area,
          event: a.event,
          severity: a.severity,
          onset: a.onset,
          expires: a.expires,
        })),
        disclaimer: officialOk
          ? "IPS orientativo calculado con viento, rachas, oleaje y visibilidad de Open-Meteo. Los avisos oficiales de AEMET (vía Meteoalarm) se muestran informativamente y se aplican como factor cuando afectan a la zona. No sustituye la decisión del patrón: en una emergencia llama al 112."
          : "IPS orientativo calculado con viento, rachas, oleaje y visibilidad de Open-Meteo. No sustituye la decisión del patrón ni los avisos oficiales de AEMET/MeteoGalicia: en una emergencia llama al 112.",
      },
    },
    {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
      },
    }
  );
}

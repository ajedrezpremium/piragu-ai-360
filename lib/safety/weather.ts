// Adaptador de meteorología real (servidor). Fuente: Open-Meteo (modelo ICON/DWD).
// - Forecast API: viento, rachas, visibilidad, temperatura, código de tiempo.
// - Marine API: oleaje, periodo y temperatura del agua (solo zonas con mar).
// Sin claves y con caché de 5 min. Si una fuente falla, se devuelve null en sus
// variables (nunca un valor inventado) y el IPS lo marca como "incompleto".

import { SAFETY_ZONES, type SafetyZone } from "./zones";
import { EMPTY_OBSERVATION, type ZoneObservation } from "./ips";

const FORECAST_BASE = "https://api.open-meteo.com/v1/forecast";
const MARINE_BASE = "https://marine-api.open-meteo.com/v1/marine";
const CACHE_TTL_MS = 5 * 60 * 1000;
const FETCH_TIMEOUT_MS = 7000;

export const WEATHER_SOURCE = "Open-Meteo (ICON/DWD)";

export type WeatherSnapshot = {
  fetchedAt: string;
  source: string;
  observations: Record<string, ZoneObservation>;
  errors: string[];
};

type ForecastResponse = {
  current?: {
    time?: string;
    temperature_2m?: number | null;
    wind_speed_10m?: number | null;
    wind_gusts_10m?: number | null;
    visibility?: number | null;
    weather_code?: number | null;
  };
};

type MarineResponse = {
  current?: {
    time?: string;
    wave_height?: number | null;
    wave_period?: number | null;
    sea_surface_temperature?: number | null;
  };
};

function num(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

async function getJson<T>(url: string): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: { Accept: "application/json" },
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as T;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("weather fetch failed");
}

async function fetchZoneForecast(zone: SafetyZone): Promise<{ obs: Partial<ZoneObservation>; error?: string }> {
  const url =
    `${FORECAST_BASE}?latitude=${zone.lat}&longitude=${zone.lon}` +
    `&current=temperature_2m,wind_speed_10m,wind_gusts_10m,visibility,weather_code` +
    `&wind_speed_unit=kn&timezone=Europe%2FMadrid`;
  try {
    const data = await getJson<ForecastResponse>(url);
    const c = data.current;
    if (!c) return { obs: {}, error: `${zone.id}:forecast sin datos` };
    return {
      obs: {
        windKn: num(c.wind_speed_10m),
        gustKn: num(c.wind_gusts_10m),
        visibilityM: num(c.visibility),
        airTempC: num(c.temperature_2m),
        weatherCode: num(c.weather_code),
        observedAt: typeof c.time === "string" ? c.time : null,
        source: WEATHER_SOURCE,
      },
    };
  } catch (err) {
    return { obs: {}, error: `${zone.id}:forecast ${err instanceof Error ? err.message : "error"}` };
  }
}

async function fetchZoneMarine(zone: SafetyZone): Promise<{ obs: Partial<ZoneObservation>; error?: string }> {
  const url =
    `${MARINE_BASE}?latitude=${zone.lat}&longitude=${zone.lon}` +
    `&current=wave_height,wave_period,sea_surface_temperature&timezone=Europe%2FMadrid`;
  try {
    const data = await getJson<MarineResponse>(url);
    const c = data.current;
    if (!c) return { obs: {}, error: `${zone.id}:marine sin datos` };
    return {
      obs: {
        waveM: num(c.wave_height),
        wavePeriodS: num(c.wave_period),
        waterTempC: num(c.sea_surface_temperature),
        observedAt: typeof c.time === "string" ? c.time : null,
        source: WEATHER_SOURCE,
      },
    };
  } catch (err) {
    return { obs: {}, error: `${zone.id}:marine ${err instanceof Error ? err.message : "error"}` };
  }
}

let cache: WeatherSnapshot | null = null;
let cacheAt = 0;
let inflight: Promise<WeatherSnapshot> | null = null;

async function buildSnapshot(): Promise<WeatherSnapshot> {
  const errors: string[] = [];
  const entries = await Promise.all(
    SAFETY_ZONES.map(async (zone) => {
      const [forecast, marine] = await Promise.all([
        fetchZoneForecast(zone),
        zone.marine
          ? fetchZoneMarine(zone)
          : Promise.resolve<{ obs: Partial<ZoneObservation>; error?: string }>({ obs: {} }),
      ]);
      if (forecast.error) errors.push(forecast.error);
      if (marine.error) errors.push(marine.error);
      const merged: ZoneObservation = {
        ...EMPTY_OBSERVATION,
        ...forecast.obs,
        ...marine.obs,
        // observedAt/source solo si hay algún dato real
        observedAt: forecast.obs.observedAt ?? marine.obs.observedAt ?? null,
        source: WEATHER_SOURCE,
        alert: null,
      };
      return [zone.id, merged] as const;
    })
  );

  return {
    fetchedAt: new Date().toISOString(),
    source: WEATHER_SOURCE,
    observations: Object.fromEntries(entries),
    errors,
  };
}

/** Devuelve la última observación (caché 5 min). Nunca lanza: si falla todo, devuelve observaciones vacías. */
export async function getWeatherSnapshot(): Promise<WeatherSnapshot> {
  const now = Date.now();
  if (cache && now - cacheAt < CACHE_TTL_MS) return cache;
  if (inflight) return inflight;

  inflight = buildSnapshot()
    .then((snapshot) => {
      cache = snapshot;
      cacheAt = Date.now();
      return snapshot;
    })
    .catch((err) => {
      const fallback: WeatherSnapshot = {
        fetchedAt: new Date().toISOString(),
        source: WEATHER_SOURCE,
        observations: Object.fromEntries(SAFETY_ZONES.map((z) => [z.id, { ...EMPTY_OBSERVATION }])),
        errors: [err instanceof Error ? err.message : "weather error"],
      };
      return fallback;
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
}


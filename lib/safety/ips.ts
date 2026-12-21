// Índice de Peligrosidad de Salida (IPS) · lógica pura y testeable.
// Escala: * Precaución (1) · ** Riesgo alto (2) · *** Peligro (3).
// El nivel final es el máximo entre el nivel meteorológico y el de la zona.
// Si faltan datos críticos el IPS se marca "incompleto" y nunca baja de * (o de ** en bocas/corrientes).

import type { LocalizedText, SafetyZone, SafetyZoneKind } from "./zones";

export type IpsLevel = 1 | 2 | 3;

export type IpsVariable = "wind" | "waves" | "visibility";

export type IpsFactorCode =
  | "wind"
  | "gust"
  | "waves"
  | "visibility"
  | "alert"
  | "zone"
  | "missing"
  | "override";

export type IpsFactor = {
  code: IpsFactorCode;
  level: IpsLevel;
  /** valor numérico cuando aplica (kn, m, km, nivel de alerta) */
  value?: number;
  missing?: IpsVariable[];
};

export type IpsOfficialAlert = "amarilla" | "naranja" | "roja" | null;

export type ZoneObservation = {
  windKn: number | null;
  gustKn: number | null;
  visibilityM: number | null;
  waveM: number | null;
  wavePeriodS: number | null;
  waterTempC: number | null;
  airTempC: number | null;
  weatherCode: number | null;
  observedAt: string | null;
  source: string | null;
  alert: IpsOfficialAlert;
};

export type IpsOverride = {
  id?: string;
  level: IpsLevel;
  reason: string;
  createdBy?: string;
  expiresAt: string;
};

export type IpsResult = {
  zoneId: string;
  level: IpsLevel;
  incomplete: boolean;
  missing: IpsVariable[];
  factors: IpsFactor[];
  observation: ZoneObservation;
  override: IpsOverride | null;
  calculatedAt: string;
};

export type ZoneIpsPayload = IpsResult & {
  zone: {
    id: string;
    name: LocalizedText;
    shortName: LocalizedText;
    kind: SafetyZoneKind;
    marine: boolean;
    hazards: SafetyZone["hazards"];
    zoneFloor: 1 | 2;
    requiresComplete: boolean;
    lat: number;
    lon: number;
  };
};

export const EMPTY_OBSERVATION: ZoneObservation = {
  windKn: null,
  gustKn: null,
  visibilityM: null,
  waveM: null,
  wavePeriodS: null,
  waterTempC: null,
  airTempC: null,
  weatherCode: null,
  observedAt: null,
  source: null,
  alert: null,
};

export const IPS_LEVELS: Record<IpsLevel, { stars: string; name: LocalizedText; short: LocalizedText }> = {
  1: {
    stars: "*",
    name: { gl: "Precaución", es: "Precaución", en: "Caution" },
    short: { gl: "Apto con cautela", es: "Apto con cautela", en: "Caution advised" },
  },
  2: {
    stars: "**",
    name: { gl: "Risco alto", es: "Riesgo alto", en: "High risk" },
    short: { gl: "Só grupos guiados", es: "Solo grupos guiados", en: "Guided groups only" },
  },
  3: {
    stars: "***",
    name: { gl: "Perigo", es: "Peligro", en: "Danger" },
    short: { gl: "Actividade suspendida", es: "Actividad suspendida", en: "Activity suspended" },
  },
};

export const IPS_LEGEND: Record<"gl" | "es" | "en", string> = {
  gl: "* Precaución · ** Risco alto · *** Perigo. Orientativo: non substitúe os avisos oficiais nin a decisión do patrón.",
  es: "* Precaución · ** Riesgo alto · *** Peligro. Orientativo: no sustituye los avisos oficiales ni la decisión del patrón.",
  en: "* Caution · ** High risk · *** Danger. Guidance only: does not replace official warnings or the skipper's decision.",
};

/** Umbral de viento sostenido en nudos (plan v3.0: 10-15 kn *, 15-25 kn **, >25 kn ***). */
export function windLevel(kn: number): 0 | IpsLevel {
  if (kn >= 25) return 3;
  if (kn >= 15) return 2;
  if (kn >= 10) return 1;
  return 0;
}

/** Refachos: solo elevan el nivel cuando son claramente peligrosos. */
export function gustLevel(kn: number): 0 | IpsLevel {
  if (kn >= 35) return 3;
  if (kn >= 25) return 2;
  return 0;
}

/** Oleaje significante en metros (plan v3.0: <0,5 m *, 0,5-1,5 m **, >1,5 m ***). */
export function waveLevel(m: number): 0 | IpsLevel {
  if (m >= 1.5) return 3;
  if (m >= 0.5) return 2;
  if (m >= 0.3) return 1;
  return 0;
}

/** Visibilidad horizontal en metros. */
export function visibilityLevel(m: number): 0 | IpsLevel {
  if (m < 500) return 3;
  if (m < 2000) return 2;
  if (m < 5000) return 1;
  return 0;
}

/** Alertas oficiales (AEMET/MeteoGalicia) si la fuente las aporta. */
export function alertLevel(alert: IpsOfficialAlert): 0 | IpsLevel {
  if (alert === "naranja" || alert === "roja") return 3;
  if (alert === "amarilla") return 2;
  return 0;
}

function maxLevel(levels: Array<0 | IpsLevel>): 0 | IpsLevel {
  return levels.reduce<0 | IpsLevel>((acc, n) => (n > acc ? n : acc), 0);
}

/**
 * Calcula el IPS de una zona.
 * @param zone zona de práctica/riesgo
 * @param observation observación meteorológica (o null si no hay datos)
 * @param options override activo del guardián de seguridad y hora de cálculo
 */
export function computeIps(
  zone: SafetyZone,
  observation: ZoneObservation | null,
  options: { override?: IpsOverride | null; now?: Date } = {}
): IpsResult {
  const now = options.now ?? new Date();
  const obs = observation ?? EMPTY_OBSERVATION;

  const missing: IpsVariable[] = [];
  if (obs.windKn == null) missing.push("wind");
  if (zone.marine && obs.waveM == null) missing.push("waves");
  if (obs.visibilityM == null) missing.push("visibility");

  const factors: IpsFactor[] = [];

  // Factor de zona: mínimo estructural (todas las zonas acuáticas parten de *;
  // costa expuesta / gran oleaje parten de **).
  factors.push({ code: "zone", level: zone.zoneFloor });

  if (obs.windKn != null) {
    const lvl = windLevel(obs.windKn);
    if (lvl !== 0) factors.push({ code: "wind", level: lvl, value: obs.windKn });
  }
  if (obs.gustKn != null) {
    const lvl = gustLevel(obs.gustKn);
    if (lvl !== 0) factors.push({ code: "gust", level: lvl, value: obs.gustKn });
  }
  if (zone.marine && obs.waveM != null) {
    const lvl = waveLevel(obs.waveM);
    if (lvl !== 0) factors.push({ code: "waves", level: lvl, value: obs.waveM });
  }
  if (obs.visibilityM != null) {
    const lvl = visibilityLevel(obs.visibilityM);
    if (lvl !== 0) factors.push({ code: "visibility", level: lvl, value: obs.visibilityM });
  }

  const alertLvl = alertLevel(obs.alert);
  if (alertLvl !== 0) factors.push({ code: "alert", level: alertLvl });

  const metLvl = maxLevel([
    obs.windKn != null ? windLevel(obs.windKn) : 0,
    obs.gustKn != null ? gustLevel(obs.gustKn) : 0,
    zone.marine && obs.waveM != null ? waveLevel(obs.waveM) : 0,
    obs.visibilityM != null ? visibilityLevel(obs.visibilityM) : 0,
    alertLvl,
  ]);

  const incomplete = missing.length > 0;
  let base = Math.max(metLvl, zone.zoneFloor) as IpsLevel;

  if (incomplete) {
    // Sin datos críticos no se puede certificar calma: mínimo * en cualquier zona
    // y ** en bocas, corrientes y costa expuesta (requiresComplete).
    const floor: IpsLevel = zone.requiresComplete ? 2 : 1;
    base = Math.max(base, floor) as IpsLevel;
    factors.push({ code: "missing", level: floor, missing: [...missing] });
  }

  let level: IpsLevel = base;
  let override: IpsOverride | null = null;

  if (options.override) {
    const expires = new Date(options.override.expiresAt).getTime();
    const valid = Number.isFinite(expires) && expires > now.getTime();
    if (valid) {
      override = options.override;
      level = options.override.level;
      factors.push({ code: "override", level: override.level });
    }
  }

  return {
    zoneId: zone.id,
    level,
    incomplete,
    missing,
    factors,
    observation: obs,
    override,
    calculatedAt: now.toISOString(),
  };
}

const VARIABLE_LABEL: Record<IpsVariable, LocalizedText> = {
  wind: { gl: "vento", es: "viento", en: "wind" },
  waves: { gl: "ondada", es: "oleaje", en: "waves" },
  visibility: { gl: "visibilidade", es: "visibilidad", en: "visibility" },
};

export type IpsLocale = "gl" | "es" | "en";

export function describeFactor(factor: IpsFactor, locale: IpsLocale): string {
  switch (factor.code) {
    case "wind":
      return locale === "en"
        ? `Sustained wind ${factor.value?.toFixed(0)} kn`
        : locale === "gl"
        ? `Vento sostido ${factor.value?.toFixed(0)} kn`
        : `Viento sostenido ${factor.value?.toFixed(0)} kn`;
    case "gust":
      return locale === "en"
        ? `Gusts ${factor.value?.toFixed(0)} kn`
        : locale === "gl"
        ? `Refachos ${factor.value?.toFixed(0)} kn`
        : `Rachas ${factor.value?.toFixed(0)} kn`;
    case "waves":
      return locale === "en"
        ? `Significant wave ${factor.value?.toFixed(1)} m`
        : locale === "gl"
        ? `Ondada ${factor.value?.toFixed(1)} m`
        : `Oleaje ${factor.value?.toFixed(1)} m`;
    case "visibility": {
      const km = factor.value != null ? (factor.value / 1000).toFixed(1) : "?";
      return locale === "en"
        ? `Visibility ${km} km`
        : locale === "gl"
        ? `Visibilidade ${km} km`
        : `Visibilidad ${km} km`;
    }
    case "alert":
      return locale === "en" ? "Official alert active" : locale === "gl" ? "Alerta oficial activa" : "Alerta oficial activa";
    case "zone":
      if (factor.level >= 2) {
        return locale === "en"
          ? "Exposed zone: minimum high risk (**)"
          : locale === "gl"
          ? "Zona exposta: mínimo risco alto (**)"
          : "Zona expuesta: mínimo riesgo alto (**)";
      }
      return locale === "en"
        ? "Water activity: minimum caution (*)"
        : locale === "gl"
        ? "Actividade na auga: mínimo precaución (*)"
        : "Actividad en el agua: mínimo precaución (*)";
    case "missing": {
      const list = (factor.missing ?? []).map((m) => VARIABLE_LABEL[m][locale]).join(", ");
      return locale === "en"
        ? `Missing data: ${list} · IPS incomplete`
        : locale === "gl"
        ? `Datos incompletos: ${list} · IPS incompleto`
        : `Datos incompletos: ${list} · IPS incompleto`;
    }
    case "override":
      return locale === "en"
        ? "Manual override by the safety guardian"
        : locale === "gl"
        ? "Anulación manual do gardián de seguridade"
        : "Anulación manual del guardián de seguridad";
    default:
      return "";
  }
}

/** WMO weather code → etiqueta corta localizada. */
export function weatherCodeLabel(code: number | null | undefined, locale: IpsLocale): string {
  if (code == null) return "—";
  if (code === 0) return locale === "en" ? "Clear" : locale === "gl" ? "Despexado" : "Despejado";
  if (code <= 2) return locale === "en" ? "Partly cloudy" : locale === "gl" ? "Pouco nubrado" : "Poco nuboso";
  if (code === 3) return locale === "en" ? "Overcast" : "Nubrado";
  if (code === 45 || code === 48) return locale === "en" ? "Fog" : locale === "gl" ? "Néboa" : "Niebla";
  if (code >= 51 && code <= 57) return locale === "en" ? "Drizzle" : locale === "gl" ? "Orballo" : "Llovizna";
  if (code >= 61 && code <= 67) return locale === "en" ? "Rain" : locale === "gl" ? "Chuvia" : "Lluvia";
  if (code >= 71 && code <= 77) return locale === "en" ? "Snow" : locale === "gl" ? "Neve" : "Nieve";
  if (code >= 80 && code <= 82) return locale === "en" ? "Showers" : locale === "gl" ? "Chuvascos" : "Chubascos";
  if (code >= 95) return locale === "en" ? "Thunderstorm" : locale === "gl" ? "Treboá" : "Tormenta";
  return locale === "en" ? "Variable" : "Variable";
}

/** Comprueba que una anulación manual expire como máximo en 6 h (regla v3.0). */
export function isValidOverrideWindow(expiresAt: string, now: Date = new Date()): { ok: boolean; error?: string } {
  const t = new Date(expiresAt).getTime();
  if (!Number.isFinite(t)) return { ok: false, error: "Fecha de caducidad no válida" };
  if (t <= now.getTime()) return { ok: false, error: "La caducidad debe ser futura" };
  if (t - now.getTime() > 6 * 60 * 60 * 1000) return { ok: false, error: "La caducidad máxima es de 6 horas" };
  return { ok: true };
}

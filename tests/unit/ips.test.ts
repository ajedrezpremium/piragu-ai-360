import { describe, expect, it } from "vitest";
import {
  EMPTY_OBSERVATION,
  alertLevel,
  computeIps,
  gustLevel,
  isValidOverrideWindow,
  visibilityLevel,
  waveLevel,
  weatherCodeLabel,
  windLevel,
  type ZoneObservation,
} from "@/lib/safety/ips";
import { SAFETY_ZONES, getSafetyZone } from "@/lib/safety/zones";

const NOW = new Date("2026-12-21T10:00:00.000Z");

function obs(partial: Partial<ZoneObservation>): ZoneObservation {
  return { ...EMPTY_OBSERVATION, ...partial };
}

const calmSea: ZoneObservation = obs({
  windKn: 4,
  gustKn: 8,
  waveM: 0.2,
  visibilityM: 20000,
  observedAt: "2026-12-21T10:00:00Z",
  source: "open-meteo",
});

describe("umbrales IPS", () => {
  it("viento sostenido: 10-15 kn *, 15-25 kn **, >=25 kn ***", () => {
    expect(windLevel(9.9)).toBe(0);
    expect(windLevel(10)).toBe(1);
    expect(windLevel(14.9)).toBe(1);
    expect(windLevel(15)).toBe(2);
    expect(windLevel(24.9)).toBe(2);
    expect(windLevel(25)).toBe(3);
  });

  it("rachas solo elevan con >=25 kn (**) y >=35 kn (***)", () => {
    expect(gustLevel(24)).toBe(0);
    expect(gustLevel(25)).toBe(2);
    expect(gustLevel(34.9)).toBe(2);
    expect(gustLevel(35)).toBe(3);
  });

  it("oleaje: <0,3 m sin efecto, 0,3-0,5 m *, 0,5-1,5 m **, >=1,5 m ***", () => {
    expect(waveLevel(0.2)).toBe(0);
    expect(waveLevel(0.3)).toBe(1);
    expect(waveLevel(0.5)).toBe(2);
    expect(waveLevel(1.5)).toBe(3);
  });

  it("visibilidad: <500 m ***, <2 km **, <5 km *, >=5 km sin efecto", () => {
    expect(visibilityLevel(200)).toBe(3);
    expect(visibilityLevel(1500)).toBe(2);
    expect(visibilityLevel(4000)).toBe(1);
    expect(visibilityLevel(8000)).toBe(0);
  });

  it("alertas oficiales: amarilla **, naranja/roja ***", () => {
    expect(alertLevel(null)).toBe(0);
    expect(alertLevel("amarilla")).toBe(2);
    expect(alertLevel("naranja")).toBe(3);
    expect(alertLevel("roja")).toBe(3);
  });
});

describe("computeIps", () => {
  const verducido = getSafetyZone("verducido")!;
  const bocana = getSafetyZone("bocana-vigo")!;
  const costa = getSafetyZone("costa-morte")!;

  it("condiciones de calma en ría interior dan * (mínimo estructural)", () => {
    const ria = getSafetyZone("arosa")!;
    const r = computeIps(ria, calmSea, { now: NOW });
    expect(r.level).toBe(1);
    expect(r.incomplete).toBe(false);
    expect(r.missing).toEqual([]);
  });

  it("viento fuerte eleva el nivel aunque la zona sea interior", () => {
    const r = computeIps(verducido, obs({ ...calmSea, windKn: 18 }), { now: NOW });
    expect(r.level).toBe(2);
    expect(r.factors.some((f) => f.code === "wind" && f.level === 2)).toBe(true);
  });

  it("toma el máximo entre todos los factores meteorológicos", () => {
    const r = computeIps(verducido, obs({ ...calmSea, windKn: 12, gustKn: 36, visibilityM: 300 }), { now: NOW });
    expect(r.level).toBe(3);
  });

  it("costa expuesta parte de ** incluso en calma", () => {
    const r = computeIps(costa, calmSea, { now: NOW });
    expect(r.level).toBe(2);
    expect(r.incomplete).toBe(false);
  });

  it("sin observación: IPS incompleto y nunca por debajo de *", () => {
    const r = computeIps(verducido, null, { now: NOW });
    expect(r.incomplete).toBe(true);
    expect(r.missing).toEqual(["wind", "visibility"]);
    expect(r.level).toBe(1);
    expect(r.factors.some((f) => f.code === "missing")).toBe(true);
  });

  it("bocas/corrientes (requiresComplete): sin datos nunca bajan de **", () => {
    const r = computeIps(bocana, null, { now: NOW });
    expect(r.incomplete).toBe(true);
    expect(r.missing).toContain("wind");
    expect(r.missing).toContain("waves");
    expect(r.missing).toContain("visibility");
    expect(r.level).toBe(2);
  });

  it("zona marina sin oleaje se considera incompleta", () => {
    const ria = getSafetyZone("vigo")!;
    const r = computeIps(ria, obs({ ...calmSea, waveM: null }), { now: NOW });
    expect(r.incomplete).toBe(true);
    expect(r.missing).toEqual(["waves"]);
  });

  it("una observación completa con viento fuerte prevalece sobre el mínimo por incompleto", () => {
    const r = computeIps(costa, obs({ ...calmSea, windKn: 26 }), { now: NOW });
    expect(r.level).toBe(3);
    expect(r.incomplete).toBe(false);
  });

  it("todas las zonas declaradas tienen id único y datos completos", () => {
    const ids = SAFETY_ZONES.map((z) => z.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const z of SAFETY_ZONES) {
      expect(z.name.gl.length).toBeGreaterThan(0);
      expect(z.name.es.length).toBeGreaterThan(0);
      expect(z.name.en.length).toBeGreaterThan(0);
      expect(z.lat).toBeGreaterThan(41);
      expect(z.lat).toBeLessThan(44.5);
      expect(z.lon).toBeGreaterThan(-10);
      expect(z.lon).toBeLessThan(-6.5);
    }
  });
});

describe("anulaciones manuales (override)", () => {
  const verducido = getSafetyZone("verducido")!;

  it("un override vigente sustituye el nivel calculado", () => {
    const r = computeIps(verducido, obs({ ...calmSea, windKn: 30 }), {
      now: NOW,
      override: { level: 1, reason: "Regata autorizada", expiresAt: "2026-12-21T12:00:00.000Z" },
    });
    expect(r.level).toBe(1);
    expect(r.override).not.toBeNull();
    expect(r.factors.some((f) => f.code === "override")).toBe(true);
  });

  it("un override caducado se ignora", () => {
    const r = computeIps(verducido, obs({ ...calmSea, windKn: 30 }), {
      now: NOW,
      override: { level: 1, reason: "Caducado", expiresAt: "2026-12-21T09:59:59.000Z" },
    });
    expect(r.level).toBe(3);
    expect(r.override).toBeNull();
  });

  it("valida ventana de caducidad: futura y máximo 6 h", () => {
    expect(isValidOverrideWindow("2026-12-21T11:00:00.000Z", NOW).ok).toBe(true);
    expect(isValidOverrideWindow("2026-12-21T09:00:00.000Z", NOW).ok).toBe(false);
    expect(isValidOverrideWindow("2026-12-21T16:00:00.000Z", NOW).ok).toBe(true);
    expect(isValidOverrideWindow("2026-12-21T16:00:01.000Z", NOW).ok).toBe(false);
    expect(isValidOverrideWindow("no-es-fecha", NOW).ok).toBe(false);
  });
});

describe("etiquetas meteorológicas", () => {
  it("traduce códigos WMO a gl/es/en", () => {
    expect(weatherCodeLabel(0, "es")).toBe("Despejado");
    expect(weatherCodeLabel(3, "en")).toBe("Overcast");
    expect(weatherCodeLabel(63, "gl")).toBe("Chuvia");
    expect(weatherCodeLabel(95, "es")).toBe("Tormenta");
    expect(weatherCodeLabel(null, "es")).toBe("—");
  });
});

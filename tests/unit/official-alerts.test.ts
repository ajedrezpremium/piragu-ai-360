import { describe, expect, it } from "vitest";
import {
  alertForZone,
  isGaliciaArea,
  normalizeArea,
  parseMeteoalarm,
  severityFromCap,
} from "@/lib/safety/official-alerts";

const NOW = new Date("2026-12-23T12:00:00Z");

function entry(opts: {
  area: string;
  event: string;
  severity: string;
  expires: string;
  identifier: string;
  emma?: string;
  onset?: string;
}) {
  return `<entry>
    <cap:geocode>
      <valueName>EMMA_ID</valueName>
      <value>${opts.emma ?? "ES999"}</value>
    </cap:geocode>
    <cap:areaDesc>${opts.area}</cap:areaDesc>
    <cap:event>${opts.event}</cap:event>
    <cap:severity>${opts.severity}</cap:severity>
    <cap:onset>${opts.onset ?? "2026-12-23T10:00:00+00:00"}</cap:onset>
    <cap:expires>${opts.expires}</cap:expires>
    <cap:identifier>${opts.identifier}</cap:identifier>
  </entry>`;
}

const FEED = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:cap="urn:oasis:names:tc:emergency:cap:1.2">
  <title>MeteoAlarm</title>
  ${entry({ area: "Costa - Rías Baixas", event: "Moderate coastalevent warning", severity: "Moderate", expires: "2026-12-24T12:59:59+00:00", identifier: "gal-1", emma: "ES857" })}
  ${entry({ area: "Centro de Lugo", event: "Severe fog warning", severity: "Severe", expires: "2026-12-24T08:59:59+00:00", identifier: "gal-2", emma: "ES207" })}
  ${entry({ area: "Costa - Menorca", event: "Moderate wind warning", severity: "Moderate", expires: "2026-12-24T01:59:59+00:00", identifier: "no-gal" })}
  ${entry({ area: "Rías Baixas", event: "Extreme wind warning", severity: "Extreme", expires: "2026-12-23T10:00:00+00:00", identifier: "caducado" })}
  ${entry({ area: "Costa - Rías Baixas", event: "Moderate coastalevent warning", severity: "Moderate", expires: "2026-12-24T12:59:59+00:00", identifier: "gal-1", emma: "ES857" })}
</feed>`;

describe("avisos oficiales (Meteoalarm/AEMET)", () => {
  it("filtra a Galicia, descarta caducados y duplicados", () => {
    const alerts = parseMeteoalarm(FEED, NOW);
    expect(alerts.map((a) => a.identifier)).toEqual(["gal-2", "gal-1"]);
  });

  it("ordena de más grave a menos y conserva área, código EMMA y caducidad", () => {
    const [first, second] = parseMeteoalarm(FEED, NOW);
    expect(first.severity).toBe("naranja");
    expect(first.area).toBe("Centro de Lugo");
    expect(second.severity).toBe("amarilla");
    expect(second.areaCode).toBe("ES857");
    expect(second.expires).toBe("2026-12-24T12:59:59+00:00");
  });

  it("mapea la severidad CAP a la escala de AEMET", () => {
    expect(severityFromCap("Extreme")).toBe("roja");
    expect(severityFromCap("Severe")).toBe("naranja");
    expect(severityFromCap("Moderate")).toBe("amarilla");
    expect(severityFromCap("Minor")).toBe("amarilla");
    expect(severityFromCap(null)).toBe("amarilla");
  });

  it("reconoce áreas de Galicia y descarta otras", () => {
    expect(isGaliciaArea("Costa - A Mariña")).toBe(true);
    expect(isGaliciaArea("Miño de Pontevedra")).toBe(true);
    expect(isGaliciaArea("Ribeira Sacra")).toBe(true);
    expect(isGaliciaArea("Costa - Menorca")).toBe(false);
    expect(isGaliciaArea("Meseta de Valladolid")).toBe(false);
    expect(isGaliciaArea("Valle del Guadalentín, Lorca y Águilas")).toBe(false);
  });

  it("normaliza tildes y mayúsculas", () => {
    expect(normalizeArea("Rías Baixas")).toBe("rias baixas");
    expect(normalizeArea("A CORUÑA")).toBe("a coruna");
  });

  it("asigna el aviso más grave a cada zona del IPS", () => {
    const alerts = parseMeteoalarm(FEED, NOW);
    expect(alertForZone("arosa", alerts)).toBe("amarilla");
    expect(alertForZone("costa-morte", alerts)).toBeNull();
    expect(alertForZone("ribeira-sacra", alerts)).toBe("naranja");
    expect(alertForZone("zona-inexistente", alerts)).toBeNull();
    expect(alertForZone("arosa", [])).toBeNull();
  });

  it("devuelve [] con una respuesta vacía o malformada", () => {
    expect(parseMeteoalarm("", NOW)).toEqual([]);
    expect(parseMeteoalarm("<feed><title>MeteoAlarm</title></feed>", NOW)).toEqual([]);
  });
});

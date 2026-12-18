// Sistema de balizas GPS / geolocalización de piraguas (V2.0)
// Demo: posiciones simuladas + cálculo real de distancia (Haversine) a zonas peligrosas.

export type Actividad = "entrenamiento" | "ocio" | "competicion";
export type EstadoBaliza = "normal" | "atencion" | "sos" | "sin_senal";

export type Baliza = {
  id: string;
  embarcacion: string;
  deportista: string;
  club: string;
  tipo: "K1" | "K2" | "C1" | "K4" | "Kayak Mar";
  actividad: Actividad;
  estado: EstadoBaliza;
  lat: number;
  lon: number;
  rumbo: number; // grados
  velocidadNudos: number;
  bateria: number; // %
  ultimaSenalSeg: number; // segundos desde la última señal
  zona: string;
};

export type ZonaPeligrosa = {
  id: string;
  nombre: { gl: string; es: string; en: string };
  tipo: "viento" | "oleaje" | "corriente" | "rocas" | "reserva" | "trafico";
  nivel: "alto" | "medio";
  lat: number;
  lon: number;
  radioKm: number;
  recomendacion: { gl: string; es: string; en: string };
};

export const GALICIA_BOUNDS = {
  minLat: 41.78,
  maxLat: 43.82,
  minLon: -9.35,
  maxLon: -6.68,
};

export const BALIZAS_INICIALES: Baliza[] = [
  {
    id: "BZ-001",
    embarcacion: "K1-Nelo-07",
    deportista: "Antía Gómez",
    club: "Club Kayak Tudense",
    tipo: "K1",
    actividad: "entrenamiento",
    estado: "normal",
    lat: 42.052,
    lon: -8.705,
    rumbo: 285,
    velocidadNudos: 6.8,
    bateria: 86,
    ultimaSenalSeg: 4,
    zona: "Miño - Tui",
  },
  {
    id: "BZ-002",
    embarcacion: "K1-Plastex-12",
    deportista: "Brais Fernández",
    club: "CM Rianxo",
    tipo: "K1",
    actividad: "entrenamiento",
    estado: "normal",
    lat: 42.548,
    lon: -8.795,
    rumbo: 310,
    velocidadNudos: 7.4,
    bateria: 71,
    ultimaSenalSeg: 7,
    zona: "Ría de Arousa",
  },
  {
    id: "BZ-003",
    embarcacion: "K2-Nelo-03",
    deportista: "Lucía Castro / Noa Varela",
    club: "Club Piragüismo Verducido",
    tipo: "K2",
    actividad: "entrenamiento",
    estado: "atencion",
    lat: 42.452,
    lon: -8.415,
    rumbo: 20,
    velocidadNudos: 5.1,
    bateria: 38,
    ultimaSenalSeg: 26,
    zona: "Embalse de Verducido",
  },
  {
    id: "BZ-004",
    embarcacion: "C1-01",
    deportista: "Martiño Ríos",
    club: "Náutico Pontevedra",
    tipo: "C1",
    actividad: "ocio",
    estado: "normal",
    lat: 42.418,
    lon: -8.672,
    rumbo: 195,
    velocidadNudos: 4.2,
    bateria: 92,
    ultimaSenalSeg: 5,
    zona: "Ría de Pontevedra",
  },
  {
    id: "BZ-005",
    embarcacion: "K1-Nelo-15",
    deportista: "Sabela Otero",
    club: "Piragüismo Cesantes",
    tipo: "K1",
    actividad: "ocio",
    estado: "normal",
    lat: 42.262,
    lon: -8.732,
    rumbo: 250,
    velocidadNudos: 5.8,
    bateria: 64,
    ultimaSenalSeg: 9,
    zona: "Ría de Vigo",
  },
  {
    id: "BZ-006",
    embarcacion: "Kayak Mar-04",
    deportista: "Xoán Pardo",
    club: "Club Náutico Finisterre",
    tipo: "Kayak Mar",
    actividad: "ocio",
    estado: "atencion",
    lat: 43.092,
    lon: -9.245,
    rumbo: 340,
    velocidadNudos: 3.6,
    bateria: 49,
    ultimaSenalSeg: 17,
    zona: "Costa da Morte",
  },
  {
    id: "BZ-007",
    embarcacion: "K4-Senior",
    deportista: "Equipo Absoluto FEGAPI",
    club: "Selección Galega",
    tipo: "K4",
    actividad: "competicion",
    estado: "normal",
    lat: 42.503,
    lon: -8.845,
    rumbo: 135,
    velocidadNudos: 8.9,
    bateria: 95,
    ultimaSenalSeg: 3,
    zona: "Ría de Arousa",
  },
  {
    id: "BZ-008",
    embarcacion: "K1-Vajda-22",
    deportista: "Iria Lamas",
    club: "Club Náutico Aldán",
    tipo: "K1",
    actividad: "ocio",
    estado: "normal",
    lat: 42.281,
    lon: -8.826,
    rumbo: 60,
    velocidadNudos: 4.8,
    bateria: 77,
    ultimaSenalSeg: 6,
    zona: "Ría de Aldán",
  },
  {
    id: "BZ-009",
    embarcacion: "K2-Mixto-08",
    deportista: "Uxía Souto / Pedro Estevo",
    club: "Club Piragüismo Ourense",
    tipo: "K2",
    actividad: "ocio",
    estado: "normal",
    lat: 42.425,
    lon: -7.672,
    rumbo: 110,
    velocidadNudos: 3.9,
    bateria: 81,
    ultimaSenalSeg: 8,
    zona: "Ribeira Sacra - Miño",
  },
  {
    id: "BZ-010",
    embarcacion: "Kayak Mar-09",
    deportista: "Clara Busto",
    club: "Club Náutico Riveira",
    tipo: "Kayak Mar",
    actividad: "ocio",
    estado: "sin_senal",
    lat: 42.565,
    lon: -8.985,
    rumbo: 80,
    velocidadNudos: 0,
    bateria: 12,
    ultimaSenalSeg: 540,
    zona: "Ría de Arousa",
  },
];

export const ZONAS_PELIGROSAS: ZonaPeligrosa[] = [
  {
    id: "zp-costa-morte",
    nombre: { gl: "Costa da Morte · Muxía", es: "Costa da Morte · Muxía", en: "Costa da Morte · Muxía" },
    tipo: "oleaje",
    nivel: "alto",
    lat: 43.12,
    lon: -9.25,
    radioKm: 16,
    recomendacion: {
      gl: "Non saír con viento > 25 km/h ou ondada > 1,2 m. Só palistas experimentados con chaleco e equipo de seguridade.",
      es: "No salir con viento > 25 km/h u ola > 1,2 m. Solo palistas experimentados con chaleco y equipo de seguridad.",
      en: "Do not go out with wind > 25 km/h or waves > 1.2 m. Experienced paddlers only with PFD and safety gear.",
    },
  },
  {
    id: "zp-costa-morte-sur",
    nombre: { gl: "Touriñán · Costa da Morte sur", es: "Touriñán · Costa da Morte sur", en: "Touriñán · southern Costa da Morte" },
    tipo: "viento",
    nivel: "alto",
    lat: 43.02,
    lon: -9.29,
    radioKm: 11,
    recomendacion: {
      gl: "Zona exposta a vento e mar de fondo. Consulta MeteoGalicia e evita saír só.",
      es: "Zona expuesta a viento y mar de fondo. Consulta MeteoGalicia y evita salir solo.",
      en: "Area exposed to wind and swell. Check MeteoGalicia and avoid going out alone.",
    },
  },
  {
    id: "zp-bateas-arousa",
    nombre: { gl: "Bateas e canles · Arousa", es: "Bateas y canales · Arousa", en: "Mussel rafts & channels · Arousa" },
    tipo: "trafico",
    nivel: "medio",
    lat: 42.51,
    lon: -8.86,
    radioKm: 9,
    recomendacion: {
      gl: "Atención a bateas, cabos e embarcacións de servizo. Mantén distancia e reduce velocidade.",
      es: "Atención a bateas, cabos y embarcaciones de servicio. Mantén distancia y reduce velocidad.",
      en: "Watch out for mussel rafts, ropes and service boats. Keep distance and reduce speed.",
    },
  },
  {
    id: "zp-bocana-vigo",
    nombre: { gl: "Bocana da Ría de Vigo · Cíes", es: "Bocana de la Ría de Vigo · Cíes", en: "Vigo estuary mouth · Cíes" },
    tipo: "corriente",
    nivel: "medio",
    lat: 42.22,
    lon: -8.88,
    radioKm: 10,
    recomendacion: {
      gl: "Correntes de marea fortes na bocana. Planifica a travesía con marea e avisa á autoridade portuaria/112.",
      es: "Corrientes de marea fuertes en la bocana. Planifica la travesía con marea y avisa a la autoridad portuaria/112.",
      en: "Strong tidal currents at the mouth. Plan the crossing with the tide and notify port authority/112.",
    },
  },
  {
    id: "zp-miño-presa",
    nombre: { gl: "Miño · zona de presa e cepos", es: "Miño · zona de presa y cepos", en: "Miño · dam and snags area" },
    tipo: "corriente",
    nivel: "medio",
    lat: 42.07,
    lon: -8.64,
    radioKm: 8,
    recomendacion: {
      gl: "Corrente variable e obstáculos sumerxidos. Evita achegarse á presa e consulta o caudal.",
      es: "Corriente variable y obstáculos sumergidos. Evita acercarse a la presa y consulta el caudal.",
      en: "Variable current and submerged obstacles. Avoid the dam area and check river flow.",
    },
  },
  {
    id: "zp-fisterra-rocas",
    nombre: { gl: "Fisterra · Cabo e rocas", es: "Fisterra · Cabo y rocas", en: "Fisterra · Cape and rocks" },
    tipo: "rocas",
    nivel: "medio",
    lat: 42.885,
    lon: -9.272,
    radioKm: 7,
    recomendacion: {
      gl: "Rocas, escollera e rebentío. Mantente a máis de 100 m da costa rochosa.",
      es: "Rocas, escollera y rompiente. Mantente a más de 100 m de la costa rocosa.",
      en: "Rocks, breakwater and surf. Stay more than 100 m away from the rocky coast.",
    },
  },
];

/** Proyección aproximada lat/lon -> coordenadas SVG (1000 x 640). */
export function projectToSvg(lat: number, lon: number, width = 1000, height = 640) {
  const x = ((lon - GALICIA_BOUNDS.minLon) / (GALICIA_BOUNDS.maxLon - GALICIA_BOUNDS.minLon)) * width;
  const y = ((GALICIA_BOUNDS.maxLat - lat) / (GALICIA_BOUNDS.maxLat - GALICIA_BOUNDS.minLat)) * height;
  return { x, y };
}

/** Distancia Haversine en km. */
export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Devuelve las zonas peligrosas en las que está o cerca está una baliza. */
export function zonasCercanas(lat: number, lon: number, factor = 1.25): ZonaPeligrosa[] {
  return ZONAS_PELIGROSAS.filter((z) => distanceKm(lat, lon, z.lat, z.lon) <= z.radioKm * factor);
}

/**
 * Polígono esquemático de Galicia (lon, lat) para el mapa SVG.
 * Es una silueta estilizada, no cartografía oficial.
 */
export const GALICIA_OUTLINE: [number, number][] = [
  [-8.41, 43.38], [-8.24, 43.49], [-7.95, 43.68], [-7.62, 43.66], [-7.22, 43.58],
  [-7.04, 43.53], [-6.92, 43.32], [-6.86, 43.05], [-7.0, 42.75], [-7.12, 42.45],
  [-7.05, 42.2], [-7.25, 41.98], [-7.55, 41.92], [-8.05, 41.87], [-8.45, 41.9],
  [-8.87, 41.87], [-8.92, 42.02], [-8.85, 42.16], [-8.75, 42.25], [-8.68, 42.38],
  [-8.78, 42.47], [-8.95, 42.42], [-9.05, 42.52], [-9.02, 42.72], [-9.1, 42.86],
  [-9.28, 42.98], [-9.2, 43.13], [-8.95, 43.25], [-8.82, 43.33], [-8.62, 43.34],
];

export const GALICIA_PATH_D =
  GALICIA_OUTLINE.map(([lon, lat], i) => {
    const p = projectToSvg(lat, lon);
    return `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(" ") + " Z";

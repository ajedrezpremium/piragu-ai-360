// Zonas de práctica y zonas de riesgo para el Índice de Peligrosidad de Salida (IPS).
// Las coordenadas son puntos de referencia del centro de cada zona (no cartografía oficial).

export type LocalizedText = { gl: string; es: string; en: string };

export type SafetyZoneKind = "estuary" | "coastal" | "river" | "reservoir";

export type SafetyZone = {
  id: string;
  name: LocalizedText;
  shortName: LocalizedText;
  lat: number;
  lon: number;
  kind: SafetyZoneKind;
  /** true si recibe oleaje marino (se consulta la API marina) */
  marine: boolean;
  /** peligros estructurales de la zona (informativo y usado en la ficha) */
  hazards: Array<"viento" | "oleaje" | "corriente" | "rocas" | "trafico" | "reserva">;
  /** nivel mínimo del IPS por la geometría/peligros de la propia zona (1 = *, 2 = **) */
  zoneFloor: 1 | 2;
  /** bocas, corrientes o costa expuesta: si faltan datos, el IPS no baja de ** */
  requiresComplete: boolean;
};

export const SAFETY_ZONES: SafetyZone[] = [
  {
    id: "costa-morte",
    name: { gl: "Costa da Morte · Muxía", es: "Costa da Morte · Muxía", en: "Costa da Morte · Muxía" },
    shortName: { gl: "Muxía", es: "Muxía", en: "Muxía" },
    lat: 43.12,
    lon: -9.25,
    kind: "coastal",
    marine: true,
    hazards: ["oleaje", "viento"],
    zoneFloor: 2,
    requiresComplete: true,
  },
  {
    id: "tourinan",
    name: { gl: "Touriñán · Costa da Morte sur", es: "Touriñán · Costa da Morte sur", en: "Touriñán · southern Costa da Morte" },
    shortName: { gl: "Touriñán", es: "Touriñán", en: "Touriñán" },
    lat: 43.02,
    lon: -9.29,
    kind: "coastal",
    marine: true,
    hazards: ["viento", "oleaje"],
    zoneFloor: 2,
    requiresComplete: true,
  },
  {
    id: "fisterra",
    name: { gl: "Fisterra · Cabo e rocas", es: "Fisterra · Cabo y rocas", en: "Fisterra · Cape and rocks" },
    shortName: { gl: "Fisterra", es: "Fisterra", en: "Fisterra" },
    lat: 42.885,
    lon: -9.272,
    kind: "coastal",
    marine: true,
    hazards: ["rocas", "oleaje"],
    zoneFloor: 1,
    requiresComplete: true,
  },
  {
    id: "bocana-vigo",
    name: { gl: "Bocana da Ría de Vigo · Cíes", es: "Bocana de la Ría de Vigo · Cíes", en: "Vigo estuary mouth · Cíes" },
    shortName: { gl: "Bocana de Vigo", es: "Bocana de Vigo", en: "Vigo mouth" },
    lat: 42.22,
    lon: -8.88,
    kind: "estuary",
    marine: true,
    hazards: ["corriente", "trafico"],
    zoneFloor: 1,
    requiresComplete: true,
  },
  {
    id: "arosa",
    name: { gl: "Ría de Arousa · bateas", es: "Ría de Arousa · bateas", en: "Ría de Arousa · mussel rafts" },
    shortName: { gl: "Arousa", es: "Arousa", en: "Arousa" },
    lat: 42.51,
    lon: -8.86,
    kind: "estuary",
    marine: true,
    hazards: ["trafico"],
    zoneFloor: 1,
    requiresComplete: false,
  },
  {
    id: "vigo",
    name: { gl: "Ría de Vigo", es: "Ría de Vigo", en: "Ría de Vigo" },
    shortName: { gl: "Vigo", es: "Vigo", en: "Vigo" },
    lat: 42.26,
    lon: -8.73,
    kind: "estuary",
    marine: true,
    hazards: [],
    zoneFloor: 1,
    requiresComplete: false,
  },
  {
    id: "pontevedra",
    name: { gl: "Ría de Pontevedra", es: "Ría de Pontevedra", en: "Ría de Pontevedra" },
    shortName: { gl: "Pontevedra", es: "Pontevedra", en: "Pontevedra" },
    lat: 42.42,
    lon: -8.67,
    kind: "estuary",
    marine: true,
    hazards: [],
    zoneFloor: 1,
    requiresComplete: false,
  },
  {
    id: "aldan",
    name: { gl: "Ría de Aldán", es: "Ría de Aldán", en: "Ría de Aldán" },
    shortName: { gl: "Aldán", es: "Aldán", en: "Aldán" },
    lat: 42.28,
    lon: -8.82,
    kind: "estuary",
    marine: true,
    hazards: [],
    zoneFloor: 1,
    requiresComplete: false,
  },
  {
    id: "mino-tui",
    name: { gl: "Miño · Tui", es: "Miño · Tui", en: "Miño · Tui" },
    shortName: { gl: "Miño-Tui", es: "Miño-Tui", en: "Miño-Tui" },
    lat: 42.05,
    lon: -8.7,
    kind: "river",
    marine: false,
    hazards: ["corriente"],
    zoneFloor: 1,
    requiresComplete: true,
  },
  {
    id: "mino-presa",
    name: { gl: "Miño · zona de presa e cepos", es: "Miño · zona de presa y cepos", en: "Miño · dam and snags area" },
    shortName: { gl: "Presa do Miño", es: "Presa del Miño", en: "Miño dam" },
    lat: 42.07,
    lon: -8.64,
    kind: "river",
    marine: false,
    hazards: ["corriente"],
    zoneFloor: 1,
    requiresComplete: true,
  },
  {
    id: "ribeira-sacra",
    name: { gl: "Ribeira Sacra · Miño", es: "Ribeira Sacra · Miño", en: "Ribeira Sacra · Miño" },
    shortName: { gl: "Ribeira Sacra", es: "Ribeira Sacra", en: "Ribeira Sacra" },
    lat: 42.43,
    lon: -7.67,
    kind: "river",
    marine: false,
    hazards: ["corriente"],
    zoneFloor: 1,
    requiresComplete: true,
  },
  {
    id: "verducido",
    name: { gl: "Embalse de Verducido", es: "Embalse de Verducido", en: "Verducido reservoir" },
    shortName: { gl: "Verducido", es: "Verducido", en: "Verducido" },
    lat: 42.452,
    lon: -8.415,
    kind: "reservoir",
    marine: false,
    hazards: [],
    zoneFloor: 1,
    requiresComplete: false,
  },
];

export const SAFETY_ZONE_IDS = SAFETY_ZONES.map((z) => z.id);

export function getSafetyZone(id: string): SafetyZone | undefined {
  return SAFETY_ZONES.find((z) => z.id === id);
}

export const ZONE_KIND_LABEL: Record<SafetyZoneKind, LocalizedText> = {
  estuary: { gl: "Ría", es: "Ría", en: "Estuary" },
  coastal: { gl: "Costa exposta", es: "Costa expuesta", en: "Exposed coast" },
  river: { gl: "Río", es: "Río", en: "River" },
  reservoir: { gl: "Encoro", es: "Embalse", en: "Reservoir" },
};

export const HAZARD_LABEL: Record<SafetyZone["hazards"][number], LocalizedText> = {
  viento: { gl: "Vento", es: "Viento", en: "Wind" },
  oleaje: { gl: "Oleaxe", es: "Oleaje", en: "Waves" },
  corriente: { gl: "Corrente", es: "Corriente", en: "Current" },
  rocas: { gl: "Rocas", es: "Rocas", en: "Rocks" },
  trafico: { gl: "Tráfico", es: "Tráfico", en: "Traffic" },
  reserva: { gl: "Reserva", es: "Reserva", en: "Reserve" },
};

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Battery,
  CheckCircle2,
  Clock,
  Compass,
  Crosshair,
  Gauge,
  Loader2,
  Map as MapIcon,
  MapPin,
  Navigation,
  Pause,
  Phone,
  Play,
  Radio,
  RotateCcw,
  Search,
  Shield,
  Users,
  X,
} from "lucide-react";
import { IpsBoard } from "@/components/IpsBoard";
import { cn } from "@/lib/utils";
import {
  BALIZAS_INICIALES,
  GALICIA_BOUNDS,
  GALICIA_PATH_D,
  ZONAS_PELIGROSAS,
  distanceKm,
  projectToSvg,
  zonasCercanas,
  type Actividad,
  type Baliza,
  type EstadoBaliza,
  type ZonaPeligrosa,
} from "@/lib/data/balizas";
import { useSettings, type Locale } from "@/components/SettingsProvider";

const MAP_W = 1000;
const MAP_H = 640;
const MID_LAT_RAD = (((GALICIA_BOUNDS.minLat + GALICIA_BOUNDS.maxLat) / 2) * Math.PI) / 180;
const X_PER_KM = MAP_W / ((GALICIA_BOUNDS.maxLon - GALICIA_BOUNDS.minLon) * 111.32 * Math.cos(MID_LAT_RAD));
const Y_PER_KM = MAP_H / ((GALICIA_BOUNDS.maxLat - GALICIA_BOUNDS.minLat) * 110.57);

type RiskLevel = "critical" | "warning" | "watch" | "ok";
type ActivityFilter = "todas" | Actividad;
type StatusFilter = "todos" | EstadoBaliza;

type RiskAssessment = {
  level: RiskLevel;
  inside: { zona: ZonaPeligrosa; distancia: number }[];
  nearby: { zona: ZonaPeligrosa; distancia: number }[];
  nearest: { zona: ZonaPeligrosa; distancia: number };
};

type GeoState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ok"; lat: number; lon: number; accuracy: number }
  | { status: "error"; reason: "denied" | "unavailable" | "unsupported" };

const COPY = {
  gl: {
    kicker: "V2.0 · Seguridade intelixente",
    title: "Balizas GPS e zonas perigosas",
    desc: "Seguimento xeolocalizado de cada piragua —adestramento, ocio e competición— cun mapa de zonas perigosas e avisos de proximidade. Demo con posicións simuladas e cálculo real de distancias.",
    live: "EN VIVO",
    paused: "PAUSADO",
    liveOn: "Pausar seguimento",
    liveOff: "Reanudar seguimento",
    kpiActive: "Balizas activas",
    kpiTraining: "Adestramento",
    kpiLeisure: "Ocio",
    kpiComp: "Competición",
    kpiAlerts: "En alerta",
    kpiAlertsNote: "dentro ou preto de zona",
    kpiZones: "Zonas perigosas",
    filterTitle: "Filtros de seguimento",
    searchLabel: "Buscar baliza",
    searchPlaceholder: "Busca por embarcación, deportista, club ou zona…",
    activityAll: "Todas",
    statusAll: "Todos os estados",
    clear: "Limpiar",
    results: (n: number) => `${n} ${n === 1 ? "baliza visible" : "balizas visibles"}`,
    mapTitle: "Mapa de seguimento",
    mapSub: "Posicións e rumbo simulados · actualización cada 4 s",
    mapAria: "Mapa esquemático de Galicia con balizas GPS e zonas perigosas",
    ocean: "OCÉANO ATLÁNTICO",
    cantabrico: "MAR CANTÁBRICO",
    mapDemo: "Mapa esquemático · non é cartografía oficial",
    layersZones: "Zonas perigosas",
    layersBeacons: "Balizas",
    legendOk: "Normal",
    legendWatch: "Vixilancia",
    legendWarning: "Atención",
    legendCritical: "Crítico / SOS",
    legendZone: "Zona perigosa",
    emptyFiltered: "Non hai balizas que coincidan cos filtros.",
    detailTitle: "Baliza seleccionada",
    detailEmpty: "Selecciona unha baliza no mapa ou na lista.",
    athlete: "Deportista / tripulación",
    club: "Club",
    boat: "Embarcación",
    activity: "Actividade",
    zone: "Zona",
    coords: "Coordenadas",
    speed: "Velocidade",
    heading: "Rumbo",
    battery: "Batería",
    lastSignal: "Última sinal",
    batteryLow: "Batería baixa",
    riskTitle: "Avaliación de risco",
    insideZone: "Dentro da zona",
    nearZone: "Preto da zona",
    outsideZones: "Fóra de zonas perigosas",
    outsideZonesDesc: "A baliza está fóra das zonas perigosas rexistradas.",
    insideZonesDesc: "A baliza está dentro dunha zona perigosa. Activa o protocolo de seguridade e valora saír da zona.",
    nearest: "Zona máis próxima",
    radius: "radio",
    recommendation: "Recomendación",
    sosOn: "Activar SOS (demo)",
    sosOff: "Desactivar SOS",
    sosNotice: (boat: string) => `SOS simulado activado para ${boat}. Nunha emerxencia real chama ao 112.`,
    sosOffNotice: (boat: string) => `Simulación SOS desactivada para ${boat}.`,
    listTitle: "Balizas rexistradas",
    listSub: "Selecciona unha tarxeta para centrar a baliza no mapa e no panel de detalle.",
    select: "Seleccionar baliza",
    zonesTitle: "Zonas perigosas",
    zonesSub: "Zonas de referencia con radio de seguridade e recomendacións asociadas.",
    geoTitle: "A miña posición",
    geoDesc: "Comproba co navegador se estás dentro ou preto dalgunha zona perigosa rexistrada.",
    geoButton: "Comprobar a miña posición",
    geoLoading: "Localizando…",
    geoDenied: "Non se concedeu permiso de localización. Podes activalo nas preferencias do navegador.",
    geoUnavailable: "Non foi posible obter a túa posición. Comproba o GPS ou a conexión.",
    geoUnsupported: "Este navegador non soporta xeolocalización.",
    geoAccuracy: "Precisión aprox.",
    geoOutside: "Estás fóra das zonas perigosas rexistradas en Galicia.",
    geoInside: "Estás dentro dunha zona perigosa.",
    geoNear: "Estás preto dunha zona perigosa.",
    geoNearest: "Zona máis próxima",
    geoPrivacy: "A localización procésase só no teu navegador e non se envía nin se garda.",
    demoNote: "Demo: as posicións das balizas son simuladas e as distancias a zonas perigosas calcúlanse con Haversine. Nunha contorna real, as balizas enviarían telemetría a Supabase e as alertas ao responsable de seguridade.",
  },
  es: {
    kicker: "V2.0 · Seguridad inteligente",
    title: "Balizas GPS y zonas peligrosas",
    desc: "Seguimiento geolocalizado de cada piragua —entrenamiento, ocio y competición— con un mapa de zonas peligrosas y avisos de proximidad. Demo con posiciones simuladas y cálculo real de distancias.",
    live: "EN VIVO",
    paused: "PAUSADO",
    liveOn: "Pausar seguimiento",
    liveOff: "Reanudar seguimiento",
    kpiActive: "Balizas activas",
    kpiTraining: "Entrenamiento",
    kpiLeisure: "Ocio",
    kpiComp: "Competición",
    kpiAlerts: "En alerta",
    kpiAlertsNote: "dentro o cerca de zona",
    kpiZones: "Zonas peligrosas",
    filterTitle: "Filtros de seguimiento",
    searchLabel: "Buscar baliza",
    searchPlaceholder: "Busca por embarcación, deportista, club o zona…",
    activityAll: "Todas",
    statusAll: "Todos los estados",
    clear: "Limpiar",
    results: (n: number) => `${n} ${n === 1 ? "baliza visible" : "balizas visibles"}`,
    mapTitle: "Mapa de seguimiento",
    mapSub: "Posiciones y rumbo simulados · actualización cada 4 s",
    mapAria: "Mapa esquemático de Galicia con balizas GPS y zonas peligrosas",
    ocean: "OCÉANO ATLÁNTICO",
    cantabrico: "MAR CANTÁBRICO",
    mapDemo: "Mapa esquemático · no es cartografía oficial",
    layersZones: "Zonas peligrosas",
    layersBeacons: "Balizas",
    legendOk: "Normal",
    legendWatch: "Vigilancia",
    legendWarning: "Atención",
    legendCritical: "Crítico / SOS",
    legendZone: "Zona peligrosa",
    emptyFiltered: "No hay balizas que coincidan con los filtros.",
    detailTitle: "Baliza seleccionada",
    detailEmpty: "Selecciona una baliza en el mapa o en la lista.",
    athlete: "Deportista / tripulación",
    club: "Club",
    boat: "Embarcación",
    activity: "Actividad",
    zone: "Zona",
    coords: "Coordenadas",
    speed: "Velocidad",
    heading: "Rumbo",
    battery: "Batería",
    lastSignal: "Última señal",
    batteryLow: "Batería baja",
    riskTitle: "Evaluación de riesgo",
    insideZone: "Dentro de la zona",
    nearZone: "Cerca de la zona",
    outsideZones: "Fuera de zonas peligrosas",
    outsideZonesDesc: "La baliza está fuera de las zonas peligrosas registradas.",
    insideZonesDesc: "La baliza está dentro de una zona peligrosa. Activa el protocolo de seguridad y valora salir de la zona.",
    nearest: "Zona más próxima",
    radius: "radio",
    recommendation: "Recomendación",
    sosOn: "Activar SOS (demo)",
    sosOff: "Desactivar SOS",
    sosNotice: (boat: string) => `SOS simulado activado para ${boat}. En una emergencia real llama al 112.`,
    sosOffNotice: (boat: string) => `Simulación SOS desactivada para ${boat}.`,
    listTitle: "Balizas registradas",
    listSub: "Selecciona una tarjeta para centrar la baliza en el mapa y en el panel de detalle.",
    select: "Seleccionar baliza",
    zonesTitle: "Zonas peligrosas",
    zonesSub: "Zonas de referencia con radio de seguridad y recomendaciones asociadas.",
    geoTitle: "Mi posición",
    geoDesc: "Comprueba con el navegador si estás dentro o cerca de alguna zona peligrosa registrada.",
    geoButton: "Comprobar mi posición",
    geoLoading: "Localizando…",
    geoDenied: "No se concedió permiso de localización. Puedes activarlo en las preferencias del navegador.",
    geoUnavailable: "No fue posible obtener tu posición. Comprueba el GPS o la conexión.",
    geoUnsupported: "Este navegador no soporta geolocalización.",
    geoAccuracy: "Precisión aprox.",
    geoOutside: "Estás fuera de las zonas peligrosas registradas en Galicia.",
    geoInside: "Estás dentro de una zona peligrosa.",
    geoNear: "Estás cerca de una zona peligrosa.",
    geoNearest: "Zona más próxima",
    geoPrivacy: "La localización se procesa solo en tu navegador y no se envía ni se guarda.",
    demoNote: "Demo: las posiciones de las balizas son simuladas y las distancias a zonas peligrosas se calculan con Haversine. En un entorno real, las balizas enviarían telemetría a Supabase y las alertas al responsable de seguridad.",
  },
  en: {
    kicker: "V2.0 · Smart safety",
    title: "GPS beacons and hazard zones",
    desc: "Geolocated tracking for every boat —training, leisure and competition— with a hazard-zone map and proximity warnings. Demo with simulated positions and real distance calculations.",
    live: "LIVE",
    paused: "PAUSED",
    liveOn: "Pause tracking",
    liveOff: "Resume tracking",
    kpiActive: "Active beacons",
    kpiTraining: "Training",
    kpiLeisure: "Leisure",
    kpiComp: "Competition",
    kpiAlerts: "On alert",
    kpiAlertsNote: "inside or near a zone",
    kpiZones: "Hazard zones",
    filterTitle: "Tracking filters",
    searchLabel: "Search beacons",
    searchPlaceholder: "Search by boat, athlete, club or zone…",
    activityAll: "All",
    statusAll: "All statuses",
    clear: "Clear",
    results: (n: number) => `${n} visible ${n === 1 ? "beacon" : "beacons"}`,
    mapTitle: "Tracking map",
    mapSub: "Simulated positions and heading · updated every 4 s",
    mapAria: "Schematic map of Galicia with GPS beacons and hazard zones",
    ocean: "ATLANTIC OCEAN",
    cantabrico: "BAY OF BISCAY",
    mapDemo: "Schematic map · not official cartography",
    layersZones: "Hazard zones",
    layersBeacons: "Beacons",
    legendOk: "Normal",
    legendWatch: "Watch",
    legendWarning: "Caution",
    legendCritical: "Critical / SOS",
    legendZone: "Hazard zone",
    emptyFiltered: "No beacons match the current filters.",
    detailTitle: "Selected beacon",
    detailEmpty: "Select a beacon on the map or in the list.",
    athlete: "Athlete / crew",
    club: "Club",
    boat: "Boat",
    activity: "Activity",
    zone: "Zone",
    coords: "Coordinates",
    speed: "Speed",
    heading: "Heading",
    battery: "Battery",
    lastSignal: "Last signal",
    batteryLow: "Low battery",
    riskTitle: "Risk assessment",
    insideZone: "Inside zone",
    nearZone: "Near zone",
    outsideZones: "Outside hazard zones",
    outsideZonesDesc: "The beacon is outside all registered hazard zones.",
    insideZonesDesc: "The beacon is inside a hazard zone. Follow the safety protocol and consider leaving the area.",
    nearest: "Nearest zone",
    radius: "radius",
    recommendation: "Recommendation",
    sosOn: "Trigger SOS (demo)",
    sosOff: "Cancel SOS",
    sosNotice: (boat: string) => `Simulated SOS triggered for ${boat}. In a real emergency call 112.`,
    sosOffNotice: (boat: string) => `SOS simulation cancelled for ${boat}.`,
    listTitle: "Registered beacons",
    listSub: "Select a card to highlight the beacon on the map and in the detail panel.",
    select: "Select beacon",
    zonesTitle: "Hazard zones",
    zonesSub: "Reference zones with safety radius and associated recommendations.",
    geoTitle: "My location",
    geoDesc: "Use your browser to check whether you are inside or near a registered hazard zone.",
    geoButton: "Check my location",
    geoLoading: "Locating…",
    geoDenied: "Location permission was denied. You can enable it in your browser preferences.",
    geoUnavailable: "Your position could not be retrieved. Check GPS or your connection.",
    geoUnsupported: "This browser does not support geolocation.",
    geoAccuracy: "Approx. accuracy",
    geoOutside: "You are outside the hazard zones registered in Galicia.",
    geoInside: "You are inside a hazard zone.",
    geoNear: "You are near a hazard zone.",
    geoNearest: "Nearest zone",
    geoPrivacy: "Location is processed only in your browser and is never sent or stored.",
    demoNote: "Demo: beacon positions are simulated and distances to hazard zones are computed with Haversine. In a real deployment, beacons would send telemetry to Supabase and alerts to the safety officer.",
  },
} as const;

const STATE_LABEL: Record<EstadoBaliza, Record<Locale, string>> = {
  normal: { gl: "Normal", es: "Normal", en: "Normal" },
  atencion: { gl: "Atención", es: "Atención", en: "Attention" },
  sos: { gl: "SOS", es: "SOS", en: "SOS" },
  sin_senal: { gl: "Sen sinal", es: "Sin señal", en: "No signal" },
};

const ACTIVITY_LABEL: Record<Actividad, Record<Locale, string>> = {
  entrenamiento: { gl: "Adestramento", es: "Entrenamiento", en: "Training" },
  ocio: { gl: "Ocio", es: "Ocio", en: "Leisure" },
  competicion: { gl: "Competición", es: "Competición", en: "Competition" },
};

const RISK_LABEL: Record<RiskLevel, Record<Locale, string>> = {
  critical: { gl: "Risco crítico", es: "Riesgo crítico", en: "Critical risk" },
  warning: { gl: "Precaución", es: "Precaución", en: "Caution" },
  watch: { gl: "Vixilancia", es: "Vigilancia", en: "Watch" },
  ok: { gl: "Normal", es: "Normal", en: "Normal" },
};

const ZONE_KIND_LABEL: Record<ZonaPeligrosa["tipo"], Record<Locale, string>> = {
  viento: { gl: "Vento", es: "Viento", en: "Wind" },
  oleaje: { gl: "Oleaxe", es: "Oleaje", en: "Waves" },
  corriente: { gl: "Corrente", es: "Corriente", en: "Current" },
  rocas: { gl: "Rocas", es: "Rocas", en: "Rocks" },
  reserva: { gl: "Reserva", es: "Reserva", en: "Reserve" },
  trafico: { gl: "Tráfico", es: "Tráfico", en: "Traffic" },
};

const ZONE_LEVEL_LABEL: Record<ZonaPeligrosa["nivel"], Record<Locale, string>> = {
  alto: { gl: "Nivel alto", es: "Nivel alto", en: "High level" },
  medio: { gl: "Nivel medio", es: "Nivel medio", en: "Medium level" },
};

const RISK_COLOR: Record<RiskLevel, string> = {
  critical: "#fb7185",
  warning: "#fbbf24",
  watch: "#38bdf8",
  ok: "#34d399",
};

const RISK_BADGE: Record<RiskLevel, string> = {
  critical: "border-rose-400/30 bg-rose-500/15 text-rose-200",
  warning: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  watch: "border-sky-400/30 bg-sky-400/10 text-sky-200",
  ok: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
};

const STATE_DOT: Record<EstadoBaliza, string> = {
  normal: "bg-emerald-400",
  atencion: "bg-amber-400",
  sos: "bg-rose-400",
  sin_senal: "bg-slate-400",
};

const STATUS_OPTIONS: EstadoBaliza[] = ["normal", "atencion", "sos", "sin_senal"];
const ACTIVITY_OPTIONS: Actividad[] = ["entrenamiento", "ocio", "competicion"];

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function assessBeacon(beacon: Baliza): RiskAssessment {
  const withDistance = ZONAS_PELIGROSAS.map((zona) => ({
    zona,
    distancia: distanceKm(beacon.lat, beacon.lon, zona.lat, zona.lon),
  })).sort((a, b) => a.distancia - b.distancia);

  const inside = withDistance.filter((item) => item.distancia <= item.zona.radioKm);
  const nearby = withDistance.filter(
    (item) => item.distancia > item.zona.radioKm && item.distancia <= item.zona.radioKm * 1.35
  );

  let level: RiskLevel = "ok";
  if (beacon.estado === "sos" || inside.some((item) => item.zona.nivel === "alto")) {
    level = "critical";
  } else if (inside.length > 0 || beacon.estado === "atencion") {
    level = "warning";
  } else if (nearby.length > 0 || beacon.estado === "sin_senal" || beacon.bateria <= 20) {
    level = "watch";
  }

  return { level, inside, nearby, nearest: withDistance[0] };
}

function formatSignal(seconds: number, locale: Locale) {
  if (seconds < 60) {
    if (locale === "en") return `${seconds} s ago`;
    return locale === "gl" ? `hai ${seconds} s` : `hace ${seconds} s`;
  }
  const minutes = Math.floor(seconds / 60);
  if (locale === "en") return `${minutes} min ago`;
  return locale === "gl" ? `hai ${minutes} min` : `hace ${minutes} min`;
}

function formatDistance(km: number, locale: Locale) {
  const value = km < 10 ? Number(km.toFixed(1)) : Math.round(km);
  return value.toLocaleString(locale === "en" ? "en-GB" : "es-ES", {
    maximumFractionDigits: km < 10 ? 1 : 0,
  });
}

function formatCoord(lat: number, lon: number, locale: Locale) {
  const decimal = (value: number) => {
    const fixed = Math.abs(value).toFixed(4);
    return locale === "en" ? fixed : fixed.replace(".", ",");
  };
  const latHemisphere = lat >= 0 ? "N" : "S";
  const lonHemisphere = lon >= 0 ? (locale === "en" ? "E" : "L") : locale === "en" ? "W" : "O";
  return `${decimal(lat)}° ${latHemisphere} · ${decimal(lon)}° ${lonHemisphere}`;
}

function shortZoneName(zona: ZonaPeligrosa, locale: Locale) {
  return zona.nombre[locale].split("·")[0].trim();
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function BalizasPage() {
  const { settings } = useSettings();
  const locale: Locale = settings.locale;
  const copy = COPY[locale];

  const [balizas, setBalizas] = useState<Baliza[]>(BALIZAS_INICIALES);
  const [selectedId, setSelectedId] = useState("BZ-006");
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>("todas");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("todos");
  const [query, setQuery] = useState("");
  const [live, setLive] = useState(true);
  const [showZones, setShowZones] = useState(true);
  const [showBeacons, setShowBeacons] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [geo, setGeo] = useState<GeoState>({ status: "idle" });
  const sosPreviousRef = useRef<Record<string, EstadoBaliza>>({});

  // Simulated live telemetry: move each boat along its heading and refresh signal age.
  useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => {
      setBalizas((previous) =>
        previous.map((beacon) => {
          if (beacon.estado === "sin_senal") {
            return { ...beacon, ultimaSenalSeg: beacon.ultimaSenalSeg + 4 };
          }
          if (beacon.estado === "sos") {
            return { ...beacon, ultimaSenalSeg: 4 };
          }
          const stepKm = (beacon.velocidadNudos * 0.514444 * 4) / 1000;
          const headingRad = (beacon.rumbo * Math.PI) / 180;
          let lat = beacon.lat + (stepKm / 110.57) * Math.cos(headingRad);
          let lon =
            beacon.lon +
            (stepKm / (111.32 * Math.cos((beacon.lat * Math.PI) / 180))) * Math.sin(headingRad);
          let rumbo = beacon.rumbo;

          if (lat <= GALICIA_BOUNDS.minLat + 0.08 || lat >= GALICIA_BOUNDS.maxLat - 0.08) {
            rumbo = (180 - rumbo + 360) % 360;
            lat = clamp(lat, GALICIA_BOUNDS.minLat + 0.08, GALICIA_BOUNDS.maxLat - 0.08);
          }
          if (lon <= GALICIA_BOUNDS.minLon + 0.08 || lon >= GALICIA_BOUNDS.maxLon - 0.08) {
            rumbo = (360 - rumbo) % 360;
            lon = clamp(lon, GALICIA_BOUNDS.minLon + 0.08, GALICIA_BOUNDS.maxLon - 0.08);
          }
          return {
            ...beacon,
            lat,
            lon,
            rumbo,
            ultimaSenalSeg: ((beacon.ultimaSenalSeg + 4) % 24) || 4,
          };
        })
      );
    }, 4000);
    return () => window.clearInterval(timer);
  }, [live]);

  const risks = useMemo(() => {
    const map = new Map<string, RiskAssessment>();
    for (const beacon of balizas) map.set(beacon.id, assessBeacon(beacon));
    return map;
  }, [balizas]);

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    return balizas.filter((beacon) => {
      if (activityFilter !== "todas" && beacon.actividad !== activityFilter) return false;
      if (statusFilter !== "todos" && beacon.estado !== statusFilter) return false;
      if (!q) return true;
      const haystack = normalize(
        [beacon.embarcacion, beacon.deportista, beacon.club, beacon.zona, beacon.id, beacon.tipo, ACTIVITY_LABEL[beacon.actividad][locale]].join(" ")
      );
      return q.split(/\s+/).every((term) => haystack.includes(term));
    });
  }, [balizas, activityFilter, statusFilter, query, locale]);

  const selected = visible.find((beacon) => beacon.id === selectedId) ?? visible[0] ?? null;
  const selectedRisk = selected ? risks.get(selected.id) ?? null : null;
  const selectedInsideIds = useMemo(
    () => new Set(selectedRisk?.inside.map((item) => item.zona.id) ?? []),
    [selectedRisk]
  );

  const stats = useMemo(() => {
    const active = balizas.filter((beacon) => beacon.estado !== "sin_senal").length;
    const training = balizas.filter((beacon) => beacon.actividad === "entrenamiento").length;
    const leisure = balizas.filter((beacon) => beacon.actividad === "ocio").length;
    const competition = balizas.filter((beacon) => beacon.actividad === "competicion").length;
    const alerts = balizas.filter((beacon) => {
      const level = risks.get(beacon.id)?.level ?? "ok";
      return level === "critical" || level === "warning";
    }).length;
    return { active, training, leisure, competition, alerts };
  }, [balizas, risks]);

  const hasFilters = query.trim() !== "" || activityFilter !== "todas" || statusFilter !== "todos";

  function clearFilters() {
    setQuery("");
    setActivityFilter("todas");
    setStatusFilter("todos");
  }

  function toggleSos() {
    if (!selected) return;
    const current = selected;
    if (current.estado === "sos") {
      const previous = sosPreviousRef.current[current.id] ?? "normal";
      delete sosPreviousRef.current[current.id];
      setBalizas((items) =>
        items.map((beacon) => (beacon.id === current.id ? { ...beacon, estado: previous } : beacon))
      );
      setNotice(copy.sosOffNotice(current.embarcacion));
    } else {
      sosPreviousRef.current[current.id] = current.estado;
      setBalizas((items) =>
        items.map((beacon) => (beacon.id === current.id ? { ...beacon, estado: "sos" } : beacon))
      );
      setNotice(copy.sosNotice(current.embarcacion));
    }
  }

  function locateMe() {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGeo({ status: "error", reason: "unsupported" });
      return;
    }
    setGeo({ status: "loading" });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeo({
          status: "ok",
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => {
        setGeo({
          status: "error",
          reason: error.code === error.PERMISSION_DENIED ? "denied" : "unavailable",
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  const geoAssessment = useMemo(() => {
    if (geo.status !== "ok") return null;
    const withDistance = ZONAS_PELIGROSAS.map((zona) => ({
      zona,
      distancia: distanceKm(geo.lat, geo.lon, zona.lat, zona.lon),
    })).sort((a, b) => a.distancia - b.distancia);
    const inside = withDistance.filter((item) => item.distancia <= item.zona.radioKm);
    const nearby = withDistance.filter(
      (item) => item.distancia > item.zona.radioKm && item.distancia <= item.zona.radioKm * 1.35
    );
    return {
      nearest: withDistance[0],
      inside,
      nearby,
      status: inside.length > 0 ? "inside" : nearby.length > 0 ? "near" : "outside",
    } as const;
  }, [geo]);

  // Close the live-location helper gracefully if the browser blocks it.
  useEffect(() => {
    if (geo.status !== "loading") return;
    const timeout = window.setTimeout(() => {
      setGeo((current) => (current.status === "loading" ? { status: "error", reason: "unavailable" } : current));
    }, 12000);
    return () => window.clearTimeout(timeout);
  }, [geo.status]);

  const geoZonesCercanas = geo.status === "ok" ? zonasCercanas(geo.lat, geo.lon, 1.35) : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-cyan-electric">{copy.kicker}</p>
          <h1 className="flex items-center gap-3 text-3xl font-bold text-white">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-electric/10 text-cyan-electric ring-1 ring-cyan-electric/20">
              <Radio size={20} />
            </span>
            {copy.title}
          </h1>
          <p className="mt-3 leading-relaxed text-white/60">{copy.desc}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold",
              live
                ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                : "border-amber-400/30 bg-amber-400/10 text-amber-200"
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", live ? "animate-pulse bg-emerald-400" : "bg-amber-400")} />
            {live ? copy.live : copy.paused}
          </span>
          <button
            type="button"
            onClick={() => setLive((value) => !value)}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-white/75 transition hover:border-cyan-electric/30 hover:text-cyan-electric"
          >
            {live ? <Pause size={14} /> : <Play size={14} />}
            {live ? copy.liveOn : copy.liveOff}
          </button>
        </div>
      </header>

      {notice && (
        <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          <div className="flex items-start gap-2">
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-rose-300" />
            <p>{notice}</p>
          </div>
          <button type="button" onClick={() => setNotice(null)} className="text-rose-200/70 hover:text-rose-100" aria-label={copy.clear}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* KPI strip */}
      <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label={copy.filterTitle}>
        <Kpi label={copy.kpiActive} value={stats.active} icon={<Radio size={15} />} tone="cyan" />
        <Kpi label={copy.kpiTraining} value={stats.training} icon={<Activity size={15} />} tone="blue" />
        <Kpi label={copy.kpiLeisure} value={stats.leisure} icon={<Users size={15} />} tone="green" />
        <Kpi label={copy.kpiComp} value={stats.competition} icon={<Compass size={15} />} tone="violet" />
        <Kpi
          label={copy.kpiAlerts}
          value={stats.alerts}
          icon={<AlertTriangle size={15} />}
          tone="amber"
          note={copy.kpiAlertsNote}
        />
        <Kpi label={copy.kpiZones} value={ZONAS_PELIGROSAS.length} icon={<Shield size={15} />} tone="rose" />
      </section>

      {/* IPS real (compacto) */}
      <IpsBoard variant="compact" className="mb-6" />

      {/* Filters */}
      <section className="mb-6 rounded-2xl border border-white/10 bg-ocean-800/40 p-4 sm:p-5" aria-label={copy.filterTitle}>
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <label className="relative flex-1">
            <span className="sr-only">{copy.searchLabel}</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-9 pr-9 text-sm text-white outline-none placeholder:text-white/35 focus:border-cyan-electric/50"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={copy.clear}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-white/40 hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="balizas-estado">
              {copy.statusAll}
            </label>
            <select
              id="balizas-estado"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
              className="rounded-lg border border-white/10 bg-ocean-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-electric/50"
            >
              <option value="todos">{copy.statusAll}</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {STATE_LABEL[status][locale]}
                </option>
              ))}
            </select>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white/65 transition hover:border-cyan-electric/30 hover:text-cyan-electric"
              >
                <RotateCcw size={14} /> {copy.clear}
              </button>
            )}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActivityFilter("todas")}
            aria-pressed={activityFilter === "todas"}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition",
              activityFilter === "todas"
                ? "border-cyan-electric/50 bg-cyan-electric/15 text-cyan-electric"
                : "border-white/10 bg-white/5 text-white/60 hover:border-white/25 hover:text-white"
            )}
          >
            {copy.activityAll}
          </button>
          {ACTIVITY_OPTIONS.map((activity) => (
            <button
              key={activity}
              type="button"
              onClick={() => setActivityFilter(activity)}
              aria-pressed={activityFilter === activity}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                activityFilter === activity
                  ? "border-cyan-electric/50 bg-cyan-electric/15 text-cyan-electric"
                  : "border-white/10 bg-white/5 text-white/60 hover:border-white/25 hover:text-white"
              )}
            >
              {ACTIVITY_LABEL[activity][locale]}
            </button>
          ))}
          <span className="ml-auto text-xs text-white/45" aria-live="polite">
            {copy.results(visible.length)}
          </span>
        </div>
      </section>

      {/* Map + selected beacon */}
      <div className="mb-6 grid gap-6 xl:grid-cols-3">
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-ocean-800/40 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
            <div>
              <h2 className="flex items-center gap-2 font-semibold text-white">
                <MapIcon size={18} className="text-cyan-electric" /> {copy.mapTitle}
              </h2>
              <p className="mt-0.5 text-xs text-white/45">{copy.mapSub}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-white/65">
              <label className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={showZones}
                  onChange={(event) => setShowZones(event.target.checked)}
                  className="h-3.5 w-3.5 accent-cyan-electric"
                />
                {copy.layersZones}
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={showBeacons}
                  onChange={(event) => setShowBeacons(event.target.checked)}
                  className="h-3.5 w-3.5 accent-cyan-electric"
                />
                {copy.layersBeacons}
              </label>
            </div>
          </div>

          <div className="relative bg-[#041426]">
            <svg
              viewBox={`0 0 ${MAP_W} ${MAP_H}`}
              className="block h-auto w-full"
              role="img"
              aria-label={copy.mapAria}
            >
              <defs>
                <linearGradient id="balizas-ocean" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#071b36" />
                  <stop offset="1" stopColor="#03101f" />
                </linearGradient>
                <linearGradient id="balizas-land" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#12395b" />
                  <stop offset="1" stopColor="#0a223d" />
                </linearGradient>
                <pattern id="balizas-grid" width="80" height="80" patternUnits="userSpaceOnUse">
                  <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#53e0ff" strokeWidth="1" opacity="0.07" />
                </pattern>
              </defs>

              <rect width={MAP_W} height={MAP_H} fill="url(#balizas-ocean)" />
              <rect width={MAP_W} height={MAP_H} fill="url(#balizas-grid)" />

              <text x="115" y="470" fill="#8fd8ff" opacity="0.3" fontSize="20" fontWeight="700" letterSpacing="5" transform="rotate(-64 115 470)">
                {copy.ocean}
              </text>
              <text x="640" y="52" fill="#8fd8ff" opacity="0.3" fontSize="18" fontWeight="700" letterSpacing="5">
                {copy.cantabrico}
              </text>

              <path d={GALICIA_PATH_D} fill="url(#balizas-land)" stroke="#4fd8ff" strokeWidth="2.5" strokeLinejoin="round" />
              <path d={GALICIA_PATH_D} fill="none" stroke="#7ae7ff" strokeWidth="7" opacity="0.08" strokeLinejoin="round" />

              {showZones &&
                ZONAS_PELIGROSAS.map((zona) => {
                  const center = projectToSvg(zona.lat, zona.lon, MAP_W, MAP_H);
                  const rx = zona.radioKm * X_PER_KM;
                  const ry = zona.radioKm * Y_PER_KM;
                  const active = selectedInsideIds.has(zona.id);
                  const color = zona.nivel === "alto" ? "#fb7185" : "#fbbf24";
                  const labelY = center.y - ry - 8 < 20 ? center.y + ry + 20 : center.y - ry - 8;
                  return (
                    <g key={zona.id} pointerEvents="none">
                      <ellipse
                        cx={center.x}
                        cy={center.y}
                        rx={rx}
                        ry={ry}
                        fill={color}
                        fillOpacity={active ? 0.2 : 0.1}
                        stroke={color}
                        strokeWidth={active ? 3 : 1.8}
                        strokeDasharray="8 7"
                        strokeOpacity={active ? 0.95 : 0.65}
                      />
                      <text
                        x={clamp(center.x, 70, MAP_W - 70)}
                        y={labelY}
                        textAnchor="middle"
                        fill={zona.nivel === "alto" ? "#fecdd3" : "#fde68a"}
                        fontSize="15"
                        fontWeight="600"
                        stroke="#041426"
                        strokeWidth="4"
                        paintOrder="stroke"
                      >
                        {shortZoneName(zona, locale)}
                      </text>
                    </g>
                  );
                })}

              {showBeacons &&
                visible.map((beacon) => {
                  const point = projectToSvg(beacon.lat, beacon.lon, MAP_W, MAP_H);
                  const assessment = risks.get(beacon.id);
                  const level = assessment?.level ?? "ok";
                  const color = RISK_COLOR[level];
                  const isSelected = selected?.id === beacon.id;
                  return (
                    <g
                      key={beacon.id}
                      transform={`translate(${point.x} ${point.y})`}
                      role="button"
                      tabIndex={0}
                      aria-label={`${beacon.embarcacion} · ${beacon.deportista} · ${STATE_LABEL[beacon.estado][locale]}`}
                      onClick={() => setSelectedId(beacon.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setSelectedId(beacon.id);
                        }
                      }}
                      style={{ cursor: "pointer", outline: "none" }}
                    >
                      {/* Un solo nodo de texto: varios hijos adyacentes rompen la hidratación dentro de <title> SVG. */}
                      <title>{`${beacon.embarcacion} · ${beacon.deportista} · ${RISK_LABEL[level][locale]}`}</title>
                      <circle r="22" fill="transparent" />
                      {isSelected && (
                        <>
                          <circle r="25" fill="none" stroke={color} strokeWidth="2" opacity="0.35">
                            <animate attributeName="r" values="16;30;16" dur="2.6s" repeatCount="indefinite" />
                            <animate attributeName="opacity" values="0.7;0.05;0.7" dur="2.6s" repeatCount="indefinite" />
                          </circle>
                          <circle r="16" fill="none" stroke="#ffffff" strokeWidth="2.2" opacity="0.9" />
                        </>
                      )}
                      <circle r="12" fill={color} opacity="0.24" />
                      <path
                        d="M0 -18 L4.5 -10 L0 -12 L-4.5 -10 Z"
                        fill={color}
                        transform={`rotate(${beacon.rumbo})`}
                      />
                      <circle r="8" fill={color} stroke="#041426" strokeWidth="2.5" />
                      {level === "critical" && (
                        <circle r="13" fill="none" stroke={color} strokeWidth="2" opacity="0.75">
                          <animate attributeName="r" values="10;20;10" dur="1.4s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.9;0;0.9" dur="1.4s" repeatCount="indefinite" />
                        </circle>
                      )}
                      {isSelected && (
                        <text
                          x="14"
                          y="-11"
                          fill="#f0f9ff"
                          fontSize="15"
                          fontWeight="700"
                          stroke="#041426"
                          strokeWidth="4"
                          paintOrder="stroke"
                        >
                          {beacon.embarcacion}
                        </text>
                      )}
                    </g>
                  );
                })}

              {visible.length === 0 && (
                <text x={MAP_W / 2} y={MAP_H - 28} textAnchor="middle" fill="#cbd5e1" fontSize="17">
                  {copy.emptyFiltered}
                </text>
              )}
            </svg>
            <p className="absolute bottom-2 right-3 rounded bg-[#041426]/80 px-2 py-1 text-[10px] text-slate-400">
              {copy.mapDemo}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 px-4 py-3 text-[11px] text-white/55">
            <Legend color={RISK_COLOR.ok} label={copy.legendOk} />
            <Legend color={RISK_COLOR.watch} label={copy.legendWatch} />
            <Legend color={RISK_COLOR.warning} label={copy.legendWarning} />
            <Legend color={RISK_COLOR.critical} label={copy.legendCritical} />
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-5 rounded-full border border-dashed border-rose-300 bg-rose-400/20" />
              {copy.legendZone}
            </span>
          </div>
        </section>

        {/* Selected beacon detail */}
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-semibold text-white">
              <Navigation size={17} className="text-cyan-electric" /> {copy.detailTitle}
            </h2>
            {selected && (
              <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-white/50">
                {selected.id}
              </span>
            )}
          </div>

          {selected && selectedRisk ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-lg font-bold text-white">{selected.embarcacion}</p>
                  <p className="mt-0.5 text-xs text-white/50">{selected.tipo} · {selected.zona}</p>
                </div>
                <span className={cn("shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold", RISK_BADGE[selectedRisk.level])}>
                  {RISK_LABEL[selectedRisk.level][locale]}
                </span>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                <InfoRow label={copy.athlete} value={selected.deportista} icon={<Users size={13} />} />
                <InfoRow label={copy.club} value={selected.club} icon={<Shield size={13} />} />
                <InfoRow label={copy.activity} value={ACTIVITY_LABEL[selected.actividad][locale]} icon={<Activity size={13} />} />
                <InfoRow
                  label={copy.lastSignal}
                  value={formatSignal(selected.ultimaSenalSeg, locale)}
                  icon={<Clock size={13} />}
                />
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <p className="text-[10px] uppercase tracking-[0.16em] text-white/40">{copy.coords}</p>
                <p className="mt-1 font-mono text-sm text-white/85">{formatCoord(selected.lat, selected.lon, locale)}</p>
                <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="flex items-center gap-1 text-[10px] text-white/40"><Gauge size={11} /> {copy.speed}</p>
                    <p className="mt-0.5 font-semibold text-white/85">{selected.velocidadNudos.toFixed(1)} kn</p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1 text-[10px] text-white/40"><Navigation size={11} /> {copy.heading}</p>
                    <p className="mt-0.5 font-semibold text-white/85">{Math.round(selected.rumbo)}°</p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1 text-[10px] text-white/40"><Battery size={11} /> {copy.battery}</p>
                    <p
                      className={cn(
                        "mt-0.5 font-semibold",
                        selected.bateria <= 20 ? "text-rose-300" : selected.bateria <= 40 ? "text-amber-300" : "text-emerald-300"
                      )}
                    >
                      {selected.bateria}%
                    </p>
                  </div>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      selected.bateria <= 20 ? "bg-rose-400" : selected.bateria <= 40 ? "bg-amber-400" : "bg-emerald-400"
                    )}
                    style={{ width: `${clamp(selected.bateria, 0, 100)}%` }}
                  />
                </div>
                {selected.bateria <= 20 && <p className="mt-1.5 text-[10px] text-rose-300">{copy.batteryLow}</p>}
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-white">
                  <Shield size={15} className="text-cyan-electric" /> {copy.riskTitle}
                </h3>

                {selectedRisk.inside.length === 0 && selectedRisk.nearby.length === 0 ? (
                  <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3 text-xs text-emerald-100">
                    <p className="flex items-center gap-1.5 font-semibold text-emerald-300">
                      <CheckCircle2 size={14} /> {copy.outsideZones}
                    </p>
                    <p className="mt-1 text-white/60">{copy.outsideZonesDesc}</p>
                    <p className="mt-2 text-[11px] text-white/50">
                      {copy.nearest}: <span className="text-white/75">{selectedRisk.nearest.zona.nombre[locale]}</span> ·{" "}
                      {formatDistance(selectedRisk.nearest.distancia, locale)} km
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p
                      className={cn(
                        "rounded-lg border px-3 py-2 text-xs",
                        selectedRisk.level === "critical"
                          ? "border-rose-400/25 bg-rose-500/10 text-rose-100"
                          : "border-amber-400/25 bg-amber-400/[0.07] text-amber-100"
                      )}
                    >
                      {selectedRisk.inside.length > 0 ? copy.insideZonesDesc : `${copy.nearZone}. ${copy.outsideZonesDesc}`}
                    </p>
                    {[...selectedRisk.inside, ...selectedRisk.nearby].map(({ zona, distancia }) => {
                      const isInside = distancia <= zona.radioKm;
                      return (
                        <div
                          key={zona.id}
                          className={cn(
                            "rounded-xl border p-3",
                            isInside
                              ? zona.nivel === "alto"
                                ? "border-rose-400/25 bg-rose-500/[0.07]"
                                : "border-amber-400/25 bg-amber-400/[0.06]"
                              : "border-white/10 bg-white/[0.03]"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-white">{zona.nombre[locale]}</p>
                            <span
                              className={cn(
                                "shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold",
                                isInside
                                  ? "border-rose-400/30 bg-rose-500/15 text-rose-200"
                                  : "border-white/15 bg-white/5 text-white/60"
                              )}
                            >
                              {isInside ? copy.insideZone : copy.nearZone}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] text-white/45">
                            {ZONE_KIND_LABEL[zona.tipo][locale]} · {ZONE_LEVEL_LABEL[zona.nivel][locale]} · {copy.radius} {zona.radioKm} km ·{" "}
                            {formatDistance(distancia, locale)} km
                          </p>
                          <p className="mt-2 text-[11px] leading-relaxed text-white/65">
                            <span className="font-semibold text-white/80">{copy.recommendation}: </span>
                            {zona.recomendacion[locale]}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-2 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={toggleSos}
                  className={cn(
                    "flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition",
                    selected.estado === "sos"
                      ? "border border-white/15 bg-white/5 text-white/80 hover:bg-white/10"
                      : "bg-rescue/90 text-white hover:bg-rescue"
                  )}
                >
                  {selected.estado === "sos" ? <X size={15} /> : <AlertTriangle size={15} />}
                  {selected.estado === "sos" ? copy.sosOff : copy.sosOn}
                </button>
                {selected.estado === "sos" && (
                  <a
                    href="tel:112"
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
                  >
                    <Phone size={14} /> 112 · Salvamento Marítimo 900 202 202
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-white/15 p-4 text-sm text-white/50">{copy.detailEmpty}</p>
          )}
        </section>
      </div>

      {/* Beacon cards */}
      <section className="mb-6">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-white">
              <Radio size={19} className="text-cyan-electric" /> {copy.listTitle}
            </h2>
            <p className="mt-1 text-sm text-white/50">{copy.listSub}</p>
          </div>
        </div>
        {visible.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {visible.map((beacon) => {
              const risk = risks.get(beacon.id);
              const level = risk?.level ?? "ok";
              const isSelected = selected?.id === beacon.id;
              return (
                <button
                  key={beacon.id}
                  type="button"
                  onClick={() => setSelectedId(beacon.id)}
                  aria-pressed={isSelected}
                  aria-label={`${copy.select}: ${beacon.embarcacion} · ${beacon.deportista}`}
                  className={cn(
                    "rounded-2xl border p-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-electric/70",
                    isSelected
                      ? "border-cyan-electric/50 bg-cyan-electric/[0.08] shadow-glow"
                      : "border-white/10 bg-ocean-800/40 hover:border-white/25 hover:bg-ocean-800/65"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{beacon.embarcacion}</p>
                      <p className="mt-0.5 truncate text-[11px] text-white/50">{beacon.deportista}</p>
                    </div>
                    <span className={cn("mt-1 h-2.5 w-2.5 shrink-0 rounded-full", STATE_DOT[beacon.estado])} />
                  </div>
                  <p className="mt-2 truncate text-[11px] text-white/45">{beacon.club}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-white/65">
                      {ACTIVITY_LABEL[beacon.actividad][locale]}
                    </span>
                    <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-white/65">{beacon.zona}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <span className={cn("rounded-full border px-2 py-0.5 text-[9px] font-semibold", RISK_BADGE[level])}>
                      {RISK_LABEL[level][locale]}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 text-[10px]",
                        beacon.bateria <= 20 ? "text-rose-300" : "text-white/50"
                      )}
                    >
                      <Battery size={11} /> {beacon.bateria}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 bg-ocean-800/30 px-6 py-10 text-center">
            <Search size={24} className="mx-auto mb-3 text-white/35" />
            <p className="text-sm text-white/60">{copy.emptyFiltered}</p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-cyan-electric px-4 py-2 text-sm font-semibold text-ocean-950 transition hover:bg-cyan-glow"
            >
              <RotateCcw size={14} /> {copy.clear}
            </button>
          </div>
        )}
      </section>

      {/* Hazard zones + my location */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-ocean-800/40 p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Shield size={18} className="text-rose-300" /> {copy.zonesTitle}
          </h2>
          <p className="mt-1 text-sm text-white/50">{copy.zonesSub}</p>
          <div className="mt-4 space-y-3">
            {ZONAS_PELIGROSAS.map((zona) => (
              <article
                key={zona.id}
                className={cn(
                  "rounded-xl border p-4",
                  zona.nivel === "alto" ? "border-rose-400/25 bg-rose-500/[0.06]" : "border-amber-400/20 bg-amber-400/[0.04]"
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{zona.nombre[locale]}</h3>
                    <p className="mt-0.5 text-[11px] text-white/45">
                      {ZONE_KIND_LABEL[zona.tipo][locale]} · {ZONE_LEVEL_LABEL[zona.nivel][locale]} · {copy.radius} {zona.radioKm} km
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-white/55">
                    <MapPin size={10} /> {zona.lat.toFixed(2)}, {zona.lon.toFixed(2)}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-white/65">{zona.recomendacion[locale]}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-cyan-electric/20 bg-cyan-electric/[0.04] p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Crosshair size={18} className="text-cyan-electric" /> {copy.geoTitle}
          </h2>
          <p className="mt-1 text-sm text-white/55">{copy.geoDesc}</p>

          <button
            type="button"
            onClick={locateMe}
            disabled={geo.status === "loading"}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-cyan-electric px-4 py-2.5 text-sm font-semibold text-ocean-950 transition hover:bg-cyan-glow disabled:cursor-wait disabled:opacity-70"
          >
            {geo.status === "loading" ? <Loader2 size={16} className="animate-spin" /> : <Crosshair size={16} />}
            {geo.status === "loading" ? copy.geoLoading : copy.geoButton}
          </button>

          {geo.status === "error" && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/10 p-3 text-xs text-amber-100">
              <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-300" />
              <p>
                {geo.reason === "denied" && copy.geoDenied}
                {geo.reason === "unavailable" && copy.geoUnavailable}
                {geo.reason === "unsupported" && copy.geoUnsupported}
              </p>
            </div>
          )}

          {geo.status === "ok" && geoAssessment && (
            <div className="mt-4 space-y-3">
              <div
                className={cn(
                  "rounded-xl border p-4",
                  geoAssessment.status === "inside"
                    ? "border-rose-400/30 bg-rose-500/10"
                    : geoAssessment.status === "near"
                    ? "border-amber-400/30 bg-amber-400/10"
                    : "border-emerald-400/25 bg-emerald-400/[0.07]"
                )}
              >
                <p
                  className={cn(
                    "flex items-center gap-2 text-sm font-semibold",
                    geoAssessment.status === "inside"
                      ? "text-rose-200"
                      : geoAssessment.status === "near"
                      ? "text-amber-200"
                      : "text-emerald-200"
                  )}
                >
                  {geoAssessment.status === "inside" ? (
                    <AlertTriangle size={16} />
                  ) : geoAssessment.status === "near" ? (
                    <AlertTriangle size={16} />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                  {geoAssessment.status === "inside" && copy.geoInside}
                  {geoAssessment.status === "near" && copy.geoNear}
                  {geoAssessment.status === "outside" && copy.geoOutside}
                </p>
                <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-white/40">{copy.coords}</dt>
                    <dd className="mt-0.5 font-mono text-white/80">{formatCoord(geo.lat, geo.lon, locale)}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-white/40">{copy.geoAccuracy}</dt>
                    <dd className="mt-0.5 text-white/80">± {Math.round(geo.accuracy)} m</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[10px] uppercase tracking-wider text-white/40">{copy.geoNearest}</dt>
                    <dd className="mt-0.5 text-white/80">
                      {geoAssessment.nearest.zona.nombre[locale]} · {formatDistance(geoAssessment.nearest.distancia, locale)} km (
                      {copy.radius} {geoAssessment.nearest.zona.radioKm} km)
                    </dd>
                  </div>
                </dl>
                {geoZonesCercanas.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {geoZonesCercanas.map((zona) => (
                      <p key={zona.id} className="rounded-lg border border-white/10 bg-black/10 p-2.5 text-[11px] leading-relaxed text-white/75">
                        <span className="font-semibold text-white">{zona.nombre[locale]}: </span>
                        {zona.recomendacion[locale]}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-white/45">
            <MapPin size={12} className="mt-0.5 shrink-0 text-cyan-electric/70" />
            {copy.geoPrivacy}
          </p>
        </section>
      </div>

      <p className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-white/45">
        {copy.demoNote}
      </p>
    </div>
  );
}

function Kpi({
  label,
  value,
  icon,
  tone,
  note,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: "cyan" | "blue" | "green" | "violet" | "amber" | "rose";
  note?: string;
}) {
  const tones: Record<typeof tone, string> = {
    cyan: "text-cyan-electric bg-cyan-electric/10 ring-cyan-electric/20",
    blue: "text-blue-300 bg-blue-400/10 ring-blue-400/20",
    green: "text-emerald-300 bg-emerald-400/10 ring-emerald-400/20",
    violet: "text-violet-300 bg-violet-400/10 ring-violet-400/20",
    amber: "text-amber-300 bg-amber-400/10 ring-amber-400/20",
    rose: "text-rose-300 bg-rose-400/10 ring-rose-400/20",
  };
  return (
    <div className="rounded-xl border border-white/10 bg-ocean-800/40 p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] leading-tight text-white/50">{label}</p>
        <span className={cn("inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ring-1", tones[tone])}>{icon}</span>
      </div>
      <p className="mt-1.5 text-2xl font-bold text-white">{value}</p>
      {note && <p className="mt-0.5 text-[10px] text-white/40">{note}</p>}
    </div>
  );
}

function InfoRow({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2">
      <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-white/40">
        {icon} {label}
      </p>
      <p className="mt-0.5 truncate text-xs font-medium text-white/85">{value}</p>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}

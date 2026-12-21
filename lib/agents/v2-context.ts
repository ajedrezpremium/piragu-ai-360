// Contexto operativo V2.0 para el agente PIRAGU AI.
// Inyecta datos curados del directorio, galería, balizas GPS y zonas peligrosas
// cuando la consulta lo requiere, sin enviar todo el dataset en cada petición.

import { BALIZAS_INICIALES, ZONAS_PELIGROSAS, distanceKm, type Baliza } from "@/lib/data/balizas";
import { DIRECTORIO, DIRECTORIO_STATS } from "@/lib/data/directorio";
import { GALERIA, GALERIA_CATEGORIAS, GALERIA_CATEGORIA_LABELS } from "@/lib/data/galeria";
import {
  ETIQUETAS_OFERTA,
  OFERTA_TURISTICA,
  OPERADORES,
  TURISMO_STATS,
  getOperador,
  type OfertaTuristica,
  type ZonaTurismo,
} from "@/lib/data/turismo";

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOP_WORDS = new Set([
  "que", "como", "cual", "cuales", "donde", "cuando", "para", "por", "con", "sin", "los", "las",
  "del", "una", "uno", "unos", "unas", "hay", "puedo", "puede", "sobre", "entre", "cerca", "dame",
  "lista", "listar", "busca", "buscar", "encuentra", "ver", "the", "and", "for", "with", "near",
  "what", "which", "where", "how", "can", "you", "me", "show", "find", "list", "about", "from",
]);

export type BeaconRisk = "critico" | "atencion" | "vigilancia" | "normal";

export function assessBeaconRisk(beacon: Baliza): {
  level: BeaconRisk;
  inside: string[];
  nearby: string[];
  nearest: { name: string; distance: number; radius: number };
} {
  const withDistance = ZONAS_PELIGROSAS.map((zona) => ({
    zona,
    distancia: distanceKm(beacon.lat, beacon.lon, zona.lat, zona.lon),
  })).sort((a, b) => a.distancia - b.distancia);

  const inside = withDistance.filter((item) => item.distancia <= item.zona.radioKm);
  const nearby = withDistance.filter(
    (item) => item.distancia > item.zona.radioKm && item.distancia <= item.zona.radioKm * 1.35
  );

  let level: BeaconRisk = "normal";
  if (beacon.estado === "sos" || inside.some((item) => item.zona.nivel === "alto")) {
    level = "critico";
  } else if (inside.length > 0 || beacon.estado === "atencion") {
    level = "atencion";
  } else if (nearby.length > 0 || beacon.estado === "sin_senal" || beacon.bateria <= 20) {
    level = "vigilancia";
  }

  const nearest = withDistance[0];
  return {
    level,
    inside: inside.map((item) => `${item.zona.nombre.es} (${item.distancia.toFixed(1)} km)`),
    nearby: nearby.map((item) => `${item.zona.nombre.es} (${item.distancia.toFixed(1)} km)`),
    nearest: {
      name: nearest.zona.nombre.es,
      distance: nearest.distancia,
      radius: nearest.zona.radioKm,
    },
  };
}

export function retrieveDirectorioContext(query: string): string {
  const q = normalize(query);
  if (!/directori|director|club|escola|escuela|school|federaci|organismo|entidad|entidade|entity|contacto|contact|donde practicar|where to paddle|where to learn/.test(q)) {
    return "";
  }

  const terms = q.split(" ").filter((term) => term.length > 2 && !STOP_WORDS.has(term));
  const scored = DIRECTORIO.map((entity) => {
    const hay = normalize(
      [
        entity.nombre,
        entity.tipo,
        entity.ambito,
        entity.ciudad,
        entity.provincia || "",
        entity.pais,
        entity.descripcion.es,
        entity.etiquetas.join(" "),
      ].join(" ")
    );
    let score = 0;
    for (const term of terms) {
      if (hay.includes(term)) score += 2;
      if (normalize(entity.nombre).includes(term)) score += 2;
      if (entity.etiquetas.some((tag) => normalize(tag).includes(term))) score += 1;
    }
    return { entity, score };
  }).sort((a, b) => b.score - a.score);

  const matched = scored.filter((item) => item.score > 0).slice(0, 8);
  const selection = matched.length > 0 ? matched : scored.filter((item) => item.entity.verificada).slice(0, 6);

  const lines = selection.map(({ entity }) => {
    const contact = [
      entity.web || null,
      entity.email || null,
      entity.telefono || null,
    ].filter(Boolean).join(" · ");
    return `- ${entity.nombre} | ${entity.tipo} | ${entity.ambito} | ${entity.ciudad}, ${entity.pais} | ${entity.verificada ? "verificada" : "ficha orientativa"}${contact ? ` | ${contact}` : ""}`;
  });

  return [
    `DIRECTORIO V2.0 (/directorio): ${DIRECTORIO_STATS.total} entidades (${DIRECTORIO_STATS.galicia} Galicia, ${DIRECTORIO_STATS.espana} España, ${DIRECTORIO_STATS.internacional} internacional; ${DIRECTORIO_STATS.clubes} clubes, ${DIRECTORIO_STATS.escuelas} escuelas; ${DIRECTORIO_STATS.verificadas} verificadas).`,
    "Entidades relevantes para la consulta:",
    ...lines,
    "Recuerda indicar que las fichas orientativas son demo y conviene confirmar datos en canales oficiales.",
  ].join("\n");
}

export function retrieveBeaconContext(query: string): string {
  const q = normalize(query);
  if (!/baliza|beacon|gps|geolocal|localiz|tracking|seguimiento|seguimento|zona perigosa|zonas perigosas|zona peligrosa|zonas peligrosas|zonas de risco|zonas de riesgo|hazard|peligro|perigo|riesgo|risco|sos|emergencia|onde esta|donde esta|where is/.test(q)) {
    return "";
  }

  const assessed = BALIZAS_INICIALES.map((beacon) => ({ beacon, risk: assessBeaconRisk(beacon) }));
  const alerts = assessed.filter((item) => item.risk.level === "critico" || item.risk.level === "atencion");
  const watch = assessed.filter((item) => item.risk.level === "vigilancia");

  const lines: string[] = [
    `BALIZAS GPS V2.0 (/balizas): ${BALIZAS_INICIALES.length} balizas demo; ${alerts.length} en alerta (crítico/atención); ${watch.length} en vigilancia.`,
    "Balizas en alerta:",
    ...alerts.map(({ beacon, risk }) => {
      const zones = risk.inside.length ? `DENTRO de ${risk.inside.join(", ")}` : risk.nearby.length ? `CERCA de ${risk.nearby.join(", ")}` : "sin zona peligrosa contigua";
      return `- ${beacon.id} ${beacon.embarcacion} (${beacon.deportista}, ${beacon.club}) · ${beacon.actividad} · zona ${beacon.zona} · estado ${beacon.estado} · riesgo ${risk.level} · ${zones} · batería ${beacon.bateria}%`;
    }),
    "Zonas peligrosas registradas:",
    ...ZONAS_PELIGROSAS.map((zona) => `- ${zona.nombre.es} · ${zona.tipo} · nivel ${zona.nivel} · radio ${zona.radioKm} km (${zona.lat}, ${zona.lon}) · ${zona.recomendacion.es}`),
    "La seguridad es prioridad absoluta: ante riesgo, recomienda no salir, mantener chaleco, avisar a tierra y contactar 112 / Salvamento Marítimo 900 202 202.",
  ];
  return lines.join("\n");
}

export function retrieveGalleryContext(query: string): string {
  const q = normalize(query);
  if (!/galeria|gallery|imagen|imaxe|image|foto|ilustraci/.test(q)) return "";
  const categories = GALERIA_CATEGORIAS.map((category) => GALERIA_CATEGORIA_LABELS[category].es).join(", ");
  return `GALERÍA V2.0 (/galeria): ${GALERIA.length} ilustraciones vectoriales locales en 6 categorías (${categories}). Incluye escenas de Galicia: Ría de Arousa, Costa da Morte, Cañóns do Sil, Cíes, Miño, Ribeira Sacra, regatas, dragon boat, entrenamiento y balizas GPS. El visor permite filtrar, ampliar y navegar con teclado.`;
}

function detectTurismoZona(q: string): ZonaTurismo | null {
  if (/ribeira sacra|canon|canyon|canones|\bsil\b|monforte/.test(q)) return "Ribeira Sacra";
  if (/costa da morte|fisterra|finisterre|muxia|tourinan/.test(q)) return "Costa da Morte";
  if (/rias altas|ortigueira|ferrolterra/.test(q)) return "Rías Altas";
  if (/\bmino\b|\btui\b|\bguarda\b/.test(q)) return "Miño";
  if (/rias baixas|arousa|rianxo|vigo|cesantes|bouzas|aldan|cangas|grove|pontevedra|verducido|castrelo/.test(q)) return "Rías Baixas";
  return null;
}

function detectTurismoSegmento(q: string): "puntual" | "regular" | null {
  const regular = /regular|residente|mensual|curso|bono|adestramento|entrenamiento|tecnificacion|escuela de base/.test(q);
  const puntual = /puntual|visitante|turista|ruta|travesia|travesia|alquiler|alquilar|excursion|experiencia|un dia/.test(q);
  if (regular && !puntual) return "regular";
  if (puntual && !regular) return "puntual";
  return null;
}

function turismoPrecio(oferta: OfertaTuristica): string {
  const unidad = oferta.unidadPrecio === "mes" ? "mes" : oferta.unidadPrecio === "hora" ? "hora" : "persona";
  return `${oferta.precio} €/${unidad}`;
}

function turismoLinea(oferta: OfertaTuristica): string {
  const operador = getOperador(oferta.operadorId);
  const horarios = oferta.horarios.map((h) => h.es).join(", ");
  const extra = oferta.frecuencia ? ` · ${oferta.frecuencia.es}` : oferta.distanciaKm ? ` · ${oferta.distanciaKm} km` : "";
  return `- ${oferta.nombre} · ${oferta.segmento === "regular" ? "práctica regular" : "actividad puntual"} · ${oferta.zona} · nivel ${oferta.nivel} · ${oferta.duracionMin} min${extra} · ${turismoPrecio(oferta)} · ${operador?.nombre ?? oferta.operadorId} (${operador?.tipo ?? "operador"}) · horarios: ${horarios} · plazas/turno: ${oferta.plazasPorTurno} · etiquetas: ${oferta.etiquetas.map((e) => ETIQUETAS_OFERTA[e].es.toLowerCase()).join(", ")}`;
}

function seleccionarOfertas(q: string, max = 5): OfertaTuristica[] {
  const zona = detectTurismoZona(q);
  const segmento = detectTurismoSegmento(q);
  const byOperador = OPERADORES.find((op) => q.includes(normalize(op.nombre)));
  let items = OFERTA_TURISTICA.filter((o) => {
    if (zona && o.zona !== zona) return false;
    if (segmento && o.segmento !== segmento) return false;
    if (byOperador && o.operadorId !== byOperador.id) return false;
    return true;
  });
  if (items.length === 0) items = OFERTA_TURISTICA.filter((o) => o.destacada);
  return [...items].sort((a, b) => Number(Boolean(b.destacada)) - Number(Boolean(a.destacada))).slice(0, max);
}

export function retrieveTurismoContext(query: string): string {
  const q = normalize(query);
  if (!/turismo|reserva|reservar|visitante|residente|practica|operador|operadores|alquiler|alquilar|bono|oferta|experiencia|ruta|rutes|travesia|escuela|escola|school/.test(q)) {
    return "";
  }
  const zona = detectTurismoZona(q);
  const ofertas = seleccionarOfertas(q, 5);
  const operadores = (zona ? OPERADORES.filter((op) => op.zona === zona) : OPERADORES).slice(0, 5);
  return [
    `TURISMO Y PRÁCTICA V2.0 (/turismo): oferta actualizada (2026-12-18) con ${TURISMO_STATS.ofertas} ofertas — ${TURISMO_STATS.puntuales} experiencias puntuales para visitantes y ${TURISMO_STATS.regulares} programas de práctica regular para residentes — y ${TURISMO_STATS.operadores} operadores (${TURISMO_STATS.clubes} clubes, ${TURISMO_STATS.escuelas} escuelas, ${TURISMO_STATS.empresas} empresas de turismo activo) en ${TURISMO_STATS.zonas} zonas (Rías Baixas, Ribeira Sacra, Costa da Morte, Miño, Rías Altas).`,
    "Ofertas relevantes para la consulta:",
    ...ofertas.map(turismoLinea),
    "Operadores relevantes:",
    ...operadores.map((op) => `- ${op.nombre} · ${op.tipo} · ${op.ciudad} (${op.zona}) · ${op.verificada ? "verificada" : "ficha orientativa demo"}`),
    "Reserva rápida (v3.0): en /turismo se elige oferta, fecha, turno y plazas y se confirma en un paso; la solicitud se envía a POST /api/bookings y se persiste en Supabase (tourism_bookings) con una referencia TUR-V-… o TUR-R-… y un token de cancelación. Si Stripe está configurado se ofrece pago con Checkout; sin claves queda como solicitud (paymentStatus no_requerido). Para residentes hay cursos mensuales, bonos y entrenamiento regular. Precios y plazas son orientativos: confirmar disponibilidad y seguro con el operador; chaleco obligatorio y revisar MeteoGalicia/112.",
  ].join("\n");
}

export type V2ContextSource = "directorio" | "balizas" | "galeria" | "turismo";

export type V2ContextResult = {
  contextText: string;
  sources: V2ContextSource[];
};

export function buildV2Context(message: string): V2ContextResult {
  const directorio = retrieveDirectorioContext(message);
  const balizas = retrieveBeaconContext(message);
  const galeria = retrieveGalleryContext(message);
  const turismo = retrieveTurismoContext(message);
  const parts: string[] = [];
  const sources: V2ContextSource[] = [];
  if (directorio) { parts.push(directorio); sources.push("directorio"); }
  if (balizas) { parts.push(balizas); sources.push("balizas"); }
  if (galeria) { parts.push(galeria); sources.push("galeria"); }
  if (turismo) { parts.push(turismo); sources.push("turismo"); }
  return { contextText: parts.join("\n\n"), sources };
}

/** Resumen para el modo demo sin LLM: oferta de turismo/práctica y reserva rápida. */
export function demoTurismoSummary(query = ""): string {
  const ofertas = seleccionarOfertas(normalize(query), 6);
  const operadores = OPERADORES.slice(0, 6);
  return [
    "🧭 **Acceso a la práctica y turismo náutico (demo)**",
    "",
    `Oferta actualizada con **${TURISMO_STATS.ofertas} ofertas**: ${TURISMO_STATS.puntuales} experiencias puntuales para visitantes y ${TURISMO_STATS.regulares} programas de práctica regular para residentes, con **${TURISMO_STATS.operadores} operadores** (${TURISMO_STATS.clubes} clubes, ${TURISMO_STATS.escuelas} escuelas y ${TURISMO_STATS.empresas} empresas de turismo activo).`,
    "",
    "**Ofertas destacadas:**",
    ...ofertas.map(turismoLinea),
    "",
    "**Clubes, escuelas y operadores:**",
    ...operadores.map((op) => `- ${op.nombre} · ${op.tipo} · ${op.ciudad} (${op.zona}).`),
    "",
    "**Reserva rápida (v3.0):** en **/turismo** eliges oferta, fecha, turno y plazas y confirmas en un paso; la solicitud se envía a `/api/bookings` y se persiste en Supabase (con referencia `TUR-V-…` o `TUR-R-…` y token de cancelación). Si Stripe está configurado se ofrece pago con Checkout; sin claves queda como solicitud. Para residentes hay cursos mensuales, bonos y entrenamiento regular. Precios orientativos: confirma disponibilidad y seguro con el operador; chaleco obligatorio y revisa MeteoGalicia/112.",
  ].join("\n");
}

/** Resumen compacto para el modo demo sin LLM. */
export function demoSafetySummary(): string {
  const alerts = BALIZAS_INICIALES.map((beacon) => ({ beacon, risk: assessBeaconRisk(beacon) })).filter(
    (item) => item.risk.level === "critico" || item.risk.level === "atencion"
  );
  return [
    "🛰️ **Balizas GPS y zonas peligrosas (demo)**",
    "",
    ...alerts.map(({ beacon, risk }) => {
      const location = risk.inside.length ? `DENTRO de ${risk.inside.join(", ")}` : risk.nearby.length ? `cerca de ${risk.nearby.join(", ")}` : "en zona sin peligro";
      return `- **${beacon.id} · ${beacon.embarcacion}** (${beacon.deportista}, ${beacon.club}) · ${beacon.actividad} · ${beacon.zona} · estado **${beacon.estado}** · ${location} · batería ${beacon.bateria}%.`;
    }),
    "",
    "**Zonas peligrosas registradas:**",
    ...ZONAS_PELIGROSAS.map((zona) => `- **${zona.nombre.es}** (${zona.tipo}, nivel ${zona.nivel}, radio ${zona.radioKm} km): ${zona.recomendacion.es}`),
    "",
    "**Cálculo de riesgo:** la distancia en km entre cada baliza y el centro de cada zona se calcula con la fórmula de Haversine (latitud/lonitud, radio terrestre 6371 km). Si la distancia ≤ radio de la zona, la baliza está DENTRO (riesgo crítico con nivel alto o SOS; atención con nivel medio); si está hasta un 35% por encima del radio, queda CERCA y en vigilancia.",
    "",
    "⚠️ Ante riesgo: no salir, mantener chaleco, avisar a tierra y contactar **112** o Salvamento Marítimo **900 202 202**. Mapa, filtros, geolocalización y avisos en **/balizas**.",
  ].join("\n");
}

// Contexto operativo V2.0 para el agente PIRAGU AI.
// Inyecta datos curados del directorio, galería, balizas GPS y zonas peligrosas
// cuando la consulta lo requiere, sin enviar todo el dataset en cada petición.

import { BALIZAS_INICIALES, ZONAS_PELIGROSAS, distanceKm, type Baliza } from "@/lib/data/balizas";
import { DIRECTORIO, DIRECTORIO_STATS } from "@/lib/data/directorio";
import { GALERIA, GALERIA_CATEGORIAS, GALERIA_CATEGORIA_LABELS } from "@/lib/data/galeria";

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

export type V2ContextResult = {
  contextText: string;
  sources: ("directorio" | "balizas" | "galeria")[];
};

export function buildV2Context(message: string): V2ContextResult {
  const directorio = retrieveDirectorioContext(message);
  const balizas = retrieveBeaconContext(message);
  const galeria = retrieveGalleryContext(message);
  const parts: string[] = [];
  const sources: ("directorio" | "balizas" | "galeria")[] = [];
  if (directorio) { parts.push(directorio); sources.push("directorio"); }
  if (balizas) { parts.push(balizas); sources.push("balizas"); }
  if (galeria) { parts.push(galeria); sources.push("galeria"); }
  return { contextText: parts.join("\n\n"), sources };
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

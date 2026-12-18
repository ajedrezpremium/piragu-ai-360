#!/usr/bin/env node
// PIRAGU AI 360 · Batería de 50 preguntas (v2.0)
// Lanza 50 preguntas (técnicas, comerciales, administrativas y de piragüismo)
// contra el endpoint /api/piragu-agent y verifica conceptos esperados.
//
// Uso:
//   node scripts/battery-50.mjs
//   node scripts/battery-50.mjs --url http://localhost:3000 --out docs/battery-50-local.json --md docs/battery-50-local.md
//   node scripts/battery-50.mjs --only T01,C01 --concurrency 2 --timeout 60000 --strict
//
// Sin dependencias externas (Node 18+ con fetch global).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const args = {
    url: process.env.PIRAGU_URL || "https://piragu-ai-360.vercel.app",
    out: path.join(ROOT, "docs", "battery-50-results.json"),
    md: path.join(ROOT, "docs", "battery-50-report.md"),
    only: null,
    concurrency: 3,
    timeout: 60000,
    strict: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--url") args.url = argv[++i];
    else if (a === "--out") args.out = argv[++i];
    else if (a === "--md") args.md = argv[++i];
    else if (a === "--only") args.only = argv[++i].split(",").map((s) => s.trim().toUpperCase()).filter(Boolean);
    else if (a === "--concurrency") args.concurrency = Math.max(1, parseInt(argv[++i], 10) || 3);
    else if (a === "--timeout") args.timeout = Math.max(5000, parseInt(argv[++i], 10) || 60000);
    else if (a === "--strict") args.strict = true;
    else if (a === "--help" || a === "-h") {
      console.log("Uso: node scripts/battery-50.mjs [--url URL] [--out JSON] [--md MD] [--only ID,ID] [--concurrency N] [--timeout MS] [--strict]");
      process.exit(0);
    }
  }
  args.url = args.url.replace(/\/+$/, "");
  return args;
}

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * questions: cada una con checks (grupos de alternativas) y minPass opcional.
 * Una pregunta se considera superada si al menos `minPass` grupos (por defecto todos) aparecen en la respuesta.
 */
const QUESTIONS = [
  // ───────────────────────── TÉCNICA (14) ─────────────────────────
  {
    id: "T01",
    category: "tecnica",
    question: "¿Qué drills recomiendas para mejorar la simetría de palada en K1?",
    checks: [["simetr"], ["drill", "ejercicio", "rotaci", "tecnica", "video", "espejo", "serie", "corto", "unilateral"]],
  },
  {
    id: "T02",
    category: "tecnica",
    question: "¿Cómo debo estructurar una semana de entrenamiento para un K1 sprint en fase de base?",
    checks: [["base"], ["aerob", "zona 2", "z2", "volumen", "series", "resistencia", "continuo"]],
  },
  {
    id: "T03",
    category: "tecnica",
    question: "¿Qué zonas de frecuencia cardíaca debo usar y qué porcentaje de FCmax corresponde a cada una?",
    checks: [["fc", "frecuencia cardiaca", "fcma"], ["z1", "z2", "zona 1", "zona 2", "60", "70", "80", "88", "95"]],
  },
  {
    id: "T04",
    category: "tecnica",
    question: "Explica las fases de la palada de kayak y los errores más comunes.",
    checks: [["entrada", "agarre", "captura", "catch"], ["traccion", "tir", "jal", "propuls", "salida", "recuper"]],
  },
  {
    id: "T05",
    category: "tecnica",
    question: "¿Cómo planteo un plan de 4 semanas para mejorar mi tiempo en 500 m?",
    checks: [["500"], ["serie", "interval", "velocidad", "sprint", "zona 5", "z5", "descans", "recuper", "semana"]],
  },
  {
    id: "T06",
    category: "tecnica",
    question: "¿Qué cuidados y mantenimiento necesita un K1 de carbono después de entrenar en agua salada?",
    checks: [["agua dulce", "auga doce", "aclarar", "enjuag", "enxagu", "enxágue"], ["carbono", "fisur", "timon", "tornill", "inspecc", "secar", "revis"]],
  },
  {
    id: "T07",
    category: "tecnica",
    question: "¿Cómo detecto una fisura estructural en una embarcación y cuándo debo retirarla?",
    checks: [["fisur", "grieta", "crack"], ["retir", "revis", "no usar", "no utiliz", "repar", "tecnic"]],
  },
  {
    id: "T08",
    category: "tecnica",
    question: "¿Qué hacer ante un vuelco en kayak de mar con agua fría?",
    checks: [["chaleco", "embarcacion", "flota", "calma"], ["112", "salvamento", "orilla", "ayuda", "hipotermia"]],
  },
  {
    id: "T09",
    category: "tecnica",
    question: "¿Cuáles son los umbrales de viento y oleaje para salir a entrenar en Galicia?",
    checks: [["15", "25"], ["viento", "vento", "km/h", "nudo"]],
  },
  {
    id: "T10",
    category: "tecnica",
    question: "¿Qué debo comer antes, durante y después de una sesión larga de piragüismo?",
    checks: [["hidrat", "beber", "agua"], ["carbohidrat", "hidrato", "proteina", "electrolit", "fruta"]],
  },
  {
    id: "T11",
    category: "tecnica",
    question: "¿En qué consiste el porteo en maratón y cómo se entrena?",
    checks: [["porteo", "porte"], ["correr", "carrera", "bajar", "embarcacion", "transicion", "hombro", "tecnica"]],
  },
  {
    id: "T12",
    category: "tecnica",
    question: "¿Cómo funciona el sistema de penalizaciones en slalom?",
    checks: [["puerta", "porta"], ["2", "50", "penaliz", "toque", "salto", "saltea"]],
  },
  {
    id: "T13",
    category: "tecnica",
    question: "What is the difference between a K1 and a C1?",
    checks: [["kayak", "doble", "double", "two blade", "two blade", "two-blade"], ["canoe", "canoa", "single", "one blade", "kneel", "rodilla"]],
  },
  {
    id: "T14",
    category: "tecnica",
    question: "¿Qué métricas debo revisar en un análisis de vídeo de palada?",
    checks: [["cadencia", "spm", "frecuencia de palada", "ritmo"], ["simetr", "longitud", "pala", "velocidad", "angulo", "rotaci"]],
  },

  // ───────────────────────── COMERCIAL (11) ─────────────────────────
  {
    id: "C01",
    category: "comercial",
    question: "¿Qué modelo de negocio o vía de ingresos puede tener un club de piragüismo?",
    checks: [["cuota", "licencia", "licenza", "socio", "membro", "membres", "taxa", "abono"], ["alquiler", "aluguer", "curso", "escuela", "campamento", "evento", "patrocin", "subvenc", "turismo", "experiencia"]],
  },
  {
    id: "C02",
    category: "comercial",
    question: "¿Cómo puedo conseguir patrocinios locales para un club de piragüismo?",
    checks: [["patrocin"], ["propuesta", "dossier", "visibilidad", "marca", "contrapartida", "retorno", "medios", "empresa", "impacto"]],
  },
  {
    id: "C03",
    category: "comercial",
    question: "¿Qué precio orientativo puedo cobrar por una ruta guiada de kayak de 2 horas en Galicia?",
    checks: [["precio", "eur", "coste", "tarifa"], ["persona", "hora", "ruta", "grupo", "20", "25", "30"]],
  },
  {
    id: "C04",
    category: "comercial",
    question: "¿Cómo puedo aumentar las reservas de turismo náutico en temporada baja?",
    checks: [["temporada baja", "tempada baixa", "temporada baixa", "baja"], ["descuento", "pack", "empresa", "grupo", "escolar", "fin de semana", "contenido", "instagram", "redes", "newsletter", "fideliz", "experiencia", "puente"]],
  },
  {
    id: "C05",
    category: "comercial",
    question: "Diseña una estrategia de marketing digital para una escuela de piragüismo.",
    checks: [["instagram", "tiktok", "redes sociales", "youtube", "redes"], ["contenido", "video", "reels", "seo", "google", "web", "newsletter", "testimonio", "colabora"]],
  },
  {
    id: "C06",
    category: "comercial",
    question: "¿Qué indicadores KPI debe medir un club o escuela de piragüismo para saber si va bien?",
    checks: [["kpi", "indicador"], ["socio", "licencia", "retencion", "ocupacion", "reserva", "ingreso", "conversion", "cancelacion", "asistencia"]],
  },
  {
    id: "C07",
    category: "comercial",
    question: "¿Cómo puedo financiar una nueva flota de kayaks para mi club?",
    checks: [["subvenc", "ayuda", "beca", "patrocin", "xunta", "deputacion", "crowdfunding", "donacion", "rifa", "sorteo"], ["cuota", "crowdfunding", "colabora", "cesion", "alquiler", "financi", "leasing", "prestamo", "socio", "empresa", "evento"]],
  },
  {
    id: "C08",
    category: "comercial",
    question: "Prepara un elevator pitch de 30 segundos para vender PIRAGU AI 360 a un club.",
    checks: [["piragu"], ["club"], ["agente", "ia", "ahorr", "tiempo", "seguridad", "gestion", "digital", "360", "todo en uno"]],
    minPass: 2,
  },
  {
    id: "C09",
    category: "comercial",
    question: "¿Qué ventajas comerciales puede aportar el módulo de balizas GPS a un club?",
    checks: [["segurid", "seguridad", "seguridade"], ["tiempo real", "seguimiento", "seguimento", "alerta", "zona", "padre", "familia", "tranquil", "responsable"]],
  },
  {
    id: "C10",
    category: "comercial",
    question: "¿Qué eventos o experiencias puedo empaquetar para vender turismo de piragüismo en Ribeira Sacra?",
    checks: [["ribeira sacra", "sil", "mino"], ["ruta", "traves", "kayak", "bodega", "vinedo", "vinedo", "mosteiro", "monasteri", "degustac", "atardec", "sunset", "grupo", "piragu"]],
  },
  {
    id: "C11",
    category: "comercial",
    question: "¿Cómo fidelizo a los clientes de una escuela de piragüismo después de su primer curso?",
    checks: [["seguimiento", "comunidad", "club", "newsletter", "redes", "email", "descuento", "fideliz", "quedada", "evento", "siguiente nivel", "socio"]],
  },

  // ───────────────────────── ADMINISTRATIVA (10) ─────────────────────────
  {
    id: "A01",
    category: "administrativa",
    question: "¿Qué pasos y documentos necesito para crear un club deportivo de piragüismo en Galicia?",
    checks: [["estatuto"], ["rexistro", "registro", "asociacion", "xunta", "constituc", "acta", "federaci"]],
  },
  {
    id: "A02",
    category: "administrativa",
    question: "¿Cómo funciona la licencia federativa y qué tipos existen?",
    checks: [["licencia", "licenza"], ["federat", "fegapi", "rfep", "seguro", "absoluta", "menor", "tecnico", "turistica", "edad"]],
  },
  {
    id: "A03",
    category: "administrativa",
    question: "Redacta un comunicado breve para convocar una regata del club.",
    checks: [["regata", "regate"], ["fecha", "dorsal", "inscripcion", "plazo", "categoria", "club", "convocatoria", "hora", "lugar"]],
  },
  {
    id: "A04",
    category: "administrativa",
    question: "¿Qué debe incluir un acta de junta directiva de un club?",
    checks: [["asistente", "orden del dia", "acuerdos", "acta"], ["fecha", "secretari", "votacion", "firma", "presidente", "socios"]],
  },
  {
    id: "A05",
    category: "administrativa",
    question: "¿Qué obligaciones fiscales y contables tiene un club deportivo sin ánimo de lucro?",
    checks: [["contabilidad", "contabilid", "libro", "cuentas"], ["iva", "impuesto", "hacienda", "aeat", "presupuesto", "auditor", "memoria", "fiscal", "modelo"]],
  },
  {
    id: "A06",
    category: "administrativa",
    question: "¿Cómo tramito una subvención de la Xunta para actividades deportivas?",
    checks: [["subvenc", "convocatoria", "plazo", "prazo"], ["xunta", "deputacion", "sede", "documentacion", "presupuesto", "concepto", "justific"]],
  },
  {
    id: "A07",
    category: "administrativa",
    question: "¿Qué seguros debe tener un club que organiza salidas al agua con menores?",
    checks: [["seguro", "responsabilidad civil"], ["menor", "autorizacion", "tutor", "consentimiento", "accidente", "deportivo", "rc"]],
  },
  {
    id: "A08",
    category: "administrativa",
    question: "¿Cómo protejo los datos personales de los socios según el RGPD?",
    checks: [["rgpd", "proteccion de datos", "lopdgdd", "datos personales"], ["consentimiento", "finalidad", "minimiz", "seguridad", "derechos", "conservacion", "encargado", "registro", "acceso"]],
  },
  {
    id: "A09",
    category: "administrativa",
    question: "¿Qué documentación de seguridad debo exigir antes de una salida con piraguas?",
    checks: [["chaleco", "pfd"], ["autorizacion", "meteo", "plan", "seguro", "licencia", "check", "contacto", "telefono", "ruta", "permiso", "aviso"]],
  },
  {
    id: "A10",
    category: "administrativa",
    question: "Escribe un checklist administrativo para inscribir a un equipo en el Campeonato Galego.",
    checks: [["licencia", "federativ"], ["inscripcion", "plazo", "dorsal", "categoria", "equipo", "entrenador", "documentacion", "pago", "tasa", "fegapi"]],
  },

  // ───────────────────────── PIRAGÜISMO (15) ─────────────────────────
  {
    id: "P01",
    category: "piraguismo",
    question: "¿Cuántas entidades tiene el directorio de PIRAGU AI 360 y cómo se reparten por ámbito?",
    checks: [["40"], ["21"], ["9"], ["10"]],
    minPass: 3,
  },
  {
    id: "P02",
    category: "piraguismo",
    question: "¿Qué tipos de entidades incluye el directorio?",
    checks: [["federaci"], ["organismo"], ["club"], ["escuela", "escola", "instituc"]],
    minPass: 3,
  },
  {
    id: "P03",
    category: "piraguismo",
    question: "¿Cuántas balizas GPS hay en la demo y qué estados pueden tener?",
    checks: [["10"], ["normal"], ["atencion"], ["sos"], ["sin senal", "sen sinal"]],
    minPass: 4,
  },
  {
    id: "P04",
    category: "piraguismo",
    question: "¿Qué baliza está en riesgo crítico y en qué zona peligrosa se encuentra?",
    checks: [["bz 006", "bz006", "kayak mar 04"], ["costa da morte", "muxia"]],
  },
  {
    id: "P05",
    category: "piraguismo",
    question: "¿Cuáles son las zonas peligrosas registradas y qué recomendación da Costa da Morte?",
    checks: [["costa da morte", "muxia"], ["25", "1 2", "1,2", "1.2", "viento", "vento", "ola", "ondada", "oleaje"], ["arousa", "bateas", "vigo", "cies", "fisterra", "mino", "tourian"], ["recomend", "no salir", "non sair", "experiment"]],
    minPass: 3,
  },
  {
    id: "P06",
    category: "piraguismo",
    question: "¿Qué distancia mínima de seguridad recomienda la zona de Fisterra y qué tipo de peligro es?",
    checks: [["fisterra"], ["rocas", "roca", "escollera", "rompiente", "rebentio"], ["100", "7 km", "7km"]],
  },
  {
    id: "P07",
    category: "piraguismo",
    question: "¿Qué debo hacer si una baliza entra en una zona peligrosa?",
    checks: [["protocolo", "salir", "sair", "alej", "afast", "abandon"], ["112", "salvamento", "tierra", "terra", "chaleco", "aviso", "avisar", "responsable"]],
  },
  {
    id: "P08",
    category: "piraguismo",
    question: "¿Qué actividades cubren las balizas GPS?",
    checks: [["entrenamiento", "adestramento"], ["ocio"], ["competicion"]],
  },
  {
    id: "P09",
    category: "piraguismo",
    question: "¿Cómo se calcula la distancia entre una baliza y una zona peligrosa en la demo?",
    checks: [["haversine", "havers"], ["distancia", "km", "radio", "formula"]],
  },
  {
    id: "P10",
    category: "piraguismo",
    question: "¿Cuántas ilustraciones tiene la galería y qué categorías incluye?",
    checks: [["12"], ["sprint"], ["slalom"], ["naturaleza", "mar", "clubes", "eventos"]],
    minPass: 3,
  },
  {
    id: "P11",
    category: "piraguismo",
    question: "¿Qué escena muestra la galería sobre la Ribeira Sacra o los Cañones del Sil?",
    checks: [["ribeira sacra", "canon", "canyon", "sil"], ["vinedo", "granito", "monaster", "mosteiro", "kayak", "ruta", "turismo", "paisaje", "ilustra"]],
  },
  {
    id: "P12",
    category: "piraguismo",
    question: "¿Qué modalidades de piragüismo existen?",
    checks: [["sprint"], ["slalom"], ["maraton"], ["kayak de mar", "descenso", "polo", "dragon", "paracanoe", "aguas bravas"]],
    minPass: 3,
  },
  {
    id: "P13",
    category: "piraguismo",
    question: "¿Qué es el piragüismo de mar y qué precauciones hay que tomar?",
    checks: [["kayak de mar", "mar abierto", "traves", "mar"], ["chaleco", "pfd", "silbato", "bolsa estanca", "equipo de seguridad"], ["marea", "meteo", "viento", "vento", "oleaje", "aviso", "plan", "experiencia", "112"]],
  },
  {
    id: "P14",
    category: "piraguismo",
    question: "¿Cuál es el contacto oficial de la Federación Galega de Piragüismo?",
    checks: [["fegapi", "federacion galega"], ["fegapi es", "kayak canoa", "986 84 21 06", "986842106", "verducido", "fegapi org"]],
  },
  {
    id: "P15",
    category: "piraguismo",
    question: "¿Cómo puedo contactar con un club o escuela de piragüismo en Galicia según la plataforma?",
    checks: [["directorio"], ["directorio", "filtro", "buscar", "contacto", "web", "correo", "telefono", "verificad"]],
  },
];

async function askOne(baseUrl, item, timeoutMs) {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let httpStatus = 0;
  let data = null;
  let error = null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(`${baseUrl}/api/piragu-agent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: item.question, history: [] }),
        signal: controller.signal,
      });
      httpStatus = res.status;
      const text = await res.text();
      let json = null;
      try {
        json = JSON.parse(text);
      } catch {
        json = null;
      }
      if (res.ok && json && typeof json.reply === "string") {
        data = json;
        error = null;
        break;
      }
      error = json && json.error ? String(json.error) : `HTTP ${res.status}: ${text.slice(0, 160)}`;
    } catch (err) {
      error = err && err.name === "AbortError" ? `Timeout (${timeoutMs} ms)` : String(err && err.message ? err.message : err);
    }
    if (attempt === 1) await new Promise((r) => setTimeout(r, 1500));
    if (controller.signal.aborted) break;
  }
  clearTimeout(timer);

  const reply = data && typeof data.reply === "string" ? data.reply : "";
  const norm = normalize(reply);
  const checks = item.checks.map((group) => {
    const hit = group.find((alias) => norm.includes(normalize(alias)));
    return { passed: Boolean(hit), matched: hit || null, any: group };
  });
  const groupsPassed = checks.filter((c) => c.passed).length;
  const minPass = item.minPass || checks.length;
  const passed = !error && groupsPassed >= minPass;

  return {
    id: item.id,
    category: item.category,
    question: item.question,
    passed,
    score: checks.length ? Number((groupsPassed / checks.length).toFixed(2)) : 0,
    groupsPassed,
    groupsTotal: checks.length,
    minPass,
    checks,
    mode: data ? data.mode || "unknown" : "error",
    provider: data ? data.provider || "unknown" : "error",
    model: data ? data.model || "unknown" : "error",
    routedTo: data ? data.routedTo || null : null,
    agent: data && data.agent ? data.agent.id : null,
    version: data ? data.version || null : null,
    contextV2: data && Array.isArray(data.contextV2) ? data.contextV2 : [],
    ragChunks: data && data.rag && Array.isArray(data.rag.chunks) ? data.rag.chunks.map((c) => c.id) : [],
    serverLatencyMs: data && typeof data.latencyMs === "number" ? data.latencyMs : null,
    clientLatencyMs: Date.now() - started,
    httpStatus,
    error,
    reply,
  };
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function runner() {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      const item = items[index];
      results[index] = await worker(item, index);
      const r = results[index];
      const mark = r.passed ? "PASS" : "FAIL";
      console.log(
        `[${String(index + 1).padStart(2, "0")}/${items.length}] ${mark} ${r.id} · ${r.mode}/${r.provider} · ${r.clientLatencyMs} ms` +
          (r.passed ? "" : ` · ${r.error ? "error: " + r.error : `checks ${r.groupsPassed}/${r.groupsTotal} (min ${r.minPass})`}`)
      );
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => runner()));
  return results;
}

function percentile(sorted, p) {
  if (sorted.length === 0) return null;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

function aggregate(results, meta) {
  const total = results.length;
  const passed = results.filter((r) => r.passed).length;
  const byCategory = {};
  for (const r of results) {
    byCategory[r.category] = byCategory[r.category] || { total: 0, passed: 0 };
    byCategory[r.category].total++;
    if (r.passed) byCategory[r.category].passed++;
  }
  const byMode = {};
  const byProvider = {};
  const byModel = {};
  const contextCounts = {};
  for (const r of results) {
    byMode[r.mode] = (byMode[r.mode] || 0) + 1;
    byProvider[r.provider] = (byProvider[r.provider] || 0) + 1;
    byModel[`${r.provider}:${r.model}`] = (byModel[`${r.provider}:${r.model}`] || 0) + 1;
    for (const c of r.contextV2 || []) contextCounts[c] = (contextCounts[c] || 0) + 1;
  }
  const latencies = results.map((r) => r.clientLatencyMs).filter((n) => typeof n === "number").sort((a, b) => a - b);
  const serverLatencies = results.map((r) => r.serverLatencyMs).filter((n) => typeof n === "number").sort((a, b) => a - b);
  const avg = (arr) => (arr.length ? Math.round(arr.reduce((s, n) => s + n, 0) / arr.length) : null);
  return {
    ...meta,
    total,
    passed,
    failed: total - passed,
    passRate: total ? Number(((passed / total) * 100).toFixed(1)) : 0,
    errors: results.filter((r) => r.error).length,
    byCategory,
    byMode,
    byProvider,
    byModel,
    contextCounts,
    latency: {
      avgMs: avg(latencies),
      medianMs: percentile(latencies, 50),
      p95Ms: percentile(latencies, 95),
      serverAvgMs: avg(serverLatencies),
      serverMedianMs: percentile(serverLatencies, 50),
      serverP95Ms: percentile(serverLatencies, 95),
    },
  };
}

function short(text, max = 240) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  return clean.length > max ? clean.slice(0, max) + "…" : clean;
}

function renderMarkdown(summary, results) {
  const lines = [];
  lines.push("# PIRAGU AI 360 · Informe de la batería de 50 preguntas (v2.0)");
  lines.push("");
  lines.push(`- **Fecha:** ${summary.finishedAt}`);
  lines.push(`- **Endpoint:** \`${summary.url}/api/piragu-agent\``);
  lines.push(`- **Versión del agente:** ${[...new Set(results.map((r) => r.version).filter(Boolean))].join(", ") || "n/d"}`);
  lines.push("");
  lines.push("## Resumen");
  lines.push("");
  lines.push("| Métrica | Valor |");
  lines.push("| --- | --- |");
  lines.push(`| Preguntas | ${summary.total} |`);
  lines.push(`| Superadas | ${summary.passed} |`);
  lines.push(`| Fallidas | ${summary.failed} |`);
  lines.push(`| Tasa de éxito | ${summary.passRate} % |`);
  lines.push(`| Errores de red/HTTP | ${summary.errors} |`);
  lines.push(`| Modo live | ${summary.byMode.live || 0} |`);
  lines.push(`| Modo demo | ${summary.byMode.demo || 0} |`);
  lines.push(`| Latencia cliente media / mediana / p95 | ${summary.latency.avgMs} / ${summary.latency.medianMs} / ${summary.latency.p95Ms} ms |`);
  lines.push(`| Latencia servidor (LLM) media / mediana / p95 | ${summary.latency.serverAvgMs} / ${summary.latency.serverMedianMs} / ${summary.latency.serverP95Ms} ms |`);
  lines.push("");
  lines.push("## Por categoría");
  lines.push("");
  lines.push("| Categoría | Superadas | Total | % |");
  lines.push("| --- | --- | --- | --- |");
  for (const [cat, v] of Object.entries(summary.byCategory)) {
    lines.push(`| ${cat} | ${v.passed} | ${v.total} | ${v.total ? ((v.passed / v.total) * 100).toFixed(1) : 0} % |`);
  }
  lines.push("");
  lines.push("## Proveedores y modelos");
  lines.push("");
  lines.push("| Proveedor | Respuestas |");
  lines.push("| --- | --- |");
  for (const [prov, n] of Object.entries(summary.byProvider)) lines.push(`| ${prov} | ${n} |`);
  lines.push("");
  lines.push("| Modelo | Respuestas |");
  lines.push("| --- | --- |");
  for (const [model, n] of Object.entries(summary.byModel)) lines.push(`| ${model} | ${n} |`);
  lines.push("");
  lines.push("## Uso de contexto V2.0 y RAG");
  lines.push("");
  lines.push("- **contextV2:** " + (Object.entries(summary.contextCounts).map(([k, v]) => `${k} (${v})`).join(", ") || "ninguno"));
  lines.push("");
  const failed = results.filter((r) => !r.passed);
  lines.push("## Fallos");
  lines.push("");
  if (failed.length === 0) {
    lines.push("Sin fallos: las 50 preguntas superaron sus comprobaciones.");
  } else {
    for (const r of failed) {
      lines.push(`### ${r.id} · ${r.question}`);
      lines.push("");
      lines.push(`- Modo/proveedor/modelo: ${r.mode} / ${r.provider} / ${r.model}`);
      lines.push(`- Checks: ${r.groupsPassed}/${r.groupsTotal} (mínimo ${r.minPass})${r.error ? ` · error: ${r.error}` : ""}`);
      for (const c of r.checks.filter((x) => !x.passed)) {
        lines.push(`- Falta: ${c.any.join(" | ")}`);
      }
      lines.push(`- Extracto: ${short(r.reply) || "(sin respuesta)"}`);
      lines.push("");
    }
  }
  lines.push("## Detalle de las 50 preguntas");
  lines.push("");
  lines.push("| ID | Categoría | Resultado | Checks | Modo | Proveedor | Modelo | ms | Pregunta |");
  lines.push("| --- | --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const r of results) {
    lines.push(
      `| ${r.id} | ${r.category} | ${r.passed ? "✅" : "❌"} | ${r.groupsPassed}/${r.groupsTotal} | ${r.mode} | ${r.provider} | ${r.model} | ${r.clientLatencyMs} | ${r.question.replace(/\|/g, "\\|")} |`
    );
  }
  lines.push("");
  lines.push("## Respuestas completas");
  lines.push("");
  for (const r of results) {
    lines.push(`### ${r.id} · ${r.question}`);
    lines.push("");
    lines.push(
      `_${r.passed ? "✅ PASS" : "❌ FAIL"} · checks ${r.groupsPassed}/${r.groupsTotal} · ${r.mode}/${r.provider}/${r.model} · ${r.clientLatencyMs} ms · routedTo=${r.routedTo} · contextV2=${(r.contextV2 || []).join(",") || "—"}_`
    );
    lines.push("");
    lines.push(r.reply ? r.reply : `> ${r.error || "Sin respuesta"}`);
    lines.push("");
  }
  return lines.join("\n");
}

async function main() {
  const args = parseArgs(process.argv);
  const items = args.only ? QUESTIONS.filter((q) => args.only.includes(q.id)) : QUESTIONS;
  if (items.length === 0) {
    console.error("No hay preguntas que coincidan con --only");
    process.exit(1);
  }
  console.log(`PIRAGU AI 360 · Batería de ${items.length} preguntas · ${args.url} · concurrencia ${args.concurrency}`);
  const startedAt = new Date().toISOString();
  const results = await runPool(items, args.concurrency, (item) => askOne(args.url, item, args.timeout));
  const finishedAt = new Date().toISOString();
  const summary = aggregate(results, { startedAt, finishedAt, url: args.url, concurrency: args.concurrency });

  const payload = { summary, results };
  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, JSON.stringify(payload, null, 2) + "\n", "utf8");
  fs.mkdirSync(path.dirname(args.md), { recursive: true });
  fs.writeFileSync(args.md, renderMarkdown(summary, results) + "\n", "utf8");

  console.log("");
  console.log(`Resultado: ${summary.passed}/${summary.total} superadas (${summary.passRate} %) · live=${summary.byMode.live || 0} demo=${summary.byMode.demo || 0} · errores=${summary.errors}`);
  console.log(`Latencia cliente media ${summary.latency.avgMs} ms · mediana ${summary.latency.medianMs} ms · p95 ${summary.latency.p95Ms} ms`);
  console.log(`JSON: ${args.out}`);
  console.log(`Informe: ${args.md}`);

  if (args.strict && summary.failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error("Error fatal en la batería:", err);
  process.exit(1);
});

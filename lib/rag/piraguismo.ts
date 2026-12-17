// Base de conocimiento (RAG-lite) para PIRAGU AI
// Contenido curado para respuestas expertas en piragüismo (Galicia/FEGAPI/RFEP/ICF)

export type KBChunk = {
  id: string;
  title: string;
  tags: string[];
  content: string;
};

export const PIRAGUISMO_KB: KBChunk[] = [
  {
    id: "modalidades",
    title: "Modalidades de piragüismo",
    tags: ["modalidad", "sprint", "maraton", "slalom", "kayak de mar", "polo", "dragon", "paracanoe", "aguas bravas", "surf ski", "descenso"],
    content:
      "Modalidades principales: Sprint (velocidad en aguas tranquilas, distancias 200/500/1000m, calles). Maratón (larga distancia con porteo). Slalom (puertas en aguas bravas, penalizaciones 2s toque / 50s salto puerta). Aguas bravas/descenso. Kayak de mar (travesías y competición en mar abierto). Piragüismo polo (equipo 5v5 en kayak). Dragon boat (embarcación de equipo). Paracanoe (adaptado). Surf ski. Freestyle. En Galicia tienen especial peso sprint, maratón, kayak de mar y descenso técnico en ríos como Miño y Sil.",
  },
  {
    id: "embarcaciones",
    title: "Tipos de embarcaciones y siglas",
    tags: ["k1", "k2", "k4", "c1", "c2", "c4", "kayak", "canoa", "embarcacion", "barco", "siglas"],
    content:
      "Kayak (K): palista sentado, pala de doble hoja, usa timón. K1=1 palista, K2=2, K4=4. Canoa (C): palista arrodillado/semiarrodillado, pala de una hoja, sin timón en sprint tradicional. C1=1, C2=2, C4=4. Kayak de mar: más estable, con timón/orza, compartimentos estancos. Surf ski: kayak de mar abierto de alto rendimiento. Dragon boat: 10 o 20 palistas + timonel + tambor. Materiales habituales: carbono, kevlar, fibra de vidrio, polietileno (turismo/iniciación).",
  },
  {
    id: "tecnica-palada-kayak",
    title: "Técnica de palada en kayak",
    tags: ["palada", "tecnica", "kayak", "cadencia", "simetria", "biomecanica", "agarre", "traccion", "salida"],
    content:
      "Ciclo de palada kayak: agarre/entrada (hoja entra cerca de pies, mano alta), tracción (empuje con torso/rotación, no solo brazos), salida (retirar hoja a la altura de cadera), fase aérea/recuperación. Claves: rotación de tronco, caja (manos separadas ancho hombros), pierna/pedaleo empuja en lado de tracción, mantener cadencia estable. Errores comunes: tirar solo con brazos, entrar lejos, pala demasiado profunda, poca rotación, asimetría izquierda-derecha. Métricas útiles: cadencia (SPM), longitud de palada, simetría %, velocidad, pulso, split 500m.",
  },
  {
    id: "tecnica-canoa",
    title: "Técnica de palada en canoa",
    tags: ["canoa", "c1", "c2", "tecnica", "palada", "arrodillado"],
    content:
      "En canoa el palista va de rodillas (posición de caballero) y pala por un solo lado (o cambia). Fases: entrada adelantada, tracción potente con tronco y cadera, salida limpia, recuperación. Importante: estabilidad activa, control de trayectoria (corrección con golpe de timón/rudder al final), transferencia de peso y uso de cadera. C2 requiere sincronización total.",
  },
  {
    id: "entrenamiento",
    title: "Entrenamiento y planificación",
    tags: ["entrenamiento", "plan", "series", "aerobico", "umbral", "vo2", "fuerza", "periodizacion", "calentamiento"],
    content:
      "Zonas orientativas (frecuencia cardíaca): Z1 regenerativa (60-70% FCmax), Z2 aeróbica base (70-80%), Z3 umbral (80-88%), Z4 VO2máx (88-95%), Z5 neuromuscular/esprint (>95%). Sesión tipo: calentamiento 10-15 min, bloque principal (técnica/series/continuo), vuelta a la calma y estiramientos. Ejemplos: aeróbico 4x10' Z2 rec 2'; umbral 3x8' Z3 rec 3'; velocidad 8x30\" Z5 rec 90\"; técnica 6x2' foco simetría/cadencia. Fuerza complementaria: core, dorsal, hombro estable, pierna. Periodizar por macrociclos (base, específico, competitivo, transición).",
  },
  {
    id: "seguridad-agua",
    title: "Seguridad en piragüismo",
    tags: ["seguridad", "sos", "rescate", "chaleco", "viento", "oleaje", "hipotermia", "nadar", "emergencia", "112"],
    content:
      "Reglas de oro: llevar siempre chaleco/help (PFD) homologado, avisar plan de ruta y hora de regreso, revisar meteo antes de salir, nunca ir solo si es evitable, llevar teléfono en bolsa estanca y silbato. Umbrales orientativos: viento <15 km/h óptimo; 15-25 km/h precaución (solo experimentados); >25 km/h o rachas fuertes NO SALIR. Agua fría (<14-15°C) riesgo de hipotermia: usar neopreno/seco, minimizar tiempo de inmersión. Si vuelco: mantener calma, quedarse con la embarcación (flota), señalizar, nadar a orilla solo si es seguro y cerca. Emergencias: 112. Salvamento Marítimo: 900 202 202. En río: evitar obstáculos, cepos y árboles caídos; conocer la zona.",
  },
  {
    id: "meteo-galicia",
    title: "Meteorología y rías de Galicia",
    tags: ["meteo", "meteogalicia", "ria", "viento", "marea", "olas", "galicia", "arousa", "vigo", "pontevedra", "muros", "noia", "arestas", "finisterre"],
    content:
      "Fuentes oficiales: MeteoGalicia (meteogalicia.gal), AEMET, Puertos del Estado. Rías Baixas: Arousa, Pontevedra, Vigo, Muros-Noia/Arousa Norte (más protegidas en general, pero con viento local y mareas). Rías Altas y Costa da Morte: más expuestas a oleaje atlántico y viento. Considerar: dirección/intensidad viento, rachas, altura de ola, periodo, marea (corrientes en bocanas/canales), visibilidad (niebla), temperatura agua/aire. Nordeste (Nordés) puede generar mar plano en interior de rías pero peligro en salida; Suroeste suele traer mar de fondo. Planificar entrada/salida por estado de marea.",
  },
  {
    id: "fegapi",
    title: "Federación Galega de Piragüismo (FEGAPI)",
    tags: ["fegapi", "federacion", "galicia", "licencia", "club", "competicion", "pontevedra", "verducido"],
    content:
      "La Federación Galega de Piragüismo (FEGAPI) es la entidad que promueve y regula el piragüismo en Galicia. Sede/contacto oficial: Rúa Gavián, s/n, Encoro de Pontillón de Castro, 36151 Verducido (Pontevedra). Tel: +34 986 84 21 06. Email: kayak-canoa@fegapi.org. Web: fegapi.es. Gestiona licencias federativas, calendario y competiciones gallegas, tecnificación y relación con clubes. Para trámites oficiales, licencias y seguros, confirmar siempre en los canales oficiales de FEGAPI/RFEP.",
  },
  {
    id: "material-mantenimiento",
    title: "Material y mantenimiento",
    tags: ["material", "mantenimiento", "reparacion", "carbono", "pala", "chaleco", "casco", "timón", "inventario"],
    content:
      "Revisión básica: casco (fisuras, golpes, deformaciones), timón/orza y pedalera (tornillos, cables), asiento, bañera, tapones de achique, cinta de transporte. Pala: revisar hojas, ajuste y apriete. Chaleco: estado de cierres, espuma, costuras. Tras uso en mar: aclarar con agua dulce (timón, pedales, tornillos). Reparaciones: fisuras pequeñas en composite pueden requerir resina epoxi/fibra según gravedad; daños estructurales los debe valorar técnico. Almacenar embarcaciones en soportes adecuados, sin presión puntual, protegidas de sol prolongado.",
  },
  {
    id: "competicion-reglamento",
    title: "Competición y conceptos básicos",
    tags: ["competicion", "regata", "reglamento", "salida", "porteo", "descalificacion", "sprint", "maraton"],
    content:
      "Sprint: salida en calle, alineación, salida nula puede penalizar; gana menor tiempo. Maratón: salidas en grupo, incluye porteos (bajar y correr con embarcación en puntos señalizados) y estrategia de grupo/olas. Categorías por edad (benjamín a veterano) y por embarcación. Reglas comunes: respetar balizamiento, seguridad, material reglamentario, dorsal/licencia. Para normativa exacta y actualizada consultar RFEP/ICF/FEGAPI (reglamentos cambian por temporada).",
  },
  {
    id: "nutricion-hidratacion",
    title: "Nutrición e hidratación para palistas",
    tags: ["nutricion", "hidratacion", "comida", "energia", "recuperacion", "competicion"],
    content:
      "Hidratación: beber antes, durante y después; en sesiones >60-90 min considerar bebida con electrolitos. Pre-entreno (2-3h antes): comida rica en hidratos de carbono, moderada en proteína, baja en grasa/fibra. Durante esfuerzo largo: 30-60 g HC/h según tolerancia. Post-entreno (30-60 min): carbohidrato + proteína para recuperación (ej. fruta/yogur, bocadillo, leche). En competición: probar estrategia en entrenos, no estrenar alimentos el día de regata.",
  },
  {
    id: "turismo-galicia",
    title: "Turismo náutico en Galicia",
    tags: ["turismo", "ruta", "rias baixas", "ribeira sacra", "costa da morte", "miño", "sil", "cies", "ons", "arousa"],
    content:
      "Zonas destacadas: Rías Baixas (Arousa, Pontevedra, Vigo) para rutas de iniciación y paisaje; Ribeira Sacra (Miño/Sil) para rutas de naturaleza y cañones; Costa da Morte para palistas expertos por exposición al Atlántico; Illas Atlánticas (Cíes, Ons, Sálvora, Cortegada) con permisos/regulación y valor natural alto. Recomendaciones: elegir ruta por nivel, revisar marea/viento, llevar chaleco, agua, protección solar, móvil estanco, y contratar club/guía local cuando no se conoce la zona.",
  },
];

function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function retrievePiraguismoContext(query: string, maxChunks = 4): { chunks: KBChunk[]; contextText: string } {
  const q = normalize(query);
  const terms = q.split(" ").filter((t) => t.length > 2);

  const scored = PIRAGUISMO_KB.map((chunk) => {
    const hay = normalize(`${chunk.title} ${chunk.tags.join(" ")} ${chunk.content}`);
    let score = 0;
    for (const term of terms) {
      if (hay.includes(term)) score += 2;
      // small boost for tag/title matches
      if (normalize(chunk.title).includes(term)) score += 2;
      if (chunk.tags.some((tag) => normalize(tag).includes(term) || term.includes(normalize(tag)))) score += 2;
    }
    // Intent boosts
    if (/segur|sos|viento|vento|ola|mar|rescate|hipoterm/.test(q) && chunk.id === "seguridad-agua") score += 6;
    if (/meteo|ria|marea|galicia/.test(q) && chunk.id === "meteo-galicia") score += 5;
    if (/k1|k2|k4|c1|c2|embarc|kayak|canoa/.test(q) && (chunk.id === "embarcaciones" || chunk.id === "tecnica-palada-kayak")) score += 4;
    if (/entren|serie|plan|fuerza|cadencia|tecnica|palada/.test(q) && (chunk.id === "entrenamiento" || chunk.id === "tecnica-palada-kayak")) score += 4;
    if (/fegapi|feder|licen|club/.test(q) && chunk.id === "fegapi") score += 6;
    if (/ruta|turis|cies|ons|sil|mino/.test(q) && chunk.id === "turismo-galicia") score += 5;
    if (/material|repar|manten|tim[oó]n|chaleco/.test(q) && chunk.id === "material-mantenimiento") score += 5;
    if (/regla|regata|competi|maraton|sprint/.test(q) && chunk.id === "competicion-reglamento") score += 4;
    return { chunk, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxChunks);

  // Always include a base safety/federation hint when no strong match
  const selected = scored.length > 0 ? scored.map((s) => s.chunk) : [PIRAGUISMO_KB[0], PIRAGUISMO_KB[4], PIRAGUISMO_KB[7]];

  const contextText = selected
    .map((c, i) => `[#${i + 1} ${c.title}]\n${c.content}`)
    .join("\n\n");

  return { chunks: selected, contextText };
}

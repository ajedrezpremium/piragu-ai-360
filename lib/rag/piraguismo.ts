// Base de conocimiento (RAG-lite) para PIRAGU AI
// Contenido curado para respuestas expertas en piragüismo (Galicia/FEGAPI/RFEP/ICF)

import { SAFETY_ZONES } from "@/lib/safety/zones";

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
  {
    id: "turismo-practica-v2",
    title: "Acceso a la práctica y turismo náutico V2.0 (reserva rápida)",
    tags: ["turismo", "reserva", "reserva rapida", "visitantes", "residentes", "practica regular", "actividad puntual", "operadores", "clubes", "escuelas", "empresas", "oferta", "alquiler", "bono", "mensual", "curso", "travesia", "experiencia", "alquiler", "kayak"],
    content:
      "El módulo /turismo ofrece acceso a la práctica y turismo náutico con una oferta actualizada y reserva rápida, diferenciando dos públicos. Para visitantes (actividad puntual): 11 experiencias como Ruta dos Batuxos · Illa de Arousa (25 €/persona, 2 h, iniciación), Illas Cíes · Periplo completo (65 €, 5 h, avanzado), Ría de Aldán · Ruta familiar (20 €), Cañones del Sil (40 €, 3 h 30 min), Descenso do Miño · Tui–A Guarda (30 €), Faro de Fisterra · Costa da Morte (55 €, avanzado), Kayak ao solpor · Ría de Vigo (25 €, atardecer), Alquiler de kayak · Encoro de Castrelo (15 €/hora), Ruta en dragón boat · O Grove (22 €), Ría de Ortigueira · Día de ría (22 €) y Bautismo de kayak · Miño urbano en Ourense (18 €). Para residentes (práctica regular): 9 programas mensuales como Curso mensual de iniciación al kayak (45 €/mes, 1 día/semana), Grupo de base K1 en Verducido (50 €/mes, 2 días/semana), Escuela de kayak de mar · Progresión en Cesantes (60 €/mes), Piragüismo inclusivo · sesión semanal adaptada en Aldán (30 €/mes), Bono 8 salidas al mes · Kayak de mar (55 €/mes), Escuela de base · Descenso do Miño (35 €/mes), Grupo de tecnificación · Miño y Ribeira Sacra (55 €/mes), Club de río · sesión semanal en la Ribeira Sacra (38 €/mes) y Sábados de mar · grupo avanzado en Finisterre (45 €/mes). La oferta la prestan 16 operadores: 7 clubes, 6 escuelas y 3 empresas de turismo activo (Atlántico Kayak Tours, Ribeira Sacra Active, Rías Altas Kayak) en 5 zonas: Rías Baixas, Ribeira Sacra, Costa da Morte, Miño y Rías Altas. En v3.0 la reserva rápida de /turismo se envía a POST /api/bookings y se persiste en Supabase (tourism_bookings) generando una referencia TUR-V-… o TUR-R-…; el usuario recibe un token de cancelación para anularla y, si Stripe está configurado, se ofrece pago con Checkout (sin claves queda como solicitud con paymentStatus no_requerido). Filtros por segmento (visitantes/residentes), zona, categoría, nivel, operador y búsqueda libre; cada operador tiene ficha con tipo, zona, descripción y contacto. Precios y plazas son orientativos: confirmar disponibilidad, condiciones y seguro con el club, escuela u operador; en el agua, chaleco obligatorio y revisar MeteoGalicia (112).",
  },
  {
    id: "gestion-club",
    title: "Gestión, marketing y administración de clubes",
    tags: [
      "club", "clubes", "licencia", "cuota", "socios", "ingresos", "negocio", "patrocinio",
      "marketing", "redes", "instagram", "tiktok", "comunicado", "acta", "junta", "subvencion",
      "subvención", "fiscal", "contabilidad", "iva", "impuesto", "presupuesto", "seguro",
      "rgpd", "datos", "proteccion", "protección", "menores", "escuela", "inscripcion",
      "inscripción", "financiacion", "financiación", "flota", "precio", "tarifa", "temporada",
      "kpi", "fidelizacion", "fidelización", "documentacion", "documentación", "checklist",
    ],
    content:
      "Modelo de ingresos de un club o escuela: cuotas de socios y licencias, alquiler de material, cursos y escuela de iniciación, campus y campamentos, eventos y regatas, patrocinios, subvenciones públicas (Xunta, diputaciones, concellos), turismo náutico y merchandising. Patrocinios locales: prepara un dossier con propuesta, audiencia, visibilidad de marca, contrapartidas, retorno (ROI) e impacto en medios, y ofrece paquetes con datos. Marketing digital de una escuela: redes sociales (Instagram, TikTok, YouTube) con contenido en vídeo y reels de sesiones y testimonios, SEO local y ficha de Google, web con reserva online, newsletter y colaboraciones con empresas, colegios y medios. KPIs: altas de socios, licencias activas, retención y renovación, ocupación de plazas, reservas, conversión, ingresos por actividad, cancelaciones y asistencia. Financiar una flota: subvenciones y ayudas públicas, patrocinios, crowdfunding y donaciones, cuotas de socios, cesión o alquiler de material, leasing o préstamo y convenios con empresas. Precio orientativo: ruta guiada de kayak de 2 h en Galicia, 20-30 € por persona según grupo, material y guía; en temporada baja, packs para empresas, grupos escolares, puentes y fines de semana, descuentos, newsletter y contenido en redes. Fidelización tras el primer curso: seguimiento por email, comunidad y quedadas, newsletter, descuento de continuidad, siguiente nivel formativo y captación como socio. Actas de junta directiva: fecha y lugar, asistentes, orden del día, acuerdos, votaciones y firma de presidente y secretario. Comunicado de regata: fecha, hora, lugar, categorías, plazo de inscripción, dorsal y contacto. Crear un club: acta de constitución, estatutos, socios fundadores, registro en el Rexistro de Asociacións de la Xunta o concello y alta federativa; licencia federativa (absoluta, menor, técnico, turística) con seguro deportivo. Contabilidad y fiscalidad de un club sin ánimo de lucro: libros de cuentas, presupuesto, memoria económica, obligaciones fiscales (impuestos, IVA, retenciones, AEAT/Hacienda) y auditoría si procede. Subvenciones: revisar convocatoria y plazo, presentar memoria, presupuesto y justificación en la sede electrónica. Seguros: responsabilidad civil del organizador, seguro deportivo y accidentes, autorización de tutores y consentimiento para menores. RGPD: consentimiento y finalidad, minimización, conservación, derechos, medidas de seguridad y encargado de tratamiento.",
  },
  {
    id: "directorio-v2",
    title: "Directorio V2.0 de entidades de piragüismo",
    tags: ["directorio", "directory", "entidades", "entidade", "clubes", "escuelas", "escolas", "federaciones", "organismos", "instituciones", "contacto", "galicia", "espana", "internacional"],
    content:
      "El directorio V2.0 (/directorio) reúne 40 entidades de piragüismo: 21 en Galicia, 9 en España y 10 internacionales; por tipo, 17 federaciones, 6 organismos, 10 clubes, 6 escuelas y 1 institución. De ellas, 16 están marcadas como verificadas (apuntan a canales oficiales de referencia) y 24 son fichas orientativas demo que conviene confirmar antes de cualquier trámite, reserva o contacto. Cada ficha incluye nombre, tipo, ámbito, ciudad, provincia y país, descripción localizada (GL/ES/EN), etiquetas, web, correo y teléfono cuando existe. El directorio permite buscar por nombre, ciudad, provincia o etiqueta, filtrar por ámbito (Galicia/España/Internacional), por tipo y por solo verificadas, y muestra estadísticas agregadas. Para añadir o corregir una entidad se invita a escribir desde la página de contacto. Referencias oficiales: FEGAPI (fegapi.es, kayak-canoa@fegapi.org, +34 986 84 21 06), RFEP, ICF, federaciones autonómicas y clubes locales.",
  },
  {
    id: "balizas-gps-v2",
    title: "Balizas GPS y zonas peligrosas V2.0",
    tags: ["baliza", "balizas", "beacon", "gps", "geolocalizacion", "seguimiento", "tracking", "zonas peligrosas", "peligro", "riesgo", "sos", "emergencia", "bateria", "haversine"],
    content:
      "El módulo V2.0 de balizas GPS (/balizas) hace seguimiento geolocalizado de cada piragua según su actividad: entrenamiento, ocio o competición. Cada baliza registra embarcación, deportista o tripulación, club, zona, coordenadas, rumbo, velocidad en nudos, batería y última señal; su estado puede ser normal, atención, SOS o sin señal. La demo incluye 10 balizas (3 de entrenamiento, 6 de ocio, 1 de competición) con posiciones simuladas que se mueven cada 4 segundos, y 6 zonas peligrosas de referencia: Costa da Morte · Muxía (oleaje, nivel alto, radio 16 km), Touriñán · Costa da Morte sur (viento, alto, 11 km), Bateas y canales · Arousa (tráfico, medio, 9 km), Bocana de la Ría de Vigo · Cíes (corriente, medio, 10 km), Miño · zona de presa y cepos (corriente, medio, 8 km) y Fisterra · Cabo y rocas (rocas, medio, 7 km). La distancia entre baliza y zona se calcula con la fórmula de Haversine: si la distancia es menor o igual al radio, la baliza está dentro de la zona y se marca riesgo crítico (nivel alto o SOS) o atención; si está hasta un 35% más allá del radio, queda cerca y en vigilancia. Recomendaciones: dentro de una zona peligrosa, activar protocolo de seguridad, valorar salir de la zona, mantener chaleco, avisar a tierra y llamar al 112 o Salvamento Marítimo 900 202 202. El botón SOS de la demo es simulado. La geolocalización del navegador ('Mi posición') se procesa localmente y no se envía ni se guarda.",
  },
  {
    id: "ips-v3",
    title: "IPS v3.0, seguridad náutica real, check-in/out y SOS",
    tags: [
      "ips", "indice", "índice", "peligrosidad", "peligrosidad de salida", "salida", "nivel",
      "niveles", "asterisco", "asteriscos", "incompleto", "open-meteo", "meteo", "meteorologia",
      "anulacion", "anulación", "guardian", "guardián", "check-in", "checkout", "check-out",
      "sos", "salvamento", "112", "900 202 202", "seguridad", "zona", "zonas", "bocana",
      "corriente", "viento", "oleaje", "niebla", "visibilidad", "pwa", "offline",
    ],
    content:
      `IPS v3.0 (Índice de Peligrosidad de Salida) en /seguridad: es un índice ORIENTATIVO con tres niveles que se muestran siempre con icono, texto y símbolos: * = Precaución (nivel 1), ** = Riesgo alto (nivel 2) y *** = Peligro / actividad suspendida (nivel 3). No sustituye los avisos oficiales de AEMET, MeteoGalicia ni Salvamento Marítimo; en una emergencia real llama al 112 (Salvamento Marítimo 900 202 202). ` +
      `Zonas cubiertas (${SAFETY_ZONES.length}): ${SAFETY_ZONES.map((z) => z.name.es).join("; ")}. ` +
      `Cálculo: el nivel de cada zona es el máximo entre la meteorología real (viento sostenido, rachas, oleaje, visibilidad, temperatura del agua), los peligros intrínsecos de la zona (corriente, rocas, tráfico, reserva, oleaje) y una anulación manual activa del guardián de seguridad. La meteorología procede de Open-Meteo (modelo ICON/DWD, forecast + marine, sin clave) y se muestra con hora de cálculo y fuente; si falta una variable la zona se marca como INCOMPLETO con el dato que falta y, en bocas y corrientes (por ejemplo Bocana de la Ría de Vigo), nunca se muestra por debajo de ** con datos incompletos. El IPS no se presenta como en directo si viene de caché. ` +
      `Anulación manual: solo el guardián de seguridad puede fijar un nivel con motivo obligatorio y caducidad máxima de 6 horas (POST /api/safety/overrides con token de guardián); pasada la caducidad deja de aplicarse. ` +
      `Avisos oficiales: los avisos de AEMET se consultan vía el agregador europeo Meteoalarm (feed CAP/Atom pública, sin clave), se filtran a Galicia y se aplican como factor del IPS cuando afectan a la zona (amarillo, naranja o rojo). Si la fuente no responde se indica que no están disponibles: nunca se inventa un aviso. ` +
      `Check-in / check-out real en /seguridad: se registran deportista, embarcación, tipo (K1, K2, K4, C1, C2, kayak de mar, etc.), zona, hora de salida, regreso estimado y contacto en tierra opcional. El servidor devuelve un token de cierre de un solo uso que solo se guarda en el dispositivo; el listado público nunca muestra teléfonos, contactos de emergencia ni tokens. Si se supera la hora estimada el estado pasa a "retraso"; al cerrar pasa a "regresado". La página se actualiza cada 20 segundos y funciona sin conexión con una cola offline que sincroniza al recuperar la red. ` +
      `SOS realista en dos pasos: confirmación, geolocalización opcional del dispositivo, registro del evento en el servidor y protocolo visible con llamada al 112 y a Salvamento Marítimo (900 202 202). El SOS registra el aviso y muestra el protocolo, pero NO contacta automáticamente con Salvamento ni con el contacto de emergencia: hay que llamar al 112. Se cancela solo con el token del dispositivo. ` +
      `Reservas de turismo en /turismo v3.0: se envían a POST /api/bookings, se persisten en Supabase con referencia TUR-V-… o TUR-R-… y token de cancelación; si Stripe está configurado se ofrece pago con Checkout y si no queda como solicitud (paymentStatus no_requerido). ` +
      `PWA offline: la app es instalable (manifest + service worker), la navegación usa network-first con fallback a /offline, los assets cache-first y nunca se cachean las respuestas de /api/*; los datos cacheados llevan sello de tiempo.`,
  },
  {
    id: "galeria-v2",
    title: "Galería visual del piragüismo V2.0",
    tags: ["galeria", "gallery", "imagenes", "ilustraciones", "fotos", "categorias", "sprint", "mar", "naturaleza", "slalom", "clubes", "eventos"],
    content:
      "La galería V2.0 (/galeria) reúne 12 ilustraciones vectoriales SVG locales y accesibles, sin dependencias externas, organizadas en 6 categorías: sprint, kayak de mar, naturaleza, slalom, clubes y escuelas, y eventos. Escenas: Sprint al amanecer (Encoro de Verducido), Rías Baixas en calma (Ría de Arousa), Costa da Morte (Muxía · Fisterra), Cañones del Sil (Ribeira Sacra), Slalom en aguas bravas (río Miño), Travesía a las Cíes, Entrenamiento de base (Verducido), Regata de velocidad, Descenso del Miño (Tui · A Guarda), Dragón boat (O Grove), Balizas GPS en el agua y Ribeira Sacra. El visor permite filtrar por categoría, ampliar cada imagen y navegar con flechas del teclado, Escape o botones, con textos alternativos localizados GL/ES/EN.",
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
    if (/marketing|patrocin|acta|fiscal|contabil|subvencion|socio|cuota|ingreso|negocio|rgpd|financi|presupuesto|comunicado|seguro|checklist|kpi|fideliz|precio|tarifa|temporada|menor/.test(q) && chunk.id === "gestion-club") score += 7;
    if (/comer|comida|nutric|hidrat|beber|desayun|energia|recuperac|dieta|proteina|carbohidrat|electrolit/.test(q) && chunk.id === "nutricion-hidratacion") score += 8;
    if (/ruta|turis|cies|ons|sil|mino/.test(q) && chunk.id === "turismo-galicia") score += 5;
    const consultaTurismo = /turismo|reserv|visitante|residente|practica|operador|oferta|alquiler|\bbonos?\b|\bmensual|experiencia|travesia|\bcursos?\b/.test(q);
    if (consultaTurismo && chunk.id === "turismo-practica-v2") score += 7;
    // El bloque V2 de turismo es muy largo: solo se recupera si la consulta es de turismo/práctica,
    // para no desplazar al bloque correcto (nutrición, técnica, etc.) en consultas ajenas.
    if (!consultaTurismo && chunk.id === "turismo-practica-v2") score = 0;
    if (/material|repar|manten|tim[oó]n|chaleco/.test(q) && chunk.id === "material-mantenimiento") score += 5;
    if (/regla|regata|competi|maraton|sprint/.test(q) && chunk.id === "competicion-reglamento") score += 4;
    if (/directori|entidad|entidade|club|escola|escuela|school|federaci|organismo/.test(q) && chunk.id === "directorio-v2") score += 6;
    if (/baliza|beacon|gps|geolocal|seguimiento|seguimento|zona peligrosa|zonas perigosas|zona perigosa|zonas peligrosas|hazard|riesgo|risco|sos/.test(q) && chunk.id === "balizas-gps-v2") score += 7;
    if (/galeria|galería|gallery|imagen|imaxe|ilustraci|foto/.test(q) && chunk.id === "galeria-v2") score += 7;
    const consultaIps = /ips|peligrosidad|asterisco|check.?in|check.?out|open.?meteo|incompleto|anulacion|guardian|salvamento|900 202 202|\bsos\b|offline|\bpwa\b/.test(q);
    if (consultaIps && chunk.id === "ips-v3") score += 10;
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

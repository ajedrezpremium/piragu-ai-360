// Acceso a la práctica y turismo náutico (V2.0 · Módulo 5)
// Oferta actualizada de clubes, escuelas y operadores:
// - "puntual": experiencias para visitantes (rutas guiadas, travesías, alquiler, grupos)
// - "regular": programas para residentes (cursos mensuales, entrenamiento regular, bonos)
// Datos demo curados y listos para migrar a Supabase (tourism_operators / tourism_offers / tourism_bookings).

export type Localizado = { gl: string; es: string; en: string };

export const ZONAS_TURISMO = ["Rías Baixas", "Ribeira Sacra", "Costa da Morte", "Miño", "Rías Altas"] as const;
export type ZonaTurismo = (typeof ZONAS_TURISMO)[number];

export type SegmentoOferta = "puntual" | "regular";
export type CategoriaOferta = "ruta" | "travesia" | "alquiler" | "curso" | "entrenamiento" | "grupo";
export type NivelOferta = "iniciacion" | "intermedio" | "avanzado";
export type UnidadPrecio = "persona" | "mes" | "hora";
export type TipoOperador = "Club" | "Escuela" | "Operador";

export type EtiquetaOferta =
  | "familias"
  | "principiantes"
  | "material"
  | "mar"
  | "rio"
  | "nocturna"
  | "grupos"
  | "mensual"
  | "flexible"
  | "competicion"
  | "inclusiva"
  | "progresion"
  | "jovenes"
  | "parejas"
  | "tecnificacion"
  | "seguridad";

export type OperadorTurismo = {
  id: string;
  nombre: string;
  tipo: TipoOperador;
  zona: ZonaTurismo;
  ciudad: string;
  descripcion: Localizado;
  web?: string;
  email?: string;
  telefono?: string;
  verificada: boolean;
  directorioId?: string;
};

export type OfertaTuristica = {
  id: string;
  nombre: string;
  segmento: SegmentoOferta;
  categoria: CategoriaOferta;
  operadorId: string;
  zona: ZonaTurismo;
  nivel: NivelOferta;
  duracionMin: number;
  distanciaKm?: number;
  frecuencia?: Localizado;
  precio: number;
  unidadPrecio: UnidadPrecio;
  plazasPorTurno: number;
  horarios: Localizado[];
  descripcion: Localizado;
  etiquetas: EtiquetaOferta[];
  destacada?: boolean;
  nueva?: boolean;
};

/** Fecha de la última revisión de la oferta (demo). */
export const OFERTA_ACTUALIZADA = "2026-12-18";

const soloHora = (hora: string): Localizado => ({ gl: hora, es: hora, en: hora });

export const OPERADORES: OperadorTurismo[] = [
  // ───────────────────────── CLUBES (vinculados al directorio) ─────────────────────────
  {
    id: "op-club-tudense",
    nombre: "Club Kayak Tudense",
    tipo: "Club",
    zona: "Miño",
    ciudad: "Tui",
    directorioId: "dir-club-tudense",
    descripcion: {
      gl: "Club histórico do Baixo Miño: descenso do Miño, escola de base e competición.",
      es: "Club histórico del Baixo Miño: descenso del Miño, escuela de base y competición.",
      en: "Historic Baixo Miño club: Miño river descent, youth school and competition.",
    },
    verificada: false,
  },
  {
    id: "op-club-rianxo",
    nombre: "Club de Piragüismo Rianxo",
    tipo: "Club",
    zona: "Rías Baixas",
    ciudad: "Rianxo",
    directorioId: "dir-club-rianxo",
    descripcion: {
      gl: "Club da Ría de Arousa con actividade de base, kayak de mar e rutas turísticas.",
      es: "Club de la Ría de Arousa con actividad de base, kayak de mar y rutas turísticas.",
      en: "Ría de Arousa club with youth activity, sea kayaking and tourist routes.",
    },
    verificada: false,
  },
  {
    id: "op-club-cesantes",
    nombre: "Club de Piragüismo Cesantes",
    tipo: "Club",
    zona: "Rías Baixas",
    ciudad: "Redondela",
    directorioId: "dir-club-cesantes",
    descripcion: {
      gl: "Club da Ría de Vigo con travesías ás Illas Cíes e escola de kayak de mar.",
      es: "Club de la Ría de Vigo con travesías a las Islas Cíes y escuela de kayak de mar.",
      en: "Ría de Vigo club offering Cíes Islands crossings and a sea kayak school.",
    },
    verificada: false,
  },
  {
    id: "op-club-aldan",
    nombre: "Club Náutico Aldán",
    tipo: "Club",
    zona: "Rías Baixas",
    ciudad: "Aldán (Cangas)",
    directorioId: "dir-club-aldan",
    descripcion: {
      gl: "Club da Ría de Aldán orientado a iniciación, familias e kayak de mar inclusivo.",
      es: "Club de la Ría de Aldán orientado a iniciación, familias y kayak de mar inclusivo.",
      en: "Ría de Aldán club focused on beginners, families and inclusive sea kayaking.",
    },
    verificada: false,
  },
  {
    id: "op-club-ourense",
    nombre: "Club Piragüismo Ourense",
    tipo: "Club",
    zona: "Ribeira Sacra",
    ciudad: "Ourense",
    directorioId: "dir-club-ourense",
    descripcion: {
      gl: "Club con saídas polo Miño urbano e a Ribeira Sacra (Cañóns do Sil).",
      es: "Club con salidas por el Miño urbano y la Ribeira Sacra (Cañones del Sil).",
      en: "Club with outings on the urban Miño and the Ribeira Sacra (Sil canyons).",
    },
    verificada: false,
  },
  {
    id: "op-club-finisterre",
    nombre: "Club Náutico Finisterre",
    tipo: "Club",
    zona: "Costa da Morte",
    ciudad: "Fisterra",
    directorioId: "dir-club-finisterre",
    descripcion: {
      gl: "Club da Costa da Morte especializado en kayak de mar e travesías expostas.",
      es: "Club de la Costa da Morte especializado en kayak de mar y travesías expuestas.",
      en: "Costa da Morte club specialising in sea kayaking and exposed crossings.",
    },
    verificada: false,
  },
  {
    id: "op-club-breogan",
    nombre: "Club Breogán do Grove",
    tipo: "Club",
    zona: "Rías Baixas",
    ciudad: "O Grove",
    directorioId: "dir-club-breogan",
    descripcion: {
      gl: "Club do Grove con dragón boat, piragüismo de base e saídas pola Ría de Arousa.",
      es: "Club de O Grove con dragón boat, piragüismo de base y salidas por la Ría de Arousa.",
      en: "O Grove club with dragon boat, youth canoeing and outings on the Arousa estuary.",
    },
    verificada: false,
  },

  // ───────────────────────── ESCUELAS (vinculadas al directorio) ─────────────────────────
  {
    id: "op-escola-rianxo",
    nombre: "Escuela de Piragüismo Rianxo",
    tipo: "Escuela",
    zona: "Rías Baixas",
    ciudad: "Rianxo",
    directorioId: "dir-escola-rianxo",
    descripcion: {
      gl: "Escola de piragüismo e rutas guiadas pola Ría de Arousa, con cursos mensuais para residentes.",
      es: "Escuela de piragüismo y rutas guiadas por la Ría de Arousa, con cursos mensuales para residentes.",
      en: "Canoeing school and guided routes on the Arousa estuary, with monthly courses for residents.",
    },
    verificada: false,
  },
  {
    id: "op-escola-verducido",
    nombre: "Escuela de Piragüismo Verducido",
    tipo: "Escuela",
    zona: "Rías Baixas",
    ciudad: "A Lama",
    directorioId: "dir-escola-verducido",
    descripcion: {
      gl: "Escola de iniciación e tecnificación en augas tranquilas do encoro de Verducido.",
      es: "Escuela de iniciación y tecnificación en aguas tranquilas del embalse de Verducido.",
      en: "Beginner and advanced school on the calm waters of Verducido reservoir.",
    },
    verificada: false,
  },
  {
    id: "op-escola-cesantes",
    nombre: "Escuela Náutica Cesantes",
    tipo: "Escuela",
    zona: "Rías Baixas",
    ciudad: "Redondela",
    directorioId: "dir-escola-cesantes",
    descripcion: {
      gl: "Escola de kayak de mar con progresión para travesías pola Ría de Vigo.",
      es: "Escuela de kayak de mar con progresión para travesías por la Ría de Vigo.",
      en: "Sea kayak school with progression towards Ría de Vigo crossings.",
    },
    verificada: false,
  },
  {
    id: "op-escola-tudense",
    nombre: "Escuela de Piragüismo Kayak Tudense",
    tipo: "Escuela",
    zona: "Miño",
    ciudad: "Tui",
    directorioId: "dir-escola-tudense",
    descripcion: {
      gl: "Escola de base e descenso do Miño para todas as idades.",
      es: "Escuela de base y descenso del Miño para todas las edades.",
      en: "Youth school and Miño descent for all ages.",
    },
    verificada: false,
  },
  {
    id: "op-escola-finisterre",
    nombre: "Escuela de Kayak de Mar Finisterre",
    tipo: "Escuela",
    zona: "Costa da Morte",
    ciudad: "Fisterra",
    directorioId: "dir-escola-finisterre",
    descripcion: {
      gl: "Formación específica en mar aberto, navegación, seguridade e rescate.",
      es: "Formación específica en mar abierto, navegación, seguridad y rescate.",
      en: "Specific open-sea training: navigation, safety and rescue.",
    },
    verificada: false,
  },
  {
    id: "op-escola-ourense",
    nombre: "Escuela de Piragüismo Ourense",
    tipo: "Escuela",
    zona: "Ribeira Sacra",
    ciudad: "Ourense",
    directorioId: "dir-escola-ourense",
    descripcion: {
      gl: "Iniciación no Miño, aluguer de embarcacións e saídas de turismo activo na Ribeira Sacra.",
      es: "Iniciación en el Miño, alquiler de embarcaciones y salidas de turismo activo en la Ribeira Sacra.",
      en: "Beginner sessions on the Miño, boat rental and active tourism outings in Ribeira Sacra.",
    },
    verificada: false,
  },

  // ───────────────────────── OPERADORES DE TURISMO ACTIVO (demo) ─────────────────────────
  {
    id: "op-atlantico",
    nombre: "Atlántico Kayak Tours",
    tipo: "Operador",
    zona: "Rías Baixas",
    ciudad: "Vigo (Bouzas)",
    email: "reservas@atlantico-kayak.example",
    descripcion: {
      gl: "Operador de turismo activo especializado en rutas ao solpor pola Ría de Vigo e bonos mensuais de kayak de mar.",
      es: "Operador de turismo activo especializado en rutas al atardecer por la Ría de Vigo y bonos mensuales de kayak de mar.",
      en: "Active tourism operator specialising in sunset routes on the Ría de Vigo and monthly sea-kayak passes.",
    },
    verificada: false,
  },
  {
    id: "op-ribeirasacra",
    nombre: "Ribeira Sacra Active",
    tipo: "Operador",
    zona: "Ribeira Sacra",
    ciudad: "Monforte de Lemos",
    email: "reservas@ribeira-sacra-active.example",
    descripcion: {
      gl: "Operador local de kayak de río e sendeirismo acuático nos canóns do Sil e do Miño.",
      es: "Operador local de kayak de río y senderismo acuático en los cañones del Sil y del Miño.",
      en: "Local operator for river kayaking and water hiking in the Sil and Miño canyons.",
    },
    verificada: false,
  },
  {
    id: "op-riasaltas",
    nombre: "Rías Altas Kayak",
    tipo: "Operador",
    zona: "Rías Altas",
    ciudad: "Ortigueira",
    email: "reservas@rias-altas-kayak.example",
    descripcion: {
      gl: "Operador de rutas guiadas pola ría de Ortigueira e a costa norte de Ferrolterra.",
      es: "Operador de rutas guiadas por la ría de Ortigueira y la costa norte de Ferrolterra.",
      en: "Operator running guided routes on the Ortigueira estuary and the northern Ferrolterra coast.",
    },
    verificada: false,
  },
];

export const OFERTA_TURISTICA: OfertaTuristica[] = [
  // ───────────────────────── VISITANTES · ACTIVIDAD PUNTUAL (11) ─────────────────────────
  {
    id: "oft-batuxos",
    nombre: "Ruta dos Batuxos · Illa de Arousa",
    segmento: "puntual",
    categoria: "ruta",
    operadorId: "op-club-rianxo",
    zona: "Rías Baixas",
    nivel: "iniciacion",
    duracionMin: 120,
    distanciaKm: 6,
    precio: 25,
    unidadPrecio: "persona",
    plazasPorTurno: 8,
    horarios: [soloHora("10:30"), soloHora("17:00")],
    descripcion: {
      gl: "Recorrido tranquilo por bateas e augas calmas. Ideal para familias e primeiro contacto co piragüismo.",
      es: "Recorrido tranquilo por bateas y aguas calmas. Ideal para familias y primer contacto con el piragüismo.",
      en: "Relaxed route among mussel rafts and calm waters. Ideal for families and first-time paddlers.",
    },
    etiquetas: ["familias", "principiantes", "material"],
    destacada: true,
  },
  {
    id: "oft-cies",
    nombre: "Illas Cíes · Periplo completo",
    segmento: "puntual",
    categoria: "travesia",
    operadorId: "op-club-cesantes",
    zona: "Rías Baixas",
    nivel: "avanzado",
    duracionMin: 300,
    distanciaKm: 20,
    precio: 65,
    unidadPrecio: "persona",
    plazasPorTurno: 6,
    horarios: [soloHora("09:00")],
    descripcion: {
      gl: "Circunnavegación do parque nacional marítimo-terrestre. Augas cristalinas e praias vírxenes.",
      es: "Circunnavegación del parque nacional marítimo-terrestre. Aguas cristalinas y playas vírgenes.",
      en: "Circuit of the national maritime-terrestrial park. Crystal-clear waters and unspoilt beaches.",
    },
    etiquetas: ["mar", "material", "seguridad"],
    destacada: true,
  },
  {
    id: "oft-aldan",
    nombre: "Ría de Aldán · Ruta familiar",
    segmento: "puntual",
    categoria: "ruta",
    operadorId: "op-club-aldan",
    zona: "Rías Baixas",
    nivel: "iniciacion",
    duracionMin: 90,
    distanciaKm: 5,
    precio: 20,
    unidadPrecio: "persona",
    plazasPorTurno: 10,
    horarios: [soloHora("11:00"), soloHora("17:30")],
    descripcion: {
      gl: "Paseo seguro pola ría con paradas en praias de area branca.",
      es: "Paseo seguro por la ría con paradas en playas de arena blanca.",
      en: "Safe outing on the estuary with stops at white-sand beaches.",
    },
    etiquetas: ["familias", "principiantes"],
  },
  {
    id: "oft-sil",
    nombre: "Cañones del Sil",
    segmento: "puntual",
    categoria: "ruta",
    operadorId: "op-club-ourense",
    zona: "Ribeira Sacra",
    nivel: "intermedio",
    duracionMin: 210,
    distanciaKm: 14,
    precio: 40,
    unidadPrecio: "persona",
    plazasPorTurno: 8,
    horarios: [soloHora("10:00"), soloHora("16:00")],
    descripcion: {
      gl: "Espectacular ruta entre viñedos en socalcos e paredes de granito de 500 m.",
      es: "Espectacular ruta entre viñedos en terraza y paredes de granito de 500 m.",
      en: "Spectacular route between terraced vineyards and 500 m granite walls.",
    },
    etiquetas: ["rio", "material"],
    destacada: true,
  },
  {
    id: "oft-mino",
    nombre: "Descenso do Miño · Tui–A Guarda",
    segmento: "puntual",
    categoria: "ruta",
    operadorId: "op-club-tudense",
    zona: "Miño",
    nivel: "iniciacion",
    duracionMin: 150,
    distanciaKm: 12,
    precio: 30,
    unidadPrecio: "persona",
    plazasPorTurno: 12,
    horarios: [soloHora("10:00"), soloHora("12:30")],
    descripcion: {
      gl: "Descenso suave pola fronteira natural entre Galicia e Portugal, con avistamento de aves.",
      es: "Descenso suave por la frontera natural entre Galicia y Portugal, con avistamiento de aves.",
      en: "Easy descent along the natural border between Galicia and Portugal, with birdwatching.",
    },
    etiquetas: ["familias", "rio", "principiantes"],
  },
  {
    id: "oft-fisterra",
    nombre: "Faro de Fisterra · Costa da Morte",
    segmento: "puntual",
    categoria: "travesia",
    operadorId: "op-club-finisterre",
    zona: "Costa da Morte",
    nivel: "avanzado",
    duracionMin: 240,
    distanciaKm: 18,
    precio: 55,
    unidadPrecio: "persona",
    plazasPorTurno: 6,
    horarios: [soloHora("09:30")],
    descripcion: {
      gl: "Travesía exposta de alto valor paisaxístico. Require experiencia e chaleco obrigatorio.",
      es: "Travesía expuesta de alto valor paisajístico. Requiere experiencia y chaleco obligatorio.",
      en: "Exposed crossing with stunning scenery. Experience and a buoyancy aid are required.",
    },
    etiquetas: ["mar", "seguridad"],
  },
  {
    id: "oft-solpor",
    nombre: "Kayak ao solpor · Ría de Vigo",
    segmento: "puntual",
    categoria: "ruta",
    operadorId: "op-atlantico",
    zona: "Rías Baixas",
    nivel: "iniciacion",
    duracionMin: 105,
    distanciaKm: 6,
    precio: 25,
    unidadPrecio: "persona",
    plazasPorTurno: 10,
    horarios: [soloHora("19:00")],
    descripcion: {
      gl: "Saída ao solpor desde Bouzas con parada para observar a posta de sol sobre as Cíes.",
      es: "Salida al atardecer desde Bouzas con parada para ver la puesta de sol sobre las Cíes.",
      en: "Sunset outing from Bouzas with a stop to watch the sun set over the Cíes Islands.",
    },
    etiquetas: ["nocturna", "parejas", "material"],
    nueva: true,
  },
  {
    id: "oft-alquiler-castrelo",
    nombre: "Alquiler de kayak · Encoro de Castrelo",
    segmento: "puntual",
    categoria: "alquiler",
    operadorId: "op-escola-ourense",
    zona: "Ribeira Sacra",
    nivel: "iniciacion",
    duracionMin: 60,
    precio: 15,
    unidadPrecio: "hora",
    plazasPorTurno: 20,
    horarios: [soloHora("10:00"), soloHora("12:00"), soloHora("16:00"), soloHora("18:00")],
    descripcion: {
      gl: "Aluguer libre de kayak de augas tranquilas con material de seguridade incluído.",
      es: "Alquiler libre de kayak de aguas tranquilas con material de seguridad incluido.",
      en: "Self-guided rental on calm waters with safety equipment included.",
    },
    etiquetas: ["material", "familias", "principiantes"],
  },
  {
    id: "oft-dragon",
    nombre: "Ruta en dragón boat · O Grove",
    segmento: "puntual",
    categoria: "grupo",
    operadorId: "op-club-breogan",
    zona: "Rías Baixas",
    nivel: "iniciacion",
    duracionMin: 90,
    distanciaKm: 5,
    precio: 22,
    unidadPrecio: "persona",
    plazasPorTurno: 20,
    horarios: [soloHora("11:00"), soloHora("18:00")],
    descripcion: {
      gl: "Experiencia en embarcación de 20 prazas con timonel e tambor. Perfecta para grupos, empresas e familias.",
      es: "Experiencia en embarcación de 20 plazas con timonel y tambor. Perfecta para grupos, empresas y familias.",
      en: "20-seat dragon boat experience with steersperson and drummer. Perfect for groups, companies and families.",
    },
    etiquetas: ["grupos", "familias", "material"],
  },
  {
    id: "oft-ortigueira",
    nombre: "Ría de Ortigueira · Día de ría",
    segmento: "puntual",
    categoria: "ruta",
    operadorId: "op-riasaltas",
    zona: "Rías Altas",
    nivel: "iniciacion",
    duracionMin: 120,
    distanciaKm: 7,
    precio: 22,
    unidadPrecio: "persona",
    plazasPorTurno: 10,
    horarios: [soloHora("10:30"), soloHora("16:30")],
    descripcion: {
      gl: "Ruta guiada pola ría de Ortigueira, un dos esteiros máis fermosos do norte galego.",
      es: "Ruta guiada por la ría de Ortigueira, uno de los esteros más bellos del norte gallego.",
      en: "Guided route on the Ortigueira estuary, one of the most beautiful inlets in northern Galicia.",
    },
    etiquetas: ["familias", "principiantes"],
    nueva: true,
  },
  {
    id: "oft-bautismo-mino",
    nombre: "Bautismo de kayak · Miño urbano (Ourense)",
    segmento: "puntual",
    categoria: "ruta",
    operadorId: "op-club-ourense",
    zona: "Miño",
    nivel: "iniciacion",
    duracionMin: 90,
    distanciaKm: 4,
    precio: 18,
    unidadPrecio: "persona",
    plazasPorTurno: 12,
    horarios: [soloHora("10:00"), soloHora("12:00"), soloHora("17:00")],
    descripcion: {
      gl: "Primeiro contacto co kayak no Miño ao seu paso pola cidade de Ourense, con instrutor.",
      es: "Primer contacto con el kayak en el Miño a su paso por la ciudad de Ourense, con instructor.",
      en: "First kayak experience on the Miño as it flows through Ourense, with an instructor.",
    },
    etiquetas: ["principiantes", "familias", "material"],
  },

  // ───────────────────────── RESIDENTES · PRÁCTICA REGULAR (9) ─────────────────────────
  {
    id: "oft-reg-iniciacion-rianxo",
    nombre: "Curso mensual de iniciación al kayak",
    segmento: "regular",
    categoria: "curso",
    operadorId: "op-escola-rianxo",
    zona: "Rías Baixas",
    nivel: "iniciacion",
    duracionMin: 90,
    frecuencia: { gl: "1 día/semana", es: "1 día/semana", en: "1 day/week" },
    precio: 45,
    unidadPrecio: "mes",
    plazasPorTurno: 10,
    horarios: [
      { gl: "Sáb 10:00", es: "Sáb 10:00", en: "Sat 10:00" },
      { gl: "Sáb 12:00", es: "Sáb 12:00", en: "Sat 12:00" },
    ],
    descripcion: {
      gl: "Curso mensual para dar o salto á práctica autónoma: técnica básica, seguridade e navegación.",
      es: "Curso mensual para dar el salto a la práctica autónoma: técnica básica, seguridad y navegación.",
      en: "Monthly course to move into independent paddling: basic technique, safety and navigation.",
    },
    etiquetas: ["mensual", "principiantes", "material"],
    destacada: true,
  },
  {
    id: "oft-reg-k1-verducido",
    nombre: "Grupo de base K1 · Entrenamiento regular",
    segmento: "regular",
    categoria: "entrenamiento",
    operadorId: "op-escola-verducido",
    zona: "Rías Baixas",
    nivel: "intermedio",
    duracionMin: 90,
    frecuencia: { gl: "2 días/semana", es: "2 días/semana", en: "2 days/week" },
    precio: 50,
    unidadPrecio: "mes",
    plazasPorTurno: 12,
    horarios: [
      { gl: "Luns/Mér 18:30", es: "Lun/Mié 18:30", en: "Mon/Wed 18:30" },
      { gl: "Martes/Xoves 18:30", es: "Mar/Jue 18:30", en: "Tue/Thu 18:30" },
    ],
    descripcion: {
      gl: "Adestramento continuado de velocidade en augas tranquilas para palistas que compiten ou queren competir.",
      es: "Entrenamiento continuado de velocidad en aguas tranquilas para palistas que compiten o quieren competir.",
      en: "Ongoing sprint training on calm water for paddlers who compete or want to start competing.",
    },
    etiquetas: ["mensual", "competicion", "jovenes"],
    destacada: true,
  },
  {
    id: "oft-reg-kayakmar-cesantes",
    nombre: "Escuela de kayak de mar · Progresión",
    segmento: "regular",
    categoria: "curso",
    operadorId: "op-escola-cesantes",
    zona: "Rías Baixas",
    nivel: "intermedio",
    duracionMin: 120,
    frecuencia: { gl: "2 días/semana", es: "2 días/semana", en: "2 days/week" },
    precio: 60,
    unidadPrecio: "mes",
    plazasPorTurno: 8,
    horarios: [
      { gl: "Mér/Ven 18:00", es: "Mié/Vie 18:00", en: "Wed/Fri 18:00" },
      { gl: "Sáb 10:00", es: "Sáb 10:00", en: "Sat 10:00" },
    ],
    descripcion: {
      gl: "Programa mensual de progresión en kayak de mar: paleo, rescates, navegación e saídas pola Ría de Vigo.",
      es: "Programa mensual de progresión en kayak de mar: paleo, rescates, navegación y salidas por la Ría de Vigo.",
      en: "Monthly sea-kayak progression programme: strokes, rescues, navigation and outings on the Ría de Vigo.",
    },
    etiquetas: ["mensual", "mar", "progresion"],
  },
  {
    id: "oft-reg-adaptado-aldan",
    nombre: "Piragüismo inclusivo · Sesión semanal adaptada",
    segmento: "regular",
    categoria: "curso",
    operadorId: "op-club-aldan",
    zona: "Rías Baixas",
    nivel: "iniciacion",
    duracionMin: 60,
    frecuencia: { gl: "1 día/semana", es: "1 día/semana", en: "1 day/week" },
    precio: 30,
    unidadPrecio: "mes",
    plazasPorTurno: 6,
    horarios: [{ gl: "Sáb 11:30", es: "Sáb 11:30", en: "Sat 11:30" }],
    descripcion: {
      gl: "Sesión semanal adaptada con material específico e apoio de monitores para persoas con diversidade funcional.",
      es: "Sesión semanal adaptada con material específico y apoyo de monitores para personas con diversidad funcional.",
      en: "Weekly adapted session with specialised equipment and coach support for people with functional diversity.",
    },
    etiquetas: ["mensual", "inclusiva", "familias"],
    nueva: true,
  },
  {
    id: "oft-reg-bono-atlantico",
    nombre: "Bono 8 salidas al mes · Kayak de mar",
    segmento: "regular",
    categoria: "entrenamiento",
    operadorId: "op-atlantico",
    zona: "Rías Baixas",
    nivel: "intermedio",
    duracionMin: 120,
    frecuencia: { gl: "8 saídas/mes", es: "8 salidas/mes", en: "8 outings/month" },
    precio: 55,
    unidadPrecio: "mes",
    plazasPorTurno: 12,
    horarios: [
      { gl: "Luns/Mér/Ven 19:00", es: "Lun/Mié/Vie 19:00", en: "Mon/Wed/Fri 19:00" },
      { gl: "Sáb 09:30", es: "Sáb 09:30", en: "Sat 09:30" },
    ],
    descripcion: {
      gl: "Bono mensual flexible para residentes: elixe entre as saídas programadas pola Ría de Vigo.",
      es: "Bono mensual flexible para residentes: elige entre las salidas programadas por la Ría de Vigo.",
      en: "Flexible monthly pass for residents: choose from the scheduled outings on the Ría de Vigo.",
    },
    etiquetas: ["mensual", "mar", "flexible"],
  },
  {
    id: "oft-reg-mino-tudense",
    nombre: "Escuela de base · Descenso do Miño",
    segmento: "regular",
    categoria: "curso",
    operadorId: "op-escola-tudense",
    zona: "Miño",
    nivel: "iniciacion",
    duracionMin: 75,
    frecuencia: { gl: "2 días/semana", es: "2 días/semana", en: "2 days/week" },
    precio: 35,
    unidadPrecio: "mes",
    plazasPorTurno: 14,
    horarios: [{ gl: "Mar/Xov 18:00", es: "Mar/Jue 18:00", en: "Tue/Thu 18:00" }],
    descripcion: {
      gl: "Escola de base para nenas, nenos e adolescentes: técnica, xogos e descenso do Miño.",
      es: "Escuela de base para niños, niñas y adolescentes: técnica, juegos y descenso del Miño.",
      en: "Youth school for children and teenagers: technique, games and Miño descents.",
    },
    etiquetas: ["mensual", "jovenes", "rio"],
  },
  {
    id: "oft-reg-tecnificacion-ourense",
    nombre: "Grupo de tecnificación · Miño y Ribeira Sacra",
    segmento: "regular",
    categoria: "entrenamiento",
    operadorId: "op-club-ourense",
    zona: "Ribeira Sacra",
    nivel: "avanzado",
    duracionMin: 120,
    frecuencia: { gl: "2 días/semana", es: "2 días/semana", en: "2 days/week" },
    precio: 55,
    unidadPrecio: "mes",
    plazasPorTurno: 10,
    horarios: [
      { gl: "Mér 18:00", es: "Mié 18:00", en: "Wed 18:00" },
      { gl: "Sáb 09:30", es: "Sáb 09:30", en: "Sat 09:30" },
    ],
    descripcion: {
      gl: "Adestramento técnico para palistas con experiencia que queren preparar probas de río, descenso ou maratón.",
      es: "Entrenamiento técnico para palistas con experiencia que quieren preparar pruebas de río, descenso o maratón.",
      en: "Technical training for experienced paddlers preparing river, descent or marathon races.",
    },
    etiquetas: ["mensual", "tecnificacion", "competicion"],
  },
  {
    id: "oft-reg-rio-ribeirasacra",
    nombre: "Club de río · Sesión semanal en la Ribeira Sacra",
    segmento: "regular",
    categoria: "entrenamiento",
    operadorId: "op-ribeirasacra",
    zona: "Ribeira Sacra",
    nivel: "intermedio",
    duracionMin: 150,
    frecuencia: { gl: "1 día/semana", es: "1 día/semana", en: "1 day/week" },
    precio: 38,
    unidadPrecio: "mes",
    plazasPorTurno: 12,
    horarios: [{ gl: "Dom 10:00", es: "Dom 10:00", en: "Sun 10:00" }],
    descripcion: {
      gl: "Saída semanal en grupo polos canóns do Sil e do Miño, con transporte de embarcacións.",
      es: "Salida semanal en grupo por los cañones del Sil y del Miño, con transporte de embarcaciones.",
      en: "Weekly group outing through the Sil and Miño canyons, with boat transport included.",
    },
    etiquetas: ["mensual", "rio", "grupos"],
    nueva: true,
  },
  {
    id: "oft-reg-mar-finisterre",
    nombre: "Sábados de mar · Grupo avanzado",
    segmento: "regular",
    categoria: "entrenamiento",
    operadorId: "op-escola-finisterre",
    zona: "Costa da Morte",
    nivel: "avanzado",
    duracionMin: 180,
    frecuencia: { gl: "1 día/semana", es: "1 día/semana", en: "1 day/week" },
    precio: 45,
    unidadPrecio: "mes",
    plazasPorTurno: 8,
    horarios: [{ gl: "Sáb 09:00", es: "Sáb 09:00", en: "Sat 09:00" }],
    descripcion: {
      gl: "Adestramento semanal en mar aberto para residentes: manexo de mar, navegación e seguridade.",
      es: "Entrenamiento semanal en mar abierto para residentes: manejo de mar, navegación y seguridad.",
      en: "Weekly open-sea training for residents: rough-water handling, navigation and safety.",
    },
    etiquetas: ["mensual", "mar", "seguridad"],
  },
];

export const OPERADORES_BY_ID: Record<string, OperadorTurismo> = Object.fromEntries(
  OPERADORES.map((operador) => [operador.id, operador])
);

export function getOperador(id: string): OperadorTurismo | undefined {
  return OPERADORES_BY_ID[id];
}

export const TURISMO_STATS = {
  ofertas: OFERTA_TURISTICA.length,
  puntuales: OFERTA_TURISTICA.filter((o) => o.segmento === "puntual").length,
  regulares: OFERTA_TURISTICA.filter((o) => o.segmento === "regular").length,
  operadores: OPERADORES.length,
  clubes: OPERADORES.filter((o) => o.tipo === "Club").length,
  escuelas: OPERADORES.filter((o) => o.tipo === "Escuela").length,
  empresas: OPERADORES.filter((o) => o.tipo === "Operador").length,
  zonas: ZONAS_TURISMO.length,
};

export const SEGMENTOS_OFERTA: { id: SegmentoOferta; label: Localizado }[] = [
  { id: "puntual", label: { gl: "Visitantes · actividade puntual", es: "Visitantes · actividad puntual", en: "Visitors · one-off activity" } },
  { id: "regular", label: { gl: "Residentes · práctica regular", es: "Residentes · práctica regular", en: "Residents · regular practice" } },
];

export const CATEGORIAS_OFERTA: { id: CategoriaOferta; label: Localizado }[] = [
  { id: "ruta", label: { gl: "Ruta guiada", es: "Ruta guiada", en: "Guided route" } },
  { id: "travesia", label: { gl: "Travesía", es: "Travesía", en: "Crossing" } },
  { id: "alquiler", label: { gl: "Aluguer", es: "Alquiler", en: "Rental" } },
  { id: "curso", label: { gl: "Curso", es: "Curso", en: "Course" } },
  { id: "entrenamiento", label: { gl: "Adestramento regular", es: "Entrenamiento regular", en: "Regular training" } },
  { id: "grupo", label: { gl: "Grupo", es: "Grupo", en: "Group" } },
];

export const NIVELES_OFERTA: { id: NivelOferta; label: Localizado }[] = [
  { id: "iniciacion", label: { gl: "Iniciación", es: "Iniciación", en: "Beginner" } },
  { id: "intermedio", label: { gl: "Intermedio", es: "Intermedio", en: "Intermediate" } },
  { id: "avanzado", label: { gl: "Avanzado", es: "Avanzado", en: "Advanced" } },
];

export const ETIQUETAS_OFERTA: Record<EtiquetaOferta, Localizado> = {
  familias: { gl: "Familias", es: "Familias", en: "Families" },
  principiantes: { gl: "Principiantes", es: "Principiantes", en: "Beginners" },
  material: { gl: "Material incluído", es: "Material incluido", en: "Equipment included" },
  mar: { gl: "Kayak de mar", es: "Kayak de mar", en: "Sea kayak" },
  rio: { gl: "Río", es: "Río", en: "River" },
  nocturna: { gl: "Solpor", es: "Atardecer", en: "Sunset" },
  grupos: { gl: "Grupos", es: "Grupos", en: "Groups" },
  mensual: { gl: "Mensual", es: "Mensual", en: "Monthly" },
  flexible: { gl: "Flexible", es: "Flexible", en: "Flexible" },
  competicion: { gl: "Competición", es: "Competición", en: "Competition" },
  inclusiva: { gl: "Inclusiva", es: "Inclusiva", en: "Inclusive" },
  progresion: { gl: "Progresión", es: "Progresión", en: "Progression" },
  jovenes: { gl: "Xóvenes", es: "Jóvenes", en: "Youth" },
  parejas: { gl: "Parellas", es: "Parejas", en: "Couples" },
  tecnificacion: { gl: "Tecnificación", es: "Tecnificación", en: "Performance" },
  seguridad: { gl: "Seguridade", es: "Seguridad", en: "Safety" },
};

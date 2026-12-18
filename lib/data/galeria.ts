// Galería de imágenes PIRAGU AI 360 (V2.0)
// Ilustraciones SVG locales (public/galeria) generadas para la demo.

export type GaleriaCategoria = "sprint" | "mar" | "naturaleza" | "slalom" | "clubes" | "eventos";

export type GaleriaItem = {
  id: string;
  src: string;
  categoria: GaleriaCategoria;
  titulo: { gl: string; es: string; en: string };
  descripcion: { gl: string; es: string; en: string };
  alt: { gl: string; es: string; en: string };
  lugar: string;
};

export const GALERIA_CATEGORIAS: GaleriaCategoria[] = [
  "sprint",
  "mar",
  "naturaleza",
  "slalom",
  "clubes",
  "eventos",
];

export const GALERIA: GaleriaItem[] = [
  {
    id: "gal-01",
    src: "/galeria/sprint-amanece.svg",
    categoria: "sprint",
    titulo: { gl: "Sprint ao amencer", es: "Sprint al amanecer", en: "Sprint at dawn" },
    descripcion: {
      gl: "Series de velocidade en augas tranquilas, a base do piragüismo de competición.",
      es: "Series de velocidad en aguas tranquilas, la base del piragüismo de competición.",
      en: "Speed intervals on calm water, the foundation of competitive canoeing.",
    },
    alt: { gl: "K1 de sprint ao amencer", es: "K1 de sprint al amanecer", en: "Sprint K1 at dawn" },
    lugar: "Encoro de Verducido",
  },
  {
    id: "gal-02",
    src: "/galeria/rias-baixas.svg",
    categoria: "naturaleza",
    titulo: { gl: "Rías Baixas en calma", es: "Rías Baixas en calma", en: "Calm Rías Baixas" },
    descripcion: {
      gl: "Augas protexidas entre bateas e illas, perfectas para a iniciación e o turismo.",
      es: "Aguas protegidas entre bateas e islas, perfectas para la iniciación y el turismo.",
      en: "Sheltered waters among mussel rafts and islands, ideal for beginners and tourism.",
    },
    alt: { gl: "Kayak navegando pola ría", es: "Kayak navegando por la ría", en: "Kayak sailing on the estuary" },
    lugar: "Ría de Arousa",
  },
  {
    id: "gal-03",
    src: "/galeria/costa-morte.svg",
    categoria: "mar",
    titulo: { gl: "Costa da Morte", es: "Costa da Morte", en: "Costa da Morte" },
    descripcion: {
      gl: "Mar aberto, faros e travesías expostas para palistas experimentados.",
      es: "Mar abierto, faros y travesías expuestas para palistas experimentados.",
      en: "Open sea, lighthouses and exposed crossings for experienced paddlers.",
    },
    alt: { gl: "Kayak de mar fronte ao faro", es: "Kayak de mar frente al faro", en: "Sea kayak in front of a lighthouse" },
    lugar: "Muxía · Fisterra",
  },
  {
    id: "gal-04",
    src: "/galeria/canones-sil.svg",
    categoria: "naturaleza",
    titulo: { gl: "Cañóns do Sil", es: "Cañones del Sil", en: "Sil Canyons" },
    descripcion: {
      gl: "Paredes de granito e viñedos en terraza sobre augas profundas da Ribeira Sacra.",
      es: "Paredes de granito y viñedos en terraza sobre aguas profundas de la Ribeira Sacra.",
      en: "Granite walls and terraced vineyards above the deep waters of Ribeira Sacra.",
    },
    alt: { gl: "Kayak entre canóns", es: "Kayak entre cañones", en: "Kayak through canyons" },
    lugar: "Ribeira Sacra · Ourense",
  },
  {
    id: "gal-05",
    src: "/galeria/slalom.svg",
    categoria: "slalom",
    titulo: { gl: "Slalom en augas bravas", es: "Slalom en aguas bravas", en: "Whitewater slalom" },
    descripcion: {
      gl: "Portas, corrente e precisión: descenso técnico no río Miño.",
      es: "Puertas, corriente y precisión: descenso técnico en el río Miño.",
      en: "Gates, current and precision: technical descent on the Miño river.",
    },
    alt: { gl: "C1 de slalom pasando unha porta", es: "C1 de slalom pasando una puerta", en: "Slalom C1 passing a gate" },
    lugar: "Río Miño",
  },
  {
    id: "gal-06",
    src: "/galeria/kayak-mar.svg",
    categoria: "mar",
    titulo: { gl: "Travesía ás Cíes", es: "Travesía a las Cíes", en: "Crossing to the Cíes" },
    descripcion: {
      gl: "Periplo entre illas atlánticas con chaleco, pala de reserva e planificación de marea.",
      es: "Periplo entre islas atlánticas con chaleco, pala de reserva y planificación de marea.",
      en: "Island circumnavigation with PFD, spare paddle and tide planning.",
    },
    alt: { gl: "Kayak de mar achegándose ás illas", es: "Kayak de mar acercándose a las islas", en: "Sea kayak approaching the islands" },
    lugar: "Illas Cíes · Vigo",
  },
  {
    id: "gal-07",
    src: "/galeria/entrenamiento.svg",
    categoria: "clubes",
    titulo: { gl: "Entrenamento de base", es: "Entrenamiento de base", en: "Youth training" },
    descripcion: {
      gl: "Escolas de piragüismo e tecnificación xuvenil nos clubs galegos.",
      es: "Escuelas de piragüismo y tecnificación juvenil en los clubes gallegos.",
      en: "Canoeing schools and youth development at Galician clubs.",
    },
    alt: { gl: "Novos palistas adestrando", es: "Jóvenes palistas entrenando", en: "Young paddlers training" },
    lugar: "Club Piragüismo Verducido",
  },
  {
    id: "gal-08",
    src: "/galeria/regata.svg",
    categoria: "eventos",
    titulo: { gl: "Regata de velocidade", es: "Regata de velocidad", en: "Sprint regatta" },
    descripcion: {
      gl: "Saída en calle, K4 sincronizado e banderín de meta.",
      es: "Salida en calle, K4 sincronizado y banderín de meta.",
      en: "Lane start, synchronised K4 and finishing flags.",
    },
    alt: { gl: "K4 nunha regata", es: "K4 en una regata", en: "K4 in a regatta" },
    lugar: "Campionato Galego",
  },
  {
    id: "gal-09",
    src: "/galeria/descenso-mino.svg",
    categoria: "naturaleza",
    titulo: { gl: "Descenso do Miño", es: "Descenso del Miño", en: "Miño descent" },
    descripcion: {
      gl: "Ruta fronteiriza entre Galicia e Portugal con aves e augas mansas.",
      es: "Ruta fronteriza entre Galicia y Portugal con aves y aguas mansas.",
      en: "Border route between Galicia and Portugal with birds and gentle water.",
    },
    alt: { gl: "Kayak no río Miño", es: "Kayak en el río Miño", en: "Kayak on the Miño river" },
    lugar: "Tui · A Guarda",
  },
  {
    id: "gal-10",
    src: "/galeria/dragon-boat.svg",
    categoria: "eventos",
    titulo: { gl: "Dragón boat", es: "Dragón boat", en: "Dragon boat" },
    descripcion: {
      gl: "Equipo, tambor e timonel: o traballo en conxunto levado ao extremo.",
      es: "Equipo, tambor y timonel: el trabajo en conjunto llevado al extremo.",
      en: "Team, drummer and steersman: teamwork pushed to the limit.",
    },
    alt: { gl: "Embarcación dragón boat con equipo", es: "Embarcación dragón boat con equipo", en: "Dragon boat with crew" },
    lugar: "O Grove",
  },
  {
    id: "gal-11",
    src: "/galeria/balizas-gps.svg",
    categoria: "clubes",
    titulo: { gl: "Balizas GPS na auga", es: "Balizas GPS en el agua", en: "GPS beacons on the water" },
    descripcion: {
      gl: "Seguimento en vivo de cada piragua: entrenamento, ocio e zonas de risco.",
      es: "Seguimiento en vivo de cada piragua: entrenamiento, ocio y zonas de riesgo.",
      en: "Live tracking of every boat: training, leisure and hazard zones.",
    },
    alt: { gl: "Mapa con puntos de balizas GPS", es: "Mapa con puntos de balizas GPS", en: "Map with GPS beacon dots" },
    lugar: "Rías de Galicia",
  },
  {
    id: "gal-12",
    src: "/galeria/ribeira-sacra.svg",
    categoria: "naturaleza",
    titulo: { gl: "Ribeira Sacra", es: "Ribeira Sacra", en: "Ribeira Sacra" },
    descripcion: {
      gl: "Turismo náutico sostible entre canóns, mosteiros e viñedos.",
      es: "Turismo náutico sostenible entre cañones, monasterios y viñedos.",
      en: "Sustainable nautical tourism among canyons, monasteries and vineyards.",
    },
    alt: { gl: "Ruta turística pola Ribeira Sacra", es: "Ruta turística por la Ribeira Sacra", en: "Tourist route through Ribeira Sacra" },
    lugar: "Ourense",
  },
];

export const GALERIA_CATEGORIA_LABELS: Record<GaleriaCategoria, { gl: string; es: string; en: string }> = {
  sprint: { gl: "Sprint", es: "Sprint", en: "Sprint" },
  mar: { gl: "Kayak de mar", es: "Kayak de mar", en: "Sea kayaking" },
  naturaleza: { gl: "Naturaleza", es: "Naturaleza", en: "Nature" },
  slalom: { gl: "Slalom", es: "Slalom", en: "Slalom" },
  clubes: { gl: "Clubes e escolas", es: "Clubes y escuelas", en: "Clubs & schools" },
  eventos: { gl: "Eventos", es: "Eventos", en: "Events" },
};

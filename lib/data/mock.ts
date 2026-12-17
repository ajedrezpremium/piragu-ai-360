// Datos mock realistas del piragüismo gallego para la Demo v1.0

export type RioEstado = {
  nombre: string;
  zona: string;
  viento: number; // km/h
  tempAgua: number; // °C
  tempAire: number; // °C
  estado: "óptimo" | "precaución" | "alerta";
  oleaje: string;
};

export const riosEstado: RioEstado[] = [
  { nombre: "Ría de Arousa", zona: "Vilagarcía", viento: 12, tempAgua: 16, tempAire: 19, estado: "óptimo", oleaje: "0.3 m" },
  { nombre: "Ría de Vigo", zona: "Vigo / Cesantes", viento: 18, tempAgua: 15, tempAire: 18, estado: "precaución", oleaje: "0.6 m" },
  { nombre: "Ría de Pontevedra", zona: "Pontevedra", viento: 8, tempAgua: 17, tempAire: 20, estado: "óptimo", oleaje: "0.2 m" },
  { nombre: "Ribeira Sacra", zona: "Ourense / Miño", viento: 5, tempAgua: 14, tempAire: 21, estado: "óptimo", oleaje: "calmo" },
  { nombre: "Embalse de Verducido", zona: "A Lama", viento: 10, tempAgua: 18, tempAire: 22, estado: "óptimo", oleaje: "calmo" },
  { nombre: "Costa da Morte", zona: "Muxía", viento: 28, tempAgua: 14, tempAire: 16, estado: "alerta", oleaje: "1.4 m" },
];

export type EmbarcacionAgua = {
  id: string;
  deportista: string;
  club: string;
  embarcacion: string;
  tipo: "K1" | "K2" | "C1" | "K4" | "Kayak Mar";
  salida: string;
  regresoEstimado: string;
  zona: string;
  estado: "en agua" | "retraso" | "regresado";
};

export const embarcacionesEnAgua: EmbarcacionAgua[] = [
  { id: "SA-001", deportista: "Antía Gómez", club: "Club Kayak Tudense", embarcacion: "K1-Nelo-07", tipo: "K1", salida: "08:30", regresoEstimado: "10:30", zona: "Miño - Tui", estado: "en agua" },
  { id: "SA-002", deportista: "Brais Fernández", club: "CM Rianxo", embarcacion: "K1-Plastex-12", tipo: "K1", salida: "09:00", regresoEstimado: "11:00", zona: "Ría de Arousa", estado: "en agua" },
  { id: "SA-003", deportista: "Lucía Castro / Noa Varela", club: "Club Piragüismo Verducido", embarcacion: "K2-Nelo-03", tipo: "K2", salida: "09:15", regresoEstimado: "10:45", zona: "Embalse Verducido", estado: "retraso" },
  { id: "SA-004", deportista: "Martiño Ríos", club: "Náutico Pontevedra", embarcacion: "C1-01", tipo: "C1", salida: "07:45", regresoEstimado: "09:45", zona: "Ría de Pontevedra", estado: "regresado" },
  { id: "SA-005", deportista: "Sabela Otero", club: "Piragüismo Cesantes", embarcacion: "K1-Nelo-15", tipo: "K1", salida: "09:30", regresoEstimado: "11:30", zona: "Ría de Vigo", estado: "en agua" },
];

export type Material = {
  id: string;
  nombre: string;
  tipo: "K1" | "K2" | "C1" | "C2" | "Kayak Mar" | "Dragón" | "Pala" | "Chaleco";
  club: string;
  estado: "Operativo" | "En uso" | "En revisión" | "En reparación";
  ultimoMantenimiento: string;
  horasUso: number;
  incidencia?: string;
};

export const inventarioMaterial: Material[] = [
  { id: "MAT-001", nombre: "Nelo K1 Vanquish IV", tipo: "K1", club: "Club Kayak Tudense", estado: "Operativo", ultimoMantenimiento: "2026-03-12", horasUso: 124 },
  { id: "MAT-002", nombre: "Plastex K1 Fighter", tipo: "K1", club: "CM Rianxo", estado: "En uso", ultimoMantenimiento: "2026-02-28", horasUso: 340 },
  { id: "MAT-003", nombre: "Nelo K2 Cinco XXL", tipo: "K2", club: "Club Piragüismo Verducido", estado: "En revisión", ultimoMantenimiento: "2026-01-10", horasUso: 560, incidencia: "Fisura en casco - popa" },
  { id: "MAT-004", nombre: "Braca XI Van Dusen 220", tipo: "Pala", club: "Náutico Pontevedra", estado: "Operativo", ultimoMantenimiento: "2026-03-20", horasUso: 88 },
  { id: "MAT-005", nombre: "Kayak de Mar RTM Tempo", tipo: "Kayak Mar", club: "Club Náutico Riveira", estado: "Operativo", ultimoMantenimiento: "2026-04-02", horasUso: 210 },
  { id: "MAT-006", nombre: "C1 Vajda Demon", tipo: "C1", club: "Piragüismo Cesantes", estado: "En reparación", ultimoMantenimiento: "2025-12-05", horasUso: 780, incidencia: "Delaminación lateral estribor" },
  { id: "MAT-007", nombre: "Dragón Boat 20p BuK", tipo: "Dragón", club: "Club Breogán do Grove", estado: "Operativo", ultimoMantenimiento: "2026-03-30", horasUso: 95 },
  { id: "MAT-008", nombre: "Chaleco Hiko Salty Dog", tipo: "Chaleco", club: "CM Rianxo", estado: "En revisión", ultimoMantenimiento: "2025-11-15", horasUso: 430, incidencia: "Hebilla dañada" },
  { id: "MAT-009", nombre: "Nelo K1 Cinco", tipo: "K1", club: "Club Kayak Tudense", estado: "Operativo", ultimoMantenimiento: "2026-04-10", horasUso: 45 },
  { id: "MAT-010", nombre: "Pala Braca IV 60", tipo: "Pala", club: "Piragüismo Cesantes", estado: "En uso", ultimoMantenimiento: "2026-03-05", horasUso: 156 },
];

export type RutaTuristica = {
  id: string;
  nombre: string;
  zona: string;
  dificultad: "Iniciación" | "Intermedio" | "Avanzado";
  duracion: string;
  distanciaKm: number;
  mareaOptima: string;
  precio: number;
  club: string;
  descripcion: string;
  destacada?: boolean;
};

export const rutasTuristicas: RutaTuristica[] = [
  { id: "RT-01", nombre: "Ruta dos Batuxos - Illa de Arousa", zona: "Rías Baixas", dificultad: "Iniciación", duracion: "2h", distanciaKm: 6, mareaOptima: "Marea alta ±1h", precio: 25, club: "CM Rianxo", descripcion: "Recorrido tranquilo por bateas y aguas calmas. Ideal para familias y primer contacto.", destacada: true },
  { id: "RT-02", nombre: "Cañones del Sil", zona: "Ribeira Sacra", dificultad: "Intermedio", duracion: "3h 30m", distanciaKm: 14, mareaOptima: "Sin dependencia de marea", precio: 40, club: "Club Piragüismo Ourense", descripcion: "Espectacular ruta entre viñedos en terraza y paredes de granito de 500m." },
  { id: "RT-03", nombre: "Faro de Fisterra - Costa da Morte", zona: "Costa da Morte", dificultad: "Avanzado", duracion: "4h", distanciaKm: 18, mareaOptima: "Marea bajando, mar < 0.8m", precio: 55, club: "Club Náutico Finisterre", descripcion: "Travesía expuesta de alto valor paisajístico. Requiere experiencia y chaleco obligatorio." },
  { id: "RT-04", nombre: "Descenso do Miño - Tui a Guarda", zona: "Miño", dificultad: "Iniciación", duracion: "2h 30m", distanciaKm: 12, mareaOptima: "Marea vaciante (ayuda la corriente)", precio: 30, club: "Club Kayak Tudense", descripcion: "Descenso suave por frontera natural entre Galicia y Portugal, con avistamiento de aves." },
  { id: "RT-05", nombre: "Illas Cíes - Periplo completo", zona: "Rías Baixas", dificultad: "Avanzado", duracion: "5h", distanciaKm: 20, mareaOptima: "Marea alta, viento < 15 km/h", precio: 65, club: "Piragüismo Cesantes", descripcion: "Circunnavegación del parque nacional marítimo-terrestre. Aguas cristalinas y playas vírgenes.", destacada: true },
  { id: "RT-06", nombre: "Ría de Aldán - Ruta familiar", zona: "Rías Baixas", dificultad: "Iniciación", duracion: "1h 30m", distanciaKm: 5, mareaOptima: "Cualquier marea", precio: 20, club: "Club Náutico Aldán", descripcion: "Paseo seguro por la ría con paradas en playas de arena blanca." },
];

export type MetricaPalada = {
  deportista: string;
  embarcacion: string;
  fecha: string;
  cadenciaSPM: number;
  longitudPaladaM: number;
  simetria: number; // % izq/der balance (100 = perfecto)
  velocidadMedia: number; // km/h
  fcMedia: number;
  fcMax: number;
  distanciaKm: number;
  duracionMin: number;
};

export const sesionesRendimiento: MetricaPalada[] = [
  { deportista: "Antía Gómez", embarcacion: "K1", fecha: "2026-04-20", cadenciaSPM: 78, longitudPaladaM: 2.35, simetria: 96, velocidadMedia: 11.2, fcMedia: 158, fcMax: 182, distanciaKm: 12.4, duracionMin: 66 },
  { deportista: "Brais Fernández", embarcacion: "K1", fecha: "2026-04-20", cadenciaSPM: 84, longitudPaladaM: 2.18, simetria: 89, velocidadMedia: 10.8, fcMedia: 164, fcMax: 188, distanciaKm: 10.0, duracionMin: 56 },
  { deportista: "Sabela Otero", embarcacion: "K1", fecha: "2026-04-19", cadenciaSPM: 72, longitudPaladaM: 2.42, simetria: 98, velocidadMedia: 10.5, fcMedia: 151, fcMax: 175, distanciaKm: 14.0, duracionMin: 80 },
];

export type Licencia = {
  id: string;
  deportista: string;
  club: string;
  tipo: "Absoluta" | "Menor" | "Técnico" | "Turística";
  estado: "Activa" | "Pendiente" | "Caducada";
  caducidad: string;
};

export const licencias: Licencia[] = [
  { id: "LIC-2401", deportista: "Antía Gómez", club: "Club Kayak Tudense", tipo: "Absoluta", estado: "Activa", caducidad: "2026-12-31" },
  { id: "LIC-2402", deportista: "Brais Fernández", club: "CM Rianxo", tipo: "Absoluta", estado: "Activa", caducidad: "2026-12-31" },
  { id: "LIC-2403", deportista: "Lucía Castro", club: "Club Piragüismo Verducido", tipo: "Menor", estado: "Pendiente", caducidad: "2026-06-30" },
  { id: "LIC-2404", deportista: "Martiño Ríos", club: "Náutico Pontevedra", tipo: "Técnico", estado: "Activa", caducidad: "2026-12-31" },
  { id: "LIC-2405", deportista: "Xoán Pardo", club: "Club Breogán do Grove", tipo: "Turística", estado: "Caducada", caducidad: "2025-12-31" },
];

export const kpis = {
  embarcacionesEnAgua: 4,
  alertasMeteorologicas: 2,
  materialOperativo: 7,
  materialTotal: 10,
  reservasHoy: 12,
  licenciasActivas: 248,
  clubesFederados: 52,
};

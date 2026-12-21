import { z } from "zod";

const AGENT_IDS = [
  "orchestrator",
  "biomec_agent",
  "club_ops_agent",
  "safety_guardian_agent",
  "fleet_manager_agent",
  "nautical_tourism_agent",
] as const;

const isIsoDate = (v: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const t = Date.parse(`${v}T00:00:00Z`);
  return Number.isFinite(t);
};

const isFutureIso = (v: string) => {
  const t = Date.parse(v);
  return Number.isFinite(t) && t > Date.now();
};

const trimmed = (min: number, max: number, msg?: string) => z.string().trim().min(min, msg).max(max, msg);

// ---------------------------------------------------------------------------
// Agente
// ---------------------------------------------------------------------------
export const agentRequestSchema = z
  .object({
    message: trimmed(1, 2000, "El mensaje debe tener entre 1 y 2000 caracteres"),
    agentId: z.enum(AGENT_IDS).optional(),
    history: z
      .array(
        z.object({
          role: z.enum(["user", "assistant"]),
          content: trimmed(1, 4000, "Mensaje de historial no válido"),
        })
      )
      .max(10, "El historial admite como máximo 10 mensajes")
      .optional(),
  })
  .strict()
  .refine((v) => (v.history ?? []).reduce((acc, m) => acc + m.content.length, 0) <= 12000, {
    message: "El historial es demasiado largo",
  });

export type AgentRequest = z.infer<typeof agentRequestSchema>;

// ---------------------------------------------------------------------------
// Check-in / check-out
// ---------------------------------------------------------------------------
export const ZONE_NAMES = [
  "Ría de Arousa",
  "Ría de Vigo",
  "Ría de Pontevedra",
  "Ribeira Sacra - Miño",
  "Embalse de Verducido",
  "Costa da Morte",
  "Ría de Aldán",
  "Bocana de Vigo",
  "Miño - Tui",
  "Fisterra",
] as const;

export const BOAT_TYPES = ["K1", "K2", "C1", "K4", "Kayak Mar"] as const;

const checkinBaseSchema = z.object({
  athleteName: trimmed(2, 80, "Indica el nombre del deportista o tripulación"),
  boatName: trimmed(2, 60, "Indica la embarcación"),
  boatType: z.enum(BOAT_TYPES, { message: "Tipo de embarcación no válido" }),
  zone: z.enum(ZONE_NAMES, { message: "Zona no válida" }),
  etaReturnAt: z
    .string()
    .refine(isFutureIso, "La hora de regreso debe ser futura")
    .refine((v) => Date.parse(v) - Date.now() <= 24 * 60 * 60 * 1000, "La hora de regreso no puede superar 24 h"),
  emergencyContact: z
    .union([
      z.literal("").transform(() => undefined),
      trimmed(6, 25, "Teléfono de contacto no válido").regex(/^[+0-9().\-\s]+$/, "Teléfono de contacto no válido"),
    ])
    .optional(),
});

export const checkinCreateSchema = checkinBaseSchema.strict();
export const checkinCreateSchemaClient = checkinBaseSchema;

export const checkinCheckoutSchema = z
  .object({
    id: z.string().uuid("Identificador de salida no válido"),
    closeToken: z.string().min(16).max(128),
  })
  .strict();

// ---------------------------------------------------------------------------
// SOS
// ---------------------------------------------------------------------------
export const sosCreateSchema = z
  .object({
    athleteName: trimmed(0, 80).optional(),
    boatName: trimmed(0, 60).optional(),
    zone: trimmed(0, 80).optional(),
    lat: z.number().min(-90).max(90).optional(),
    lon: z.number().min(-180).max(180).optional(),
    accuracyM: z.number().min(0).max(100000).optional(),
    contactPhone: z
      .union([
        z.literal("").transform(() => undefined),
        trimmed(6, 25).regex(/^[+0-9().\-\s]+$/, "Teléfono no válido"),
      ])
      .optional(),
    message: trimmed(0, 500).optional(),
  })
  .strict()
  .refine((v) => (v.lat == null) === (v.lon == null), { message: "Latitud y longitud deben ir juntas" });

export const sosCancelSchema = z
  .object({
    id: z.string().uuid("Evento SOS no válido"),
    cancelToken: z.string().min(16).max(128),
  })
  .strict();

// ---------------------------------------------------------------------------
// Anulaciones IPS (override del guardián de seguridad)
// ---------------------------------------------------------------------------
export const overrideCreateSchema = z
  .object({
    zoneId: trimmed(2, 60),
    level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    reason: trimmed(5, 500, "El motivo debe tener entre 5 y 500 caracteres"),
    expiresAt: z.string().refine((v) => Number.isFinite(Date.parse(v)), "Fecha de caducidad no válida"),
    createdBy: trimmed(2, 60).optional(),
  })
  .strict();

// ---------------------------------------------------------------------------
// Reservas de turismo
// ---------------------------------------------------------------------------
export const bookingCreateSchema = z
  .object({
    offerId: trimmed(2, 80),
    segment: z.enum(["puntual", "regular"]),
    date: z.string().refine(isIsoDate, "Fecha no válida"),
    slot: trimmed(1, 60),
    people: z.number().int().min(1).max(40),
    name: trimmed(2, 80, "Indica tu nombre completo"),
    phone: trimmed(6, 25, "Indica un teléfono de contacto válido").regex(/^[+0-9().\-\s]+$/, "Teléfono no válido"),
    locale: z.enum(["gl", "es", "en"]).default("gl"),
    // campos de catálogo que el cliente conoce y el servidor revalida
    operatorName: trimmed(1, 120).optional(),
  })
  .strict();

export const bookingCancelSchema = z
  .object({
    reference: trimmed(6, 40),
    cancelToken: z.string().min(16).max(128),
  })
  .strict();

// ---------------------------------------------------------------------------
// Analítica agregada
// ---------------------------------------------------------------------------
export const analyticsSchema = z
  .object({
    path: z
      .string()
      .min(1)
      .max(160)
      .regex(/^\/[A-Za-z0-9\-_/]*$/, "Ruta no válida"),
  })
  .strict();

// ---------------------------------------------------------------------------
// Utilidad: primer error legible de Zod
// ---------------------------------------------------------------------------
export function firstIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  return issue?.message || "Datos no válidos";
}

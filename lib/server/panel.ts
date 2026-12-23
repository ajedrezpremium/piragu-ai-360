// KPIs agregados del panel de club/operador (sin PII: solo recuentos y totales).
// Supabase es la fuente de verdad en producción; en dev/CI se agrega el almacén en memoria.

import { createServerClient } from "@/lib/supabase/server";
import { fallbackStore } from "./fallback-store";
import { resolveCheckinStatus } from "./checkins";

export type PanelKpis = {
  generatedAt: string;
  persistence: "supabase" | "memory";
  checkins: { active: number; delayed: number; returned24h: number; total24h: number };
  bookings: { requested: number; confirmed: number; cancelled: number; estimatedRevenue: number; upcoming7d: number };
  sos: { active: number; last24h: number };
  beacons: { total: number; byStatus: Record<string, number> };
};

type CheckinAggRow = { status: string; checkout_at: string | null; eta_return_at: string | null; departure_at: string | null };
type BookingAggRow = { status: string; estimated_total: number | null; booking_date: string | null };
type SosAggRow = { status: string; created_at: string | null };
type BeaconAggRow = { status: string | null };

const DAY_MS = 24 * 60 * 60 * 1000;

function dateOnly(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function aggregate(
  checkins: CheckinAggRow[],
  bookings: BookingAggRow[],
  sos: SosAggRow[],
  beacons: BeaconAggRow[],
  persistence: "supabase" | "memory",
  now: Date
): PanelKpis {
  const since = now.getTime() - DAY_MS;
  const today = dateOnly(now);
  const in7d = dateOnly(new Date(now.getTime() + 7 * DAY_MS));

  const checkins24h = checkins.filter((c) => c.departure_at && Date.parse(c.departure_at) >= since);
  let active = 0;
  let delayed = 0;
  let returned24h = 0;
  for (const c of checkins24h) {
    const status = resolveCheckinStatus(
      { status: c.status as "en_agua" | "retraso" | "regresado" | "sos", checkout_at: c.checkout_at, eta_return_at: c.eta_return_at },
      now
    );
    if (status === "regresado") returned24h++;
    else {
      active++;
      if (status === "retraso") delayed++;
    }
  }

  let requested = 0;
  let confirmed = 0;
  let cancelled = 0;
  let estimatedRevenue = 0;
  let upcoming7d = 0;
  for (const b of bookings) {
    if (b.status === "cancelada") cancelled++;
    else if (b.status === "confirmada") {
      confirmed++;
      estimatedRevenue += Number(b.estimated_total ?? 0);
    } else requested++;
    if (b.status !== "cancelada" && b.booking_date && b.booking_date >= today && b.booking_date <= in7d) upcoming7d++;
  }

  const sosRows = sos.filter((s) => s.created_at && Date.parse(s.created_at) >= since);
  const byStatus: Record<string, number> = {};
  for (const b of beacons) {
    const key = b.status || "sin_dato";
    byStatus[key] = (byStatus[key] || 0) + 1;
  }

  return {
    generatedAt: now.toISOString(),
    persistence,
    checkins: { active, delayed, returned24h, total24h: checkins24h.length },
    bookings: {
      requested,
      confirmed,
      cancelled,
      estimatedRevenue: Number(estimatedRevenue.toFixed(2)),
      upcoming7d,
    },
    sos: { active: sos.filter((s) => s.status === "activo").length, last24h: sosRows.length },
    beacons: { total: beacons.length, byStatus },
  };
}

/** Agrega los KPIs del panel. Lanza si Supabase está configurado pero falla una consulta. */
export async function getPanelKpis(now: Date = new Date()): Promise<PanelKpis> {
  const since24h = new Date(now.getTime() - DAY_MS).toISOString();
  const supabase = createServerClient();
  if (supabase) {
    const [checkins, bookings, sos, beacons] = await Promise.all([
      supabase
        .from("water_checkins")
        .select("status, checkout_at, eta_return_at, departure_at")
        .gte("departure_at", since24h)
        .limit(2000),
      supabase.from("tourism_bookings").select("status, estimated_total, booking_date").limit(5000),
      supabase.from("safety_sos_events").select("status, created_at").limit(2000),
      supabase.from("gps_beacons").select("status").limit(2000),
    ]);
    const failed = [
      ["salidas", checkins.error],
      ["reservas", bookings.error],
      ["SOS", sos.error],
      ["balizas", beacons.error],
    ].find(([, error]) => error);
    if (failed) throw new Error(`No se pudieron cargar ${failed[0]}: ${(failed[1] as Error).message}`);
    return aggregate(
      (checkins.data ?? []) as CheckinAggRow[],
      (bookings.data ?? []) as BookingAggRow[],
      (sos.data ?? []) as SosAggRow[],
      (beacons.data ?? []) as BeaconAggRow[],
      "supabase",
      now
    );
  }

  const store = fallbackStore();
  return aggregate(
    store.checkins.map((c) => ({
      status: c.status,
      checkout_at: c.checkout_at,
      eta_return_at: c.eta_return_at,
      departure_at: c.departure_at,
    })),
    store.bookings.map((b) => ({ status: b.status, estimated_total: b.estimated_total, booking_date: b.booking_date })),
    store.sos.map((s) => ({ status: s.status, created_at: s.created_at })),
    [],
    "memory",
    now
  );
}

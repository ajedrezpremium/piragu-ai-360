import { randomBytes, randomUUID, timingSafeEqual } from "crypto";
import { createServerClient } from "@/lib/supabase/server";
import { fallbackStore, type CheckinRow } from "./fallback-store";
import type { CheckinDto, CreateCheckinInput, CreateCheckinResult, CheckinStatus } from "@/lib/types/domain";

const SAFE_COLUMNS =
  "id, athlete_name, boat_name, boat_type, zone, departure_at, eta_return_at, checkin_at, checkout_at, status, source";

export function resolveCheckinStatus(row: Pick<CheckinRow, "status" | "checkout_at" | "eta_return_at">, now = new Date()): CheckinStatus {
  if (row.checkout_at || row.status === "regresado") return "regresado";
  if (row.eta_return_at && new Date(row.eta_return_at).getTime() < now.getTime()) return "retraso";
  return "en_agua";
}

export function toCheckinDto(row: CheckinRow, now = new Date()): CheckinDto {
  return {
    id: row.id,
    athleteName: row.athlete_name,
    boatName: row.boat_name || "—",
    boatType: row.boat_type,
    zone: row.zone,
    departureAt: row.departure_at,
    etaReturnAt: row.eta_return_at,
    checkoutAt: row.checkout_at,
    status: resolveCheckinStatus(row, now),
    source: row.source ?? null,
  };
}

function tokensMatch(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

/** Últimas 24 h de salidas (sin tokens ni contactos). */
export async function listCheckins(hours = 24, limit = 60): Promise<CheckinDto[]> {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
  const now = new Date();
  const supabase = createServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("water_checkins")
      .select(SAFE_COLUMNS)
      .gte("departure_at", since)
      .order("departure_at", { ascending: false })
      .limit(limit);
    if (error) throw new Error(`No se pudieron cargar las salidas: ${error.message}`);
    return ((data ?? []) as CheckinRow[]).map((r) => toCheckinDto(r, now));
  }
  return fallbackStore()
    .checkins.filter((r) => r.departure_at >= since)
    .sort((a, b) => (a.departure_at < b.departure_at ? 1 : -1))
    .slice(0, limit)
    .map((r) => toCheckinDto(r, now));
}

export async function createCheckin(input: CreateCheckinInput): Promise<CreateCheckinResult> {
  const now = new Date();
  const closeToken = randomBytes(16).toString("hex");
  const row: CheckinRow = {
    id: randomUUID(),
    athlete_name: input.athleteName,
    boat_name: input.boatName,
    boat_type: input.boatType,
    zone: input.zone,
    departure_at: now.toISOString(),
    eta_return_at: input.etaReturnAt,
    checkin_at: now.toISOString(),
    checkout_at: null,
    status: "en_agua",
    close_token: closeToken,
    emergency_contact: input.emergencyContact ?? null,
    source: "web",
  };
  const supabase = createServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("water_checkins")
      .insert({
        id: row.id,
        athlete_name: row.athlete_name,
        boat_name: row.boat_name,
        boat_type: row.boat_type,
        zone: row.zone,
        departure_at: row.departure_at,
        eta_return_at: row.eta_return_at,
        checkin_at: row.checkin_at,
        checkout_at: null,
        status: row.status,
        close_token: closeToken,
        emergency_contact: row.emergency_contact,
        source: "web",
      })
      .select(SAFE_COLUMNS)
      .single();
    if (error) throw new Error(`No se pudo registrar la salida: ${error.message}`);
    return { checkin: toCheckinDto(data as CheckinRow, now), closeToken, persisted: "supabase" };
  }
  fallbackStore().checkins.push(row);
  return { checkin: toCheckinDto(row, now), closeToken, persisted: "memory" };
}

export type CheckoutResult =
  | { ok: true; checkin: CheckinDto }
  | { ok: false; code: "not_found" | "forbidden"; error: string };

export async function checkoutCheckin(id: string, closeToken: string): Promise<CheckoutResult> {
  const now = new Date();
  const supabase = createServerClient();
  if (supabase) {
    const { data: rowData, error } = await supabase
      .from("water_checkins")
      .select(`${SAFE_COLUMNS}, close_token`)
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(`No se pudo consultar la salida: ${error.message}`);
    if (!rowData) return { ok: false, code: "not_found", error: "Salida no encontrada" };
    const row = rowData as CheckinRow;
    if (row.checkout_at) return { ok: true, checkin: toCheckinDto(row, now) };
    if (!tokensMatch(row.close_token, closeToken)) {
      return { ok: false, code: "forbidden", error: "Solo quien registró la salida puede cerrarla" };
    }
    const { data, error: updErr } = await supabase
      .from("water_checkins")
      .update({ checkout_at: now.toISOString(), status: "regresado" })
      .eq("id", id)
      .select(SAFE_COLUMNS)
      .single();
    if (updErr) throw new Error(`No se pudo cerrar la salida: ${updErr.message}`);
    return { ok: true, checkin: toCheckinDto(data as CheckinRow, now) };
  }
  const store = fallbackStore();
  const row = store.checkins.find((r) => r.id === id);
  if (!row) return { ok: false, code: "not_found", error: "Salida no encontrada" };
  if (row.checkout_at) return { ok: true, checkin: toCheckinDto(row, now) };
  if (!tokensMatch(row.close_token, closeToken)) {
    return { ok: false, code: "forbidden", error: "Solo quien registró la salida puede cerrarla" };
  }
  row.checkout_at = now.toISOString();
  row.status = "regresado";
  return { ok: true, checkin: toCheckinDto(row, now) };
}

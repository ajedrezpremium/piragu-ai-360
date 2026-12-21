import { randomBytes, randomUUID, timingSafeEqual } from "crypto";
import { createServerClient } from "@/lib/supabase/server";
import { fallbackStore, type SosRow } from "./fallback-store";
import type { SosEventInput } from "@/lib/types/domain";

export type SosCreated = {
  id: string;
  cancelToken: string;
  status: "activo";
  createdAt: string;
  persisted: "supabase" | "memory";
};

export async function createSosEvent(input: SosEventInput): Promise<SosCreated> {
  const now = new Date().toISOString();
  const row: SosRow = {
    id: randomUUID(),
    athlete_name: input.athleteName?.trim() || null,
    boat_name: input.boatName?.trim() || null,
    zone: input.zone?.trim() || null,
    lat: input.lat ?? null,
    lon: input.lon ?? null,
    accuracy_m: input.accuracyM ?? null,
    contact_phone: input.contactPhone?.trim() || null,
    message: input.message?.trim() || null,
    status: "activo",
    cancel_token: randomBytes(16).toString("hex"),
    created_at: now,
    updated_at: now,
  };
  const supabase = createServerClient();
  if (supabase) {
    const { error } = await supabase.from("safety_sos_events").insert({
      id: row.id,
      athlete_name: row.athlete_name,
      boat_name: row.boat_name,
      zone: row.zone,
      lat: row.lat,
      lon: row.lon,
      accuracy_m: row.accuracy_m,
      contact_phone: row.contact_phone,
      message: row.message,
      status: row.status,
      cancel_token: row.cancel_token,
      created_at: row.created_at,
      updated_at: row.updated_at,
    });
    if (error) throw new Error(`No se pudo registrar el SOS: ${error.message}`);
    return { id: row.id, cancelToken: row.cancel_token as string, status: "activo", createdAt: now, persisted: "supabase" };
  }
  fallbackStore().sos.push(row);
  return { id: row.id, cancelToken: row.cancel_token as string, status: "activo", createdAt: now, persisted: "memory" };
}

function tokensMatch(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export async function cancelSosEvent(
  id: string,
  cancelToken: string
): Promise<{ ok: true } | { ok: false; code: "not_found" | "forbidden"; error: string }> {
  const now = new Date().toISOString();
  const supabase = createServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("safety_sos_events")
      .select("id, cancel_token, status")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(`No se pudo consultar el SOS: ${error.message}`);
    if (!data) return { ok: false, code: "not_found", error: "Evento SOS no encontrado" };
    const row = data as { id: string; cancel_token: string | null; status: string };
    if (row.status === "cancelado") return { ok: true };
    if (!tokensMatch(row.cancel_token, cancelToken)) {
      return { ok: false, code: "forbidden", error: "Token de cancelación no válido" };
    }
    const { error: updErr } = await supabase
      .from("safety_sos_events")
      .update({ status: "cancelado", updated_at: now })
      .eq("id", id);
    if (updErr) throw new Error(`No se pudo cancelar el SOS: ${updErr.message}`);
    return { ok: true };
  }
  const row = fallbackStore().sos.find((r) => r.id === id);
  if (!row) return { ok: false, code: "not_found", error: "Evento SOS no encontrado" };
  if (row.status === "cancelado") return { ok: true };
  if (!tokensMatch(row.cancel_token, cancelToken)) {
    return { ok: false, code: "forbidden", error: "Token de cancelación no válido" };
  }
  row.status = "cancelado";
  row.updated_at = now;
  return { ok: true };
}

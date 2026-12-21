import { randomBytes, randomInt, randomUUID, timingSafeEqual } from "crypto";
import { createServerClient } from "@/lib/supabase/server";
import { fallbackStore, type BookingRow } from "./fallback-store";
import { createStripeCheckoutSession } from "./payments";
import { OFERTA_TURISTICA, getOperador } from "@/lib/data/turismo";
import type { CreateBookingInput, CreateBookingResult, BookingLocale } from "@/lib/types/domain";

export class BookingError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

function madridToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
}

function newReference(segment: CreateBookingInput["segment"]): string {
  const prefix = segment === "regular" ? "TUR-R" : "TUR-V";
  const stamp = Date.now().toString(36).toUpperCase().slice(-5).padStart(5, "0");
  const rand = randomInt(0, 36 ** 3).toString(36).toUpperCase().padStart(3, "0");
  return `${prefix}-${stamp}${rand}`;
}

function tokensMatch(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export async function createBooking(input: CreateBookingInput, origin: string): Promise<CreateBookingResult> {
  const offer = OFERTA_TURISTICA.find((o) => o.id === input.offerId);
  if (!offer) throw new BookingError("offer_not_found", "La oferta seleccionada no existe");
  if (offer.segmento !== input.segment) throw new BookingError("segment_mismatch", "El segmento no coincide con la oferta");

  const operator = getOperador(offer.operadorId);
  const maxPeople = Math.min(offer.plazasPorTurno, 40);
  if (!Number.isInteger(input.people) || input.people < 1 || input.people > maxPeople) {
    throw new BookingError("invalid_people", `Número de plazas no válido (1-${maxPeople})`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || input.date < madridToday()) {
    throw new BookingError("invalid_date", "La fecha debe ser hoy o posterior (AAAA-MM-DD)");
  }
  const validSlots = offer.horarios.flatMap((h) => [h.gl, h.es, h.en]);
  if (!validSlots.includes(input.slot)) throw new BookingError("invalid_slot", "Horario no válido para esta oferta");

  const estimatedTotal = Math.round(offer.precio * input.people * 100) / 100;
  const cancelToken = randomBytes(16).toString("hex");
  const reference = newReference(input.segment);
  const now = new Date().toISOString();

  const checkout = await createStripeCheckoutSession({
    reference,
    offerName: offer.nombre,
    operatorName: operator?.nombre ?? offer.operadorId,
    amountEur: estimatedTotal,
    origin,
  });

  const row: BookingRow = {
    id: randomUUID(),
    reference,
    offer_id: offer.id,
    offer_name: offer.nombre,
    operator_id: offer.operadorId,
    operator_name: operator?.nombre ?? offer.operadorId,
    segment: offer.segmento,
    booking_date: input.date,
    slot: input.slot,
    people: input.people,
    estimated_total: estimatedTotal,
    price_unit: offer.unidadPrecio,
    customer_name: input.name,
    customer_phone: input.phone,
    locale: input.locale,
    status: "solicitada",
    payment_status: checkout ? "pendiente" : "no_requerido",
    payment_provider: checkout ? "stripe" : null,
    payment_session_id: checkout?.sessionId ?? null,
    cancel_token: cancelToken,
    created_at: now,
    updated_at: now,
  };

  const supabase = createServerClient();
  if (supabase) {
    const { error } = await supabase.from("tourism_bookings").insert({
      id: row.id,
      reference: row.reference,
      offer_id: row.offer_id,
      offer_name: row.offer_name,
      operator_id: row.operator_id,
      operator_name: row.operator_name,
      segment: row.segment,
      booking_date: row.booking_date,
      slot: row.slot,
      people: row.people,
      estimated_total: row.estimated_total,
      price_unit: row.price_unit,
      customer_name: row.customer_name,
      customer_phone: row.customer_phone,
      locale: row.locale,
      status: row.status,
      payment_status: row.payment_status,
      payment_provider: row.payment_provider,
      payment_session_id: row.payment_session_id,
      cancel_token: row.cancel_token,
      created_at: row.created_at,
      updated_at: row.updated_at,
    });
    if (error) throw new Error(`No se pudo guardar la reserva: ${error.message}`);
  } else {
    fallbackStore().bookings.push(row);
  }

  return {
    id: row.id,
    reference: row.reference,
    status: row.status === "cancelada" ? "solicitada" : row.status,
    paymentStatus: row.payment_status,
    checkoutUrl: checkout?.url ?? null,
    cancelToken,
    persisted: supabase ? "supabase" : "memory",
    estimatedTotal,
  };
}

export type CancelBookingResult =
  | { ok: true; status: "cancelada" | "confirmada" }
  | { ok: false; code: "not_found" | "forbidden"; error: string };

export async function cancelBooking(reference: string, cancelToken: string): Promise<CancelBookingResult> {
  const now = new Date().toISOString();
  const supabase = createServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("tourism_bookings")
      .select("reference, cancel_token, status")
      .eq("reference", reference)
      .maybeSingle();
    if (error) throw new Error(`No se pudo consultar la reserva: ${error.message}`);
    if (!data) return { ok: false, code: "not_found", error: "Reserva no encontrada" };
    const row = data as { reference: string; cancel_token: string | null; status: string };
    if (!tokensMatch(row.cancel_token, cancelToken)) {
      return { ok: false, code: "forbidden", error: "No puedes cancelar esta reserva" };
    }
    if (row.status === "cancelada") return { ok: true, status: "cancelada" };
    if (row.status === "confirmada") {
      return { ok: false, code: "forbidden", error: "La reserva ya está confirmada: contacta con el operador para cancelar" };
    }
    const { error: updErr } = await supabase
      .from("tourism_bookings")
      .update({ status: "cancelada", updated_at: now })
      .eq("reference", reference);
    if (updErr) throw new Error(`No se pudo cancelar la reserva: ${updErr.message}`);
    return { ok: true, status: "cancelada" };
  }
  const row = fallbackStore().bookings.find((b) => b.reference === reference);
  if (!row) return { ok: false, code: "not_found", error: "Reserva no encontrada" };
  if (!tokensMatch(row.cancel_token, cancelToken)) {
    return { ok: false, code: "forbidden", error: "No puedes cancelar esta reserva" };
  }
  if (row.status === "cancelada") return { ok: true, status: "cancelada" };
  if (row.status === "confirmada") {
    return { ok: false, code: "forbidden", error: "La reserva ya está confirmada: contacta con el operador para cancelar" };
  }
  row.status = "cancelada";
  row.updated_at = now;
  return { ok: true, status: "cancelada" };
}

export type Locale = BookingLocale;

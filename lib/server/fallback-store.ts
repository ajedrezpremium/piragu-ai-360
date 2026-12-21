// Almacén en memoria de respaldo cuando Supabase no está configurado (dev/CI).
// No es durable: en producción Supabase es la fuente de verdad. Se guarda en
// globalThis para sobrevivir a recargas en caliente de Next en desarrollo.

import type { IpsOverrideDto } from "@/lib/types/domain";

export type CheckinRow = {
  id: string;
  athlete_name: string;
  boat_name: string | null;
  boat_type: string | null;
  zone: string;
  departure_at: string;
  eta_return_at: string | null;
  checkin_at: string | null;
  checkout_at: string | null;
  status: "en_agua" | "retraso" | "regresado" | "sos";
  close_token: string | null;
  emergency_contact?: string | null;
  source?: string | null;
};

export type SosRow = {
  id: string;
  athlete_name: string | null;
  boat_name: string | null;
  zone: string | null;
  lat: number | null;
  lon: number | null;
  accuracy_m: number | null;
  contact_phone: string | null;
  message: string | null;
  status: "activo" | "cancelado" | "resuelto";
  cancel_token: string | null;
  created_at: string;
  updated_at: string;
};

export type BookingRow = {
  id: string;
  reference: string;
  offer_id: string;
  offer_name: string;
  operator_id: string;
  operator_name: string;
  segment: "puntual" | "regular";
  booking_date: string;
  slot: string;
  people: number;
  estimated_total: number;
  price_unit: string;
  customer_name: string;
  customer_phone: string;
  locale: string;
  status: "solicitada" | "confirmada" | "cancelada";
  payment_status: "no_requerido" | "pendiente" | "pagado" | "reembolsado";
  payment_provider: string | null;
  payment_session_id: string | null;
  cancel_token: string;
  created_at: string;
  updated_at: string;
};

export type FallbackStore = {
  checkins: CheckinRow[];
  sos: SosRow[];
  bookings: BookingRow[];
  overrides: IpsOverrideDto[];
  pageViews: Array<{ path: string; created_at: string }>;
};

const g = globalThis as unknown as { __piraguFallbackStore?: FallbackStore };

export function fallbackStore(): FallbackStore {
  if (!g.__piraguFallbackStore) {
    g.__piraguFallbackStore = { checkins: [], sos: [], bookings: [], overrides: [], pageViews: [] };
  }
  return g.__piraguFallbackStore;
}

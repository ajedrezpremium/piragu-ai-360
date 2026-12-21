// Tipos compartidos cliente/servidor (sin dependencias de Node ni de Supabase).

export type CheckinStatus = "en_agua" | "retraso" | "regresado";

export type CheckinDto = {
  id: string;
  athleteName: string;
  boatName: string;
  boatType: string | null;
  zone: string;
  departureAt: string;
  etaReturnAt: string | null;
  checkoutAt: string | null;
  status: CheckinStatus;
  source?: string | null;
};

export type CreateCheckinInput = {
  athleteName: string;
  boatName: string;
  boatType: "K1" | "K2" | "C1" | "K4" | "Kayak Mar";
  zone: string;
  etaReturnAt: string;
  emergencyContact?: string;
};

export type CreateCheckinResult = {
  checkin: CheckinDto;
  closeToken: string;
  persisted: "supabase" | "memory";
};

export type BookingSegment = "puntual" | "regular";
export type BookingLocale = "gl" | "es" | "en";
export type PaymentStatus = "no_requerido" | "pendiente" | "pagado" | "reembolsado";

export type CreateBookingInput = {
  offerId: string;
  segment: BookingSegment;
  date: string; // YYYY-MM-DD
  slot: string;
  people: number;
  name: string;
  phone: string;
  locale: BookingLocale;
};

export type CreateBookingResult = {
  id: string;
  reference: string;
  status: "solicitada" | "confirmada";
  paymentStatus: PaymentStatus;
  checkoutUrl: string | null;
  cancelToken: string;
  persisted: "supabase" | "memory";
  estimatedTotal: number;
};

export type SosEventInput = {
  athleteName?: string;
  boatName?: string;
  zone?: string;
  lat?: number;
  lon?: number;
  accuracyM?: number;
  contactPhone?: string;
  message?: string;
};

export type IpsOverrideDto = {
  id: string;
  zoneId: string;
  level: 1 | 2 | 3;
  reason: string;
  createdBy: string;
  active: boolean;
  createdAt: string;
  expiresAt: string;
};

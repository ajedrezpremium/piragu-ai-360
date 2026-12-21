// Pasarela de pago opcional (Stripe Checkout) sin SDK: API REST con fetch.
// Si no hay una clave válida (sk_test_/sk_live_/rk_...) el sistema funciona en
// modo "solicitud de reserva" y paymentStatus = "no_requerido".
// El webhook que confirma el pago está en app/api/payments/webhook/route.ts.

import { createHmac, timingSafeEqual } from "crypto";

export type CheckoutSessionInput = {
  reference: string;
  offerName: string;
  operatorName: string;
  amountEur: number;
  origin: string;
};

export type CheckoutSessionResult = { url: string; sessionId: string };

export function isStripeConfigured(): boolean {
  const key = process.env.STRIPE_SECRET_KEY || "";
  return /^(sk|rk)_(test|live)_/.test(key) && key.length >= 24;
}

export async function createStripeCheckoutSession(input: CheckoutSessionInput): Promise<CheckoutSessionResult | null> {
  if (!isStripeConfigured()) return null;
  const key = process.env.STRIPE_SECRET_KEY as string;
  const amount = Math.round(input.amountEur * 100);
  if (!Number.isFinite(amount) || amount < 50) return null;
  const params = new URLSearchParams();
  params.set("mode", "payment");
  params.set("success_url", `${input.origin}/turismo?booking=${encodeURIComponent(input.reference)}&paid=1`);
  params.set("cancel_url", `${input.origin}/turismo?booking=${encodeURIComponent(input.reference)}&cancelled=1`);
  params.set("line_items[0][quantity]", "1");
  params.set("line_items[0][price_data][currency]", "eur");
  params.set("line_items[0][price_data][unit_amount]", String(amount));
  params.set("line_items[0][price_data][product_data][name]", `${input.offerName} · ${input.operatorName}`);
  params.set("metadata[reference]", input.reference);
  params.set("payment_intent_data[metadata][reference]", input.reference);

  try {
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("[payments] Stripe checkout error", res.status);
      return null;
    }
    const data = (await res.json()) as { id?: string; url?: string };
    if (!data.id || !data.url) return null;
    return { url: data.url, sessionId: data.id };
  } catch (err) {
    console.error("[payments] Stripe checkout unavailable", err instanceof Error ? err.message : "error");
    return null;
  }
}

/** Verifica la firma Stripe (`t=...,v1=...`) con HMAC-SHA256 y tolerancia de 5 min. */
export function verifyStripeSignature(payload: string, signatureHeader: string | null, secret: string, nowSec = Math.floor(Date.now() / 1000)): boolean {
  if (!signatureHeader || !secret) return false;
  const parts = signatureHeader.split(",").reduce<Record<string, string>>((acc, part) => {
    const [k, v] = part.split("=");
    if (k && v) acc[k.trim()] = v.trim();
    return acc;
  }, {});
  const timestamp = Number(parts.t);
  if (!Number.isFinite(timestamp) || Math.abs(nowSec - timestamp) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${parts.t}.${payload}`).digest("hex");
  const received = parts.v1 || "";
  if (expected.length !== received.length) return false;
  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(received));
  } catch {
    return false;
  }
}

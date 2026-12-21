import { NextResponse } from "next/server";
import { verifyStripeSignature, isStripeConfigured } from "@/lib/server/payments";
import { createServerClient } from "@/lib/supabase/server";
import { fallbackStore } from "@/lib/server/fallback-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/payments/webhook · confirma el pago de una reserva (Stripe Checkout).
 * Requiere STRIPE_WEBHOOK_SECRET. Sin secreto o sin firma válida no hace nada.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET || "";
  if (!isStripeConfigured() || secret.length < 16) {
    return NextResponse.json({ ok: false, error: "Webhook de pagos no configurado" }, { status: 503 });
  }
  const payload = await req.text();
  const signature = req.headers.get("stripe-signature");
  if (!verifyStripeSignature(payload, signature, secret)) {
    return NextResponse.json({ ok: false, error: "Firma no válida" }, { status: 400 });
  }

  let event: { type?: string; data?: { object?: { id?: string; metadata?: { reference?: string }; payment_status?: string } } };
  try {
    event = JSON.parse(payload);
  } catch {
    return NextResponse.json({ ok: false, error: "Payload no válido" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data?.object;
    const reference = session?.metadata?.reference;
    if (reference && session?.payment_status === "paid") {
      const now = new Date().toISOString();
      const supabase = createServerClient();
      if (supabase) {
        const { error } = await supabase
          .from("tourism_bookings")
          .update({
            payment_status: "pagado",
            status: "confirmada",
            payment_session_id: session.id,
            updated_at: now,
          })
          .eq("reference", reference);
        if (error) console.error("[payments] webhook update failed", error.message);
      } else {
        const row = fallbackStore().bookings.find((b) => b.reference === reference);
        if (row) {
          row.payment_status = "pagado";
          row.status = "confirmada";
          row.payment_session_id = session.id ?? null;
          row.updated_at = now;
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}

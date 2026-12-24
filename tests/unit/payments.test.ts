import { describe, expect, it } from "vitest";
import { createHmac } from "crypto";
import { verifyStripeSignature, isStripeConfigured } from "@/lib/server/payments";

describe("Stripe · configuración y firma del webhook", () => {
  it("reconoce claves reales test y live, rechaza placeholders", () => {
    const original = process.env.STRIPE_SECRET_KEY;
    try {
      process.env.STRIPE_SECRET_KEY = "sk_test_" + "a".repeat(32);
      expect(isStripeConfigured()).toBe(true);
      process.env.STRIPE_SECRET_KEY = "sk_live_" + "a".repeat(32);
      expect(isStripeConfigured()).toBe(true);
      process.env.STRIPE_SECRET_KEY = "sk_test_1234";
      expect(isStripeConfigured()).toBe(false);
      process.env.STRIPE_SECRET_KEY = "";
      expect(isStripeConfigured()).toBe(false);
    } finally {
      if (original === undefined) delete process.env.STRIPE_SECRET_KEY;
      else process.env.STRIPE_SECRET_KEY = original;
    }
  });

  it("valida una firma HMAC-SHA256 correcta y rechaza manipulaciones", () => {
    const secret = "whsec_" + "b".repeat(32);
    const payload = JSON.stringify({
      type: "checkout.session.completed",
      data: { object: { id: "cs_test_1", payment_status: "paid", metadata: { reference: "TUR-V-TEST" } } },
    });
    const nowSec = Math.floor(Date.now() / 1000);
    const sig = createHmac("sha256", secret).update(`${nowSec}.${payload}`).digest("hex");
    expect(verifyStripeSignature(payload, `t=${nowSec},v1=${sig}`, secret, nowSec)).toBe(true);
    expect(verifyStripeSignature(payload + " ", `t=${nowSec},v1=${sig}`, secret, nowSec)).toBe(false);
    expect(verifyStripeSignature(payload, `t=${nowSec - 600},v1=${sig}`, secret, nowSec)).toBe(false);
    expect(verifyStripeSignature(payload, `t=${nowSec},v1=${"0".repeat(sig.length)}`, secret, nowSec)).toBe(false);
    expect(verifyStripeSignature(payload, null, secret, nowSec)).toBe(false);
    expect(verifyStripeSignature(payload, `t=${nowSec},v1=${sig}`, "", nowSec)).toBe(false);
  });
});

/* ============================================================
 * Stripe — hosted Checkout adapter.
 *  • Create:  POST /v1/checkout/sessions → url (hosted page)
 *  • Verify:  GET  /v1/checkout/sessions/{id} (+ payment_intent
 *             for last4) — the ONLY status we trust
 *  • Webhook: Stripe-Signature HMAC-SHA256 over `${t}.${payload}`
 *             with STRIPE_WEBHOOK_SECRET, then API re-fetch.
 * ============================================================ */
import { createHmac, timingSafeEqual } from "node:crypto";
import type { CheckoutInput, CheckoutSession, PaymentGateway, VerifyResult } from "./index";

const API = "https://api.stripe.com/v1";

function secretKey(): string | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  return key && key.startsWith("sk_") ? key : null;
}

export const stripeGateway: PaymentGateway = {
  id: "stripe",

  isConfigured() {
    return secretKey() !== null;
  },

  async createCheckout(input: CheckoutInput): Promise<CheckoutSession> {
    const key = secretKey();
    if (!key) throw new Error("STRIPE_NOT_CONFIGURED");

    const form = new URLSearchParams();
    form.set("mode", "payment");
    form.set(
      "success_url",
      `${input.origin}/order-confirmation/${input.orderNumber}?via=stripe&session_id={CHECKOUT_SESSION_ID}`,
    );
    form.set("cancel_url", `${input.origin}/checkout?canceled=1`);
    form.set("customer_email", input.customer.email);
    form.set("line_items[0][quantity]", "1");
    form.set("line_items[0][price_data][currency]", "sar");
    form.set("line_items[0][price_data][unit_amount]", String(input.amountMinor));
    form.set(
      "line_items[0][price_data][product_data][name]",
      `Ashraf Bag House — order ${input.orderNumber}`,
    );
    form.set("metadata[orderNumber]", input.orderNumber);

    const res = await fetch(`${API}/checkout/sessions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: form,
    });

    const data = (await res.json().catch(() => null)) as
      | { id?: string; url?: string; error?: { message?: string } }
      | null;

    if (!res.ok || !data?.url || !data.id) {
      throw new Error(`STRIPE_CREATE_FAILED: ${res.status} ${data?.error?.message ?? ""}`);
    }

    return { redirectUrl: data.url, transactionId: data.id };
  },

  async verify(transactionId: string): Promise<VerifyResult> {
    const key = secretKey();
    if (!key) throw new Error("STRIPE_NOT_CONFIGURED");

    const res = await fetch(
      `${API}/checkout/sessions/${encodeURIComponent(transactionId)}?expand[]=payment_intent`,
      {
        headers: { Authorization: `Bearer ${key}` },
        cache: "no-store",
      },
    );
    if (!res.ok) throw new Error(`STRIPE_VERIFY_FAILED: ${res.status}`);

    const data = (await res.json().catch(() => null)) as {
      id?: string;
      payment_status?: string;
      amount_total?: number | null;
      currency?: string;
      payment_intent?:
        | string
        | {
            id?: string;
            latest_charge?: string | { id?: string; payment_method_details?: { card?: { last4?: string } } };
          }
        | null;
    } | null;
    if (!data) throw new Error("STRIPE_VERIFY_EMPTY");

    // Best-effort last4 from the expanded payment_intent → latest charge.
    let last4: string | undefined;
    const pi = data.payment_intent;
    if (pi && typeof pi === "object") {
      const charge =
        typeof pi.latest_charge === "object" ? pi.latest_charge : undefined;
      last4 = charge?.payment_method_details?.card?.last4;
    }

    return {
      paid: data.payment_status === "paid",
      amountMinor: data.amount_total ?? 0,
      currency: (data.currency ?? "sar").toUpperCase(),
      maskedCard: last4 ? `•••• ${last4}` : undefined,
      rawStatus: data.payment_status ?? "unknown",
    };
  },
};

/** Verify a Stripe-Signature header against the raw body. */
export function verifyStripeSignature(rawBody: string, header: string | null): boolean {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret || !header) return false;

  const parts = new Map<string, string[]>();
  for (const kv of header.split(",")) {
    const [k, v] = kv.split("=", 2);
    if (!k || !v) continue;
    const list = parts.get(k.trim()) ?? [];
    list.push(v.trim());
    parts.set(k.trim(), list);
  }

  const timestamp = parts.get("t")?.[0];
  const signatures = parts.get("v1") ?? [];
  if (!timestamp || signatures.length === 0) return false;

  //5-minute tolerance (Stripe standard).
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) return false;

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");

  return signatures.some((sig) => {
    try {
      return timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(sig, "hex"));
    } catch {
      return false;
    }
  });
}

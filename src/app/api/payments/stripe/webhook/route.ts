/* ============================================================
 * POST /api/payments/stripe/webhook — Stripe Checkout events.
 *
 *1. Signature verified (HMAC-SHA256 over `${t}.${rawBody}` with
 *    STRIPE_WEBHOOK_SECRET,5-minute tolerance).
 *2. Session re-fetched from the Stripe API with the secret key —
 *    the event body alone never confirms an order.
 *3. Amount + currency must match the order. Idempotent.
 * ============================================================ */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { markOrderPaid } from "@/lib/orders";
import { stripe } from "@/lib/payments";
import { verifyStripeSignature } from "@/lib/payments/stripe";

export async function POST(request: NextRequest) {
  if (!stripe.isConfigured()) {
    return NextResponse.json({ error: "stripe_not_configured" }, { status: 503 });
  }

  const raw = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!verifyStripeSignature(raw, signature)) {
    return NextResponse.json({ error: "bad_signature" }, { status: 401 });
  }

  let event: { type?: string; data?: { object?: { id?: string } } };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }

  const sessionId = event.data?.object?.id;
  const relevant =
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded";
  if (!relevant || !sessionId) {
    return NextResponse.json({ received: true, ignored: true });
  }

  try {
    // AUTHORITATIVE status — re-fetch the session from Stripe.
    const verified = await stripe.verify(sessionId);
    if (!verified.paid) {
      return NextResponse.json({ received: true, status: verified.rawStatus });
    }

    const payment = await prisma.payment.findFirst({
      where: { transactionId: sessionId },
      include: { order: true },
    });
    if (!payment) {
      console.warn(`[stripe-webhook] no payment for session ${sessionId}`);
      return NextResponse.json({ received: true, ignored: true });
    }

    await markOrderPaid(payment.order.orderNumber, {
      gateway: "stripe",
      transactionId: sessionId,
      maskedCard: verified.maskedCard,
      amountMinor: verified.amountMinor,
      currency: verified.currency,
    });

    return NextResponse.json({ received: true, ok: true });
  } catch (err) {
    console.error("[stripe-webhook]", err);
    return NextResponse.json({ error: "verification_failed" }, { status: 500 });
  }
}

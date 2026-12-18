/* ============================================================
 * POST /api/payments/tap/webhook — Tap Payments server-to-server
 * notification.
 *
 * Trust model (deliberate): the payload and the `hashstring` header
 * are only DIAGNOSTICS — the handler re-fetches the charge from
 * Tap's API with the secret key and acts solely on that response,
 * then checks amount+currency against the order before confirming.
 * Idempotent: duplicate events are no-ops.
 * ============================================================ */
import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { markOrderPaid } from "@/lib/orders";
import { tap } from "@/lib/payments";

function expectedHash(body: unknown): string | null {
  const secret = process.env.TAP_SECRET_KEY?.trim();
  if (!secret) return null;
  const b = body as Record<string, unknown>;
  if (typeof b.id !== "string") return null;
  const amount =
    typeof b.amount === "number" ? b.amount.toFixed(2) : String(b.amount ?? "");
  const canonical =
    `x_id${b.id}` +
    `x_amount${amount}` +
    `x_currency${String(b.currency ?? "")}` +
    `x_gateway_reference${String(b.gateway_reference ?? "")}` +
    `x_payment_reference${String(b.payment_reference ?? "")}` +
    `x_status${String(b.status ?? "")}` +
    `x_created${String(b.created ?? "")}`;
  return createHmac("sha256", secret).update(canonical).digest("hex");
}

export async function POST(request: NextRequest) {
  if (!tap.isConfigured()) {
    return NextResponse.json({ error: "tap_not_configured" }, { status: 503 });
  }

  const raw = await request.text();
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }

  const chargeId = typeof body.id === "string" ? body.id : null;
  if (!chargeId) return NextResponse.json({ received: true, ignored: true });

  // Diagnostic signature check (informational — the API re-fetch below
  // is the actual trust boundary).
  const given = request.headers.get("hashstring");
  const expected = expectedHash(body);
  if (given && expected) {
    try {
      const match = timingSafeEqual(Buffer.from(given, "hex"), Buffer.from(expected, "hex"));
      if (!match) console.warn("[tap-webhook] hashstring mismatch (continuing via API re-fetch)");
    } catch {
      console.warn("[tap-webhook] hashstring unparsable (continuing via API re-fetch)");
    }
  }

  try {
    // AUTHORITATIVE status — never trust the webhook body itself.
    const verified = await tap.verify(chargeId);
    if (!verified.paid) {
      return NextResponse.json({ received: true, status: verified.rawStatus });
    }

    // Locate OUR payment for this charge (stored at checkout time,
    // with reference.order as a fallback).
    let payment = await prisma.payment.findFirst({
      where: { transactionId: chargeId },
      include: { order: true },
    });
    if (!payment) {
      const reference = (body.reference ?? {}) as { order?: string };
      if (typeof reference.order === "string") {
        payment = await prisma.payment.findFirst({
          where: { order: { orderNumber: reference.order } },
          include: { order: true },
        });
      }
    }
    if (!payment) {
      console.warn(`[tap-webhook] no payment found for charge ${chargeId}`);
      return NextResponse.json({ received: true, ignored: true });
    }

    await markOrderPaid(payment.order.orderNumber, {
      gateway: "tap",
      transactionId: chargeId,
      maskedCard: verified.maskedCard,
      amountMinor: verified.amountMinor,
      currency: verified.currency,
    });

    return NextResponse.json({ received: true, ok: true });
  } catch (err) {
    console.error("[tap-webhook]", err);
    //500 → Tap retries; transient API failures get another chance.
    return NextResponse.json({ error: "verification_failed" }, { status: 500 });
  }
}

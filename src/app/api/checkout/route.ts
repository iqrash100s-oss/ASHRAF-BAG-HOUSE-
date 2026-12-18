/* ============================================================
 * POST /api/checkout — place an order.
 *  • Totals/stock come from the DATABASE (client sends IDs only)
 *  • cod       → order CONFIRMED immediately, pay on delivery
 *  • tap/stripe→ gateway session created FIRST (no orphan orders),
 *                order lands PENDING until an authoritative verify
 * ============================================================ */
import { NextRequest, NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validation";
import { assertSameOrigin, clientIp, getSessionUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { createOrder, generateOrderNumber, OrderError, quoteOrder } from "@/lib/orders";
import { getGateway } from "@/lib/payments";

const ACCESS_COOKIE = "abh-order";

export async function POST(request: NextRequest) {
  try {
    if (!(await assertSameOrigin(request))) {
      return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    }
    const ip = await clientIp();
    if (!rateLimit(`checkout:${ip}`, 10, 60_000)) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "validation_error" }, { status: 400 });
    }
    const input = parsed.data;
    const user = await getSessionUser();

    //1. Quote FIRST — DB prices decide the total (never the client's).
    const quote = await quoteOrder(input.items);

    // COD can be switched off from the admin settings page.
    if (input.paymentMethod === "cod") {
      const { getStoreSettings } = await import("@/lib/settings");
      const settings = await getStoreSettings();
      if (!settings.codEnabled) {
        return NextResponse.json({ error: "cod_disabled" }, { status: 409 });
      }
    }

    let transactionId: string | undefined;
    let orderNumber: string | undefined;
    let redirectUrl: string | undefined;

    //2. Card payments: hosted gateway session with the real total —
    //    the order row only exists once we hold a payment reference.
    if (input.paymentMethod !== "cod") {
      const gateway = getGateway(input.paymentMethod);
      if (!gateway || !gateway.isConfigured()) {
        return NextResponse.json({ error: "gateway_unavailable" }, { status: 409 });
      }

      orderNumber = await generateOrderNumber();
      const session = await gateway.createCheckout({
        orderNumber,
        amountMinor: quote.total,
        customer: {
          name: input.customerName,
          email: input.email,
          phone: input.phone,
        },
        origin: request.nextUrl.origin,
      });
      transactionId = session.transactionId;
      redirectUrl = session.redirectUrl;
    }

    const created = await createOrder({
      userId: user?.id ?? null,
      items: input.items,
      customer: { name: input.customerName, email: input.email, phone: input.phone },
      address: {
        line1: input.address.line1,
        line2: input.address.line2,
        city: input.address.city,
        region: input.address.region,
        postal: input.address.postal,
        country: input.address.country,
      },
      note: input.note,
      paymentMethod: input.paymentMethod,
      transactionId,
      orderNumber,
      quote,
    });

    // Notify (admin always; customer confirmation when CONFIRMED now).
    const { notifyNewOrder } = await import("@/lib/notifications");
    await notifyNewOrder({
      orderNumber: created.orderNumber,
      total: created.total,
      currency: "SAR",
      customerName: input.customerName,
      email: input.email,
      confirmed: input.paymentMethod === "cod",
      itemCount: input.items.reduce((n, i) => n + i.qty, 0),
    });

    // One-time access cookie so guests can open the confirmation page.
    const store = await (await import("next/headers")).cookies();
    store.set(ACCESS_COOKIE, created.orderNumber, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 3,
      secure: process.env.NODE_ENV === "production",
    });

    return NextResponse.json({
      orderNumber: created.orderNumber,
      total: created.total,
      redirectUrl:
        redirectUrl ?? `/order-confirmation/${created.orderNumber}`,
    });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json(
        {
          error: err.code,
          // Out-of-stock messages carry the product name for the UI.
          item: err.code === "out_of_stock" && err.message !== err.code ? err.message : undefined,
        },
        { status: 409 },
      );
    }
    console.error("[api/checkout]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

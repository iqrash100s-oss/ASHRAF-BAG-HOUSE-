import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth";
import { getOrderForAccess, markOrderPaid } from "@/lib/orders";
import { getGateway } from "@/lib/payments";
import {
  OrderConfirmation,
  type ConfirmationOrder,
} from "@/components/checkout/OrderConfirmation";

export const instant = false; // reads the session + access cookies

export const metadata: Metadata = {
  title: "Order confirmation",
  robots: { index: false },
};

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const store = await cookies();
  const accessCookie = store.get("abh-order")?.value;
  const user = await getSessionUser();

  let order = await getOrderForAccess(orderNumber, {
    userId: user?.id,
    accessCookie,
  });
  if (!order) notFound();

  // Returning from a hosted card page: one AUTHORITATIVE verify against
  // the gateway (the redirect params themselves are never trusted).
  const payment = order.payment;
  if (
    payment &&
    payment.method === "CARD" &&
    payment.status !== "CAPTURED" &&
    payment.transactionId &&
    payment.gateway
  ) {
    const gateway = getGateway(payment.gateway);
    if (gateway?.isConfigured()) {
      try {
        const verified = await gateway.verify(payment.transactionId);
        if (verified.paid) {
          await markOrderPaid(orderNumber, {
            gateway: payment.gateway,
            transactionId: payment.transactionId,
            maskedCard: verified.maskedCard,
            amountMinor: verified.amountMinor,
            currency: verified.currency,
          });
          order = await getOrderForAccess(orderNumber, {
            userId: user?.id,
            accessCookie,
          });
          if (!order) notFound();
        }
      } catch (err) {
        // Verification unavailable → show the honest pending state;
        // the webhook (or the next visit) will settle it.
        console.error("[order-confirmation] verify failed:", err);
      }
    }
  }

  if (!order) notFound(); // re-fetch after verify can theoretically fail

  const view: ConfirmationOrder = {
    orderNumber: order.orderNumber,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    subtotal: order.subtotal,
    shippingCost: order.shippingCost,
    total: order.total,
    currency: order.currency,
    customerName: order.customerName,
    email: order.email,
    phone: order.phone,
    shipping: {
      line1: order.shippingLine1,
      line2: order.shippingLine2,
      city: order.shippingCity,
      region: order.shippingRegion,
      postal: order.shippingPostal,
      country: order.shippingCountry,
    },
    items: order.items.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      total: item.total,
      color: item.color,
      size: item.size,
      image: item.product?.images?.[0]?.url ?? null,
    })),
    payment: order.payment
      ? {
          method: order.payment.method,
          status: order.payment.status,
          gateway: order.payment.gateway,
          maskedCard: order.payment.maskedCard,
        }
      : null,
    events: (order.events ?? []).map((e) => ({
      id: e.id,
      status: e.status,
      note: e.note,
      createdAt: e.createdAt.toISOString(),
    })),
  };

  return (
    <div className="container-site py-10 lg:py-14">
      <OrderConfirmation order={view} />
    </div>
  );
}

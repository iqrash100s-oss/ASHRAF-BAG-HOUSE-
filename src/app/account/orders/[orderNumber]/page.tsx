/* Order tracking (Phase 7) — /account/orders/[orderNumber]
 * Owner-only: signed-in users see their own order (session OR the
 * Phase-5 one-time access cookie); everyone else gets a real 404
 * (notFound pre-checked in proxy for the status code). */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getOrderForAccess } from "@/lib/orders";
import { OrderConfirmation } from "@/components/checkout/OrderConfirmation";
import type { ConfirmationOrder } from "@/components/checkout/OrderConfirmation";

interface Props {
  params: Promise<{ orderNumber: string }>;
}

export const instant = false;

export const metadata: Metadata = {
  title: "Order tracking",
  robots: { index: false, follow: true },
};

export default async function OrderTrackingPage({ params }: Props) {
  const user = await requireUser();
  const { orderNumber } = await params;
  const order = await getOrderForAccess(orderNumber, { userId: user.id });
  if (!order) notFound();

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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Order tracking
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          {view.orderNumber} · updated live from the store&apos;s order events.
        </p>
      </div>
      <OrderConfirmation order={view} backHref="/account/orders" />
    </div>
  );
}

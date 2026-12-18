import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { OrderDetailView, type AdminOrderDetail } from "@/components/admin/OrderDetailView";

export const metadata: Metadata = { title: "Order" };
export const instant = false;

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  await requireAdmin();
  const { orderNumber } = await params;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: {
        include: {
          product: {
            include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
          },
        },
      },
      payment: true,
      events: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) notFound();

  const view: AdminOrderDetail = {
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
    note: order.note,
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
      sku: item.sku,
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
          transactionId: order.payment.transactionId,
          maskedCard: order.payment.maskedCard,
          amount: order.payment.amount,
        }
      : null,
    events: order.events.map((e) => ({
      id: e.id,
      status: e.status,
      note: e.note ?? "",
      createdAt: e.createdAt.toISOString(),
    })),
  };

  return <OrderDetailView order={view} />;
}

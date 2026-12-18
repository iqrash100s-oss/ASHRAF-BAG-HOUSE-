import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { OrdersTable, type OrderListRow } from "@/components/admin/OrdersTable";

export const metadata: Metadata = { title: "Orders" };
export const instant = false;

const PAGE_SIZE = 15;
const VALID_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;

  const q = (sp.q ?? "").trim().slice(0, 80);
  const status =
    sp.status && VALID_STATUSES.includes(sp.status) ? sp.status : "";
  const page = Math.max(1, Math.min(500, Number(sp.page) || 1));

  const where = {
    ...(status ? { status: status as never } : {}),
    ...(q
      ? {
          OR: [
            { orderNumber: { contains: q, mode: "insensitive" as const } },
            { customerName: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        orderNumber: true,
        status: true,
        total: true,
        currency: true,
        customerName: true,
        email: true,
        createdAt: true,
        payment: { select: { method: true } },
      },
    }),
  ]);

  const rows: OrderListRow[] = orders.map((o) => ({
    orderNumber: o.orderNumber,
    status: o.status,
    total: o.total,
    currency: o.currency,
    customerName: o.customerName,
    email: o.email,
    createdAt: o.createdAt.toISOString(),
    paymentMethod: o.payment?.method ?? null,
  }));

  return (
    <OrdersTable
      rows={rows}
      total={total}
      page={page}
      pageSize={PAGE_SIZE}
      q={q}
      status={status || "ALL"}
    />
  );
}

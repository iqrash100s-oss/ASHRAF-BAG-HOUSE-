import type { Metadata } from "next";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { DashboardView, type DashboardData } from "@/components/admin/DashboardView";

export const metadata: Metadata = { title: "Dashboard" };
export const instant = false;

const EARNED_STATUSES: OrderStatus[] = ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];
const LOW_STOCK_AT = 5;

export default async function AdminDashboard() {
  await requireAdmin();

  const [revenueAgg, orderCount, pendingCount, lowStock, recentOrders, productCount, lowStockProducts] =
    await Promise.all([
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { in: EARNED_STATUSES } },
      }),
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.product.count({ where: { published: true, stock: { lte: LOW_STOCK_AT } } }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          orderNumber: true,
          status: true,
          total: true,
          currency: true,
          customerName: true,
          createdAt: true,
        },
      }),
      prisma.product.count({ where: { published: true } }),
      prisma.product.findMany({
        where: { published: true, stock: { lte: LOW_STOCK_AT } },
        orderBy: { stock: "asc" },
        take: 6,
        select: { id: true, name: true, stock: true, sku: true },
      }),
    ]);

  const data: DashboardData = {
    revenue: revenueAgg._sum?.total ?? 0,
    orderCount,
    pendingCount,
    productCount,
    lowStockCount: lowStock,
    lowStockProducts,
    recentOrders: recentOrders.map((o) => ({ ...o, createdAt: o.createdAt.toISOString() })),
  };

  return <DashboardView data={data} />;
}

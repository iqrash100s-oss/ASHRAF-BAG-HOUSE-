import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { OrdersSection } from "@/components/account/OrdersSection";

export default async function AccountOrdersPage() {
  const user = await requireUser();

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <OrdersSection
      orders={orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        createdAt: o.createdAt.toISOString(),
        status: o.status,
        total: o.total,
        currency: o.currency,
        itemCount: o.items.reduce((sum, i) => sum + i.quantity, 0),
      }))}
    />
  );
}

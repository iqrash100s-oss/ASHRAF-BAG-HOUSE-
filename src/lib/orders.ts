/* ============================================================
 * Order service (Phase 5) — server-only.
 *
 *  • Prices/totals always come from the DATABASE (client prices
 *    are never trusted)
 *  • Stock is check-and-decremented atomically inside the create
 *    transaction — insufficient stock aborts the whole order
 *  • markOrderPaid is idempotent (webhook + return can race)
 *  • Order rows are immutable snapshots (guest checkout safe)
 * ============================================================ */
import { OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "./db";
import { getStoreSettings } from "./settings";

export class OrderError extends Error {
  constructor(
    public code: "out_of_stock" | "empty_cart" | "gateway_unavailable" | "invalid",
    message?: string,
  ) {
    super(message ?? code);
  }
}

export function shippingCostFor(
  subtotalMinor: number,
  settings: { freeShippingThreshold: number; flatShippingFee: number },
): number {
  return subtotalMinor >= settings.freeShippingThreshold
    ? 0
    : settings.flatShippingFee;
}

export async function generateOrderNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `ABH-${year}-`;
  const count = await prisma.order.count({
    where: { orderNumber: { startsWith: prefix } },
  });
  return `${prefix}${String(count + 1).padStart(6, "0")}`;
}

export interface CreateOrderInput {
  userId?: string | null;
  items: { productId: string; color?: string; size?: string; qty: number }[];
  customer: { name: string; email: string; phone: string };
  address: {
    line1: string;
    line2?: string;
    city: string;
    region?: string;
    postal?: string;
    country?: string;
  };
  note?: string;
  paymentMethod: "cod" | "tap" | "stripe";
  /** Gateway reference when the payment session was created first. */
  transactionId?: string;
  /** Pre-allocated number (gateway sessions reference it before the row exists). */
  orderNumber?: string;
}

export interface CreatedOrder {
  orderNumber: string;
  subtotal: number;
  shipping: number;
  total: number;
}

export interface OrderQuote {
  byId: Map<
    string,
    { id: string; name: string; sku: string; stock: number; price: number; discountPrice: number | null }
  >;
  demand: Map<string, number>;
  subtotal: number;
  shipping: number;
  total: number;
}

/**
 * Read-only quote: DB prices, aggregated demand, availability check,
 * shipping + total. Throws OrderError("out_of_stock") when short.
 * The checkout route quotes BEFORE creating any gateway session.
 */
export async function quoteOrder(
  items: { productId: string; qty: number }[],
): Promise<OrderQuote> {
  if (items.length === 0) throw new OrderError("empty_cart");

  const productIds = [...new Set(items.map((i) => i.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, published: true },
    select: {
      id: true,
      name: true,
      sku: true,
      stock: true,
      price: true,
      discountPrice: true,
    },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  const demand = new Map<string, number>();
  for (const item of items) {
    const p = byId.get(item.productId);
    if (!p) throw new OrderError("out_of_stock");
    demand.set(item.productId, (demand.get(item.productId) ?? 0) + item.qty);
  }
  for (const [id, qty] of demand) {
    const p = byId.get(id)!;
    if (p.stock < qty) throw new OrderError("out_of_stock", p.name);
  }

  const subtotal = items.reduce((sum, item) => {
    const p = byId.get(item.productId)!;
    return sum + (p.discountPrice ?? p.price) * item.qty;
  }, 0);
  // Admin-configurable shipping rules (falls back to site.ts defaults).
  const settings = await getStoreSettings();
  const shipping = shippingCostFor(subtotal, settings);

  return { byId, demand, subtotal, shipping, total: subtotal + shipping };
}

/**
 * Create an order + payment + stock decrement in one transaction.
 * Retries on orderNumber collisions (P2002).
 */
export async function createOrder(
  input: CreateOrderInput & { quote?: OrderQuote },
): Promise<CreatedOrder> {
  //1. Quote from the DB (or reuse the one computed for the gateway session).
  const quote = input.quote ?? (await quoteOrder(input.items));
  const { byId, demand, subtotal, shipping, total } = quote;

  const isCod = input.paymentMethod === "cod";

  for (let attempt = 0; attempt < 3; attempt++) {
    const orderNumber = input.orderNumber ?? (await generateOrderNumber());
    try {
      const order = await prisma.$transaction(async (tx) => {
        //2. Atomic stock check-and-decrement (aborts on shortage).
        for (const [id, qty] of demand) {
          const res = await tx.product.updateMany({
            where: { id, stock: { gte: qty } },
            data: { stock: { decrement: qty } },
          });
          if (res.count === 0) {
            const name = byId.get(id)?.name ?? id;
            throw new OrderError("out_of_stock", name);
          }
        }

        //3. Order with immutable snapshots.
        const created = await tx.order.create({
          data: {
            orderNumber,
            userId: input.userId ?? null,
            status: isCod ? "CONFIRMED" : "PENDING",
            subtotal,
            shippingCost: shipping,
            discountAmount: 0,
            total,
            currency: "SAR",
            customerName: input.customer.name,
            email: input.customer.email,
            phone: input.customer.phone,
            note: input.note || null,
            shippingLine1: input.address.line1,
            shippingLine2: input.address.line2 || null,
            shippingCity: input.address.city,
            shippingRegion: input.address.region || null,
            shippingPostal: input.address.postal || null,
            shippingCountry: input.address.country || "SA",
            confirmedAt: isCod ? new Date() : null,
            items: {
              create: input.items.map((item) => {
                const p = byId.get(item.productId)!;
                const unit = p.discountPrice ?? p.price;
                return {
                  productId: p.id,
                  name: p.name,
                  sku: p.sku,
                  price: unit,
                  quantity: item.qty,
                  total: unit * item.qty,
                  color: item.color ?? "",
                  size: item.size ?? "",
                };
              }),
            },
            payment: {
              create: {
                method: isCod ? "CASH_ON_DELIVERY" : "CARD",
                status: "PENDING",
                amount: total,
                currency: "SAR",
                gateway: isCod ? null : input.paymentMethod,
                transactionId: input.transactionId ?? null,
              },
            },
            events: {
              create: {
                status: isCod ? "CONFIRMED" : "PENDING",
                note: isCod ? "Order placed — cash on delivery" : "Order placed — awaiting payment",
              },
            },
          },
        });
        return created;
      });

      return {
        orderNumber: order.orderNumber,
        subtotal,
        shipping,
        total,
      };
    } catch (err) {
      // Order-number collision → regenerate; stock shortage → bubble up.
      if (err instanceof OrderError) throw err;
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        // Collision: only regenerate when we own the number (no gateway
        // session is pointing at it yet).
        if (input.orderNumber) throw err;
        continue;
      }
      throw err;
    }
  }

  throw new OrderError("invalid", "Could not allocate an order number");
}

/**
 * Idempotently mark an order paid after an AUTHORITATIVE gateway
 * re-fetch. Safe under webhook/return races.
 */
export async function markOrderPaid(
  orderNumber: string,
  result: {
    gateway: string;
    transactionId: string;
    maskedCard?: string;
    /** Gateway-reported amount (minor units) — must equal order total. */
    amountMinor: number;
    currency: string;
  },
): Promise<boolean> {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { payment: true, items: { select: { quantity: true } } },
  });
  if (!order || !order.payment) return false;

  // Already captured → nothing to do (duplicate webhook/return).
  if (order.payment.status === "CAPTURED") return true;

  // Amount & currency must match exactly — a mismatch is never confirmed.
  if (result.amountMinor !== order.total || result.currency.toUpperCase() !== "SAR") {
    console.error(
      `[orders] AMOUNT MISMATCH for ${orderNumber}: order=${order.total} gateway=${result.amountMinor} ${result.currency}`,
    );
    return false;
  }

  const claimed = await prisma.$transaction([
    prisma.payment.updateMany({
      where: { orderId: order.id, status: { in: ["PENDING", "AUTHORIZED"] } },
      data: {
        status: "CAPTURED",
        transactionId: result.transactionId,
        maskedCard: result.maskedCard ?? null,
      },
    }),
    prisma.order.updateMany({
      where: { id: order.id, status: "PENDING" },
      data: { status: "CONFIRMED", confirmedAt: new Date() },
    }),
    prisma.orderEvent.create({
      data: {
        orderId: order.id,
        status: "CONFIRMED",
        note: `Payment captured via ${result.gateway}`,
      },
    }),
  ]);

  // First updateMany = payment claim;0 means someone else already
  // settled this race — skip the duplicate notification.
  if (claimed[0].count > 0) {
    const { notifyOrderPaid } = await import("./notifications");
    await notifyOrderPaid({
      orderNumber: order.orderNumber,
      total: order.total,
      currency: order.currency,
      customerName: order.customerName,
      email: order.email,
      itemCount: order.items.reduce((n, i) => n + i.quantity, 0),
    });
  }
  return true;
}

/**
 * Admin workflow transition (Phase 6). Validates against TRANSITIONS,
 * writes the OrderEvent, restores stock on CANCELLED, and flips a
 * captured payment to REFUNDED. Idempotent-ish: a stale `from` status
 * makes it a no-op returning false.
 */
export async function transitionOrder(
  orderNumber: string,
  to: string,
  opts: { note?: string; actor?: string } = {},
): Promise<{ ok: boolean; status?: string; error?: string }> {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { payment: true, items: true },
  });
  if (!order) return { ok: false, error: "not_found" };

  const { canTransition } = await import("./orderStatus");
  if (!canTransition(order.status, to)) {
    return { ok: false, error: "invalid_transition", status: order.status };
  }

  const restoreStock = to === "CANCELLED";

  await prisma.$transaction(async (tx) => {
    // Claim the transition — fails (0 rows) if another admin moved it first.
    const claimed = await tx.order.updateMany({
      where: { id: order.id, status: order.status },
      data: {
        status: to as OrderStatus,
        ...(to === "CONFIRMED" && order.status === "PENDING"
          ? { confirmedAt: new Date() }
          : {}),
        ...(to === "SHIPPED" ? { shippedAt: new Date() } : {}),
        ...(to === "DELIVERED" ? { deliveredAt: new Date() } : {}),
      },
    });
    if (claimed.count === 0) return;

    if (restoreStock) {
      for (const item of order.items) {
        if (!item.productId) continue; // orphaned snapshot line — nothing to restock
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    if (to === "REFUNDED" && order.payment?.status === "CAPTURED") {
      await tx.payment.update({
        where: { id: order.payment.id },
        data: { status: "REFUNDED" },
      });
    }
    if (to === "CANCELLED" && order.payment && ["PENDING", "AUTHORIZED"].includes(order.payment.status)) {
      await tx.payment.update({
        where: { id: order.payment.id },
        data: { status: "FAILED" },
      });
    }

    await tx.orderEvent.create({
      data: {
        orderId: order.id,
        status: to as OrderStatus,
        note: opts.note ?? (opts.actor ? `Updated by ${opts.actor}` : "Status updated"),
      },
    });
  });

  const { notifyStatusChange } = await import("./notifications");
  await notifyStatusChange({
    orderNumber: order.orderNumber,
    total: order.total,
    currency: order.currency,
    customerName: order.customerName,
    email: order.email,
    status: to,
  });

  return { ok: true, status: to };
}

/** Access rule for the confirmation page: owner session OR one-time cookie. */
export async function getOrderForAccess(
  orderNumber: string,
  opts: { userId?: string; accessCookie?: string },
) {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: {
        include: {
          product: {
            include: { images: { orderBy: { sortOrder: "asc" as const }, take: 1 } },
          },
        },
      },
      payment: true,
      events: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) return null;
  const allowed =
    (opts.userId && order.userId === opts.userId) ||
    Boolean(opts.accessCookie && opts.accessCookie === order.orderNumber);
  return allowed ? order : null;
}

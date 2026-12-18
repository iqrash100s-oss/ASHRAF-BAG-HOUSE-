"use client";

/* Order history list (rows come from the server page; orders start
 * appearing once checkout lands in Phase 5). */
import Link from "next/link";
import { PackageOpen } from "lucide-react";
import type { CurrencyCode } from "@/types";
import { useSettings } from "@/context/SettingsProvider";
import { formatPrice } from "@/lib/format";
import { STATUS_BADGE, STATUS_LABEL } from "@/lib/orderStatus";
import { cn } from "@/lib/utils";

export interface OrderRow {
  id: string;
  orderNumber: string;
  createdAt: string; // ISO
  status: string;
  total: number;
  currency: string;
  itemCount: number;
}

export function OrdersSection({ orders }: { orders: OrderRow[] }) {
  const { t, locale } = useSettings();

  if (orders.length === 0) {
    return (
      <section className="flex flex-col items-center gap-3 rounded-3xl border border-line bg-surface px-6 py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-2">
          <PackageOpen className="h-6 w-6 text-muted-2" />
        </span>
        <h2 className="font-display text-xl font-medium">{t.account.orders.empty}</h2>
        <p className="max-w-sm text-sm text-muted">{t.account.orders.emptyHint}</p>
        <Link
          href="/shop"
          className="mt-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover"
        >
          {t.cart.cta}
        </Link>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-line bg-surface">
      <h2 className="border-b border-line px-6 py-5 font-display text-xl font-medium">
        {t.account.orders.title}
      </h2>
      <ul className="divide-y divide-line">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              href={`/account/orders/${order.orderNumber}`}
              className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 transition hover:bg-surface-2"
            >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{order.orderNumber}</p>
              <p className="mt-0.5 text-xs text-muted">
                {new Date(order.createdAt).toLocaleDateString(locale === "ar" ? "ar-u-nu-latn" : "en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}{" "}
                · {t.account.orders.items.replace("{n}", String(order.itemCount))}
              </p>
            </div>
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold",
                STATUS_BADGE[order.status] ?? "bg-surface-2 text-muted",
              )}
            >
              {STATUS_LABEL[order.status]?.[locale === "ar" ? "ar" : "en"] ?? order.status}
            </span>
            <span className="text-sm font-semibold text-foreground">
              {formatPrice(order.total, order.currency as CurrencyCode, locale)}
            </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

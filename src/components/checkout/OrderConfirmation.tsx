"use client";

/* Order confirmation — renders the REAL payment status (never a
 * faked success): captured → thanks, COD → confirmed, pending →
 * "verifying", failed → honest failure + retry path. */
import Link from "next/link";
import Image from "next/image";
import { AlertTriangle, CheckCircle2, Clock, PackageCheck } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { formatPrice } from "@/lib/format";
import { PAYMENT_LABEL, STATUS_BADGE, STATUS_LABEL } from "@/lib/orderStatus";
import type { CurrencyCode } from "@/types";

export interface ConfirmationOrder {
  orderNumber: string;
  status: string;
  createdAt: string; // ISO
  subtotal: number;
  shippingCost: number;
  total: number;
  currency: string;
  customerName: string;
  email: string;
  phone: string;
  shipping: {
    line1: string;
    line2: string | null;
    city: string;
    region: string | null;
    postal: string | null;
    country: string;
  };
  items: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    total: number;
    color: string;
    size: string;
    image: string | null;
  }[];
  payment: {
    method: string;
    status: string;
    gateway: string | null;
    maskedCard: string | null;
  } | null;
  events?: {
    id: string;
    status: string;
    note: string | null;
    createdAt: string;
  }[];
}

export function OrderConfirmation({
  order,
  backHref,
}: {
  order: ConfirmationOrder;
  backHref?: string;
}) {
  const { t, locale } = useSettings();
  const tc = t.orderConfirmation;
  const paymentCaptured = order.payment?.status === "CAPTURED";
  const confirmed =
    paymentCaptured ||
    ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"].includes(order.status);
  const failed = order.payment?.status === "FAILED" || order.status === "CANCELLED";
  const pending = order.status === "PENDING" && !failed;

  const header = confirmed
    ? {
        icon: <CheckCircle2 className="size-9 text-green-600" />,
        title: tc.title,
        subtitle: tc.subtitle.replace("{number}", order.orderNumber),
        cls: "text-green-700 dark:text-green-400",
      }
    : failed
      ? {
          icon: <AlertTriangle className="size-9 text-red-600" />,
          title: tc.paymentFailed,
          subtitle: `${tc.orderNumber}: ${order.orderNumber}`,
          cls: "text-red-700 dark:text-red-400",
        }
      : {
          icon: <Clock className="size-9 text-amber-600" />,
          title: t.checkout.title,
          subtitle: tc.awaitingPayment,
          cls: "text-amber-700 dark:text-amber-400",
        };

  const date = new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-nu-latn" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(order.createdAt));

  return (
    <div className="mx-auto max-w-3xl">
      {/* Header */}
      <div className="mb-6 flex flex-col items-center gap-3 rounded-xl border border-border bg-surface px-6 py-8 text-center">
        {header.icon}
        <h1 className={`text-xl font-bold sm:text-2xl ${header.cls}`}>
          {header.title}
        </h1>
        <p className="text-sm text-muted">{header.subtitle}</p>
        <span
          className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
            STATUS_BADGE[order.status] ?? "bg-surface-2 text-muted"
          }`}
        >
          {STATUS_LABEL[order.status]?.[locale === "ar" ? "ar" : "en"] ?? order.status}
        </span>
        {pending && (
          <p className="text-xs text-muted">{tc.awaitingPayment}</p>
        )}
        {confirmed && paymentCaptured && order.payment?.method === "CARD" && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-green-700 dark:text-green-400">
            <PackageCheck className="size-3.5" />
            {tc.paid}
            {order.payment.maskedCard ? ` · ${order.payment.maskedCard}` : ""}
          </p>
        )}
        {confirmed && order.payment?.method === "CASH_ON_DELIVERY" && (
          <p className="text-xs text-muted">{tc.codPending}</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {/* Details */}
        <div className="space-y-4 rounded-xl border border-border bg-surface p-5">
          <div>
            <p className="text-[11px] font-medium tracking-wider text-muted uppercase">
              {tc.orderNumber}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-ink">{order.orderNumber}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium tracking-wider text-muted uppercase">
              {tc.date}
            </p>
            <p className="mt-0.5 text-sm text-ink">{date}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium tracking-wider text-muted uppercase">
              {tc.shippingTo}
            </p>
            <p className="mt-0.5 text-sm text-ink">{order.customerName}</p>
            <p className="text-sm text-muted">
              {[order.shipping.line1, order.shipping.line2, order.shipping.city,
                order.shipping.region, order.shipping.postal]
                .filter(Boolean)
                .join(", ")}
            </p>
            <p className="text-sm text-muted">{order.phone}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium tracking-wider text-muted uppercase">
              {tc.paymentMethod}
            </p>
            <p className="mt-0.5 text-sm text-ink">
              {order.payment
                ? PAYMENT_LABEL[order.payment.method]?.[locale === "ar" ? "ar" : "en"] ??
                  order.payment.method
                : "—"}
              {order.payment?.maskedCard ? ` · ${order.payment.maskedCard}` : ""}
            </p>
          </div>
        </div>

        {/* Items + totals */}
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="mb-3 text-[11px] font-medium tracking-wider text-muted uppercase">
            {tc.items}
          </p>
          <ul className="mb-4 divide-y divide-border">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-2.5">
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md border border-border bg-background">
                  <Image
                    src={item.image ?? "/images/placeholder-bag.svg"}
                    alt={item.name}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{item.name}</p>
                  <p className="text-xs text-muted">
                    {[item.color, item.size].filter(Boolean).join(" · ")}
                    {item.color || item.size ? " · " : ""}×{item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold text-ink">
                  {formatPrice(item.total, order.currency as CurrencyCode, locale)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between text-muted">
              <dt>{t.checkout.subtotal}</dt>
              <dd>{formatPrice(order.subtotal, order.currency as CurrencyCode, locale)}</dd>
            </div>
            <div className="flex justify-between text-muted">
              <dt>{t.checkout.shipping}</dt>
              <dd>
                {order.shippingCost === 0
                  ? t.checkout.free
                  : formatPrice(order.shippingCost, order.currency as CurrencyCode, locale)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-ink">
              <dt>{t.checkout.total}</dt>
              <dd>{formatPrice(order.total, order.currency as CurrencyCode, locale)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Order timeline (Phase 7 tracking) */}
      {order.events ? (
        <div className="mt-6 rounded-xl border border-border bg-surface p-5">
          <p className="mb-3 text-[11px] font-medium tracking-wider text-muted uppercase">
            {tc.timeline}
          </p>
          {order.events.length === 0 ? (
            <p className="text-sm text-muted">{tc.noEvents}</p>
          ) : (
            <ol className="space-y-3">
              {order.events.map((ev) => (
                <li key={ev.id} className="flex gap-3">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-gold" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      {(STATUS_LABEL[ev.status as keyof typeof STATUS_LABEL] ?? {
                        en: ev.status,
                        ar: ev.status,
                      })[locale]}
                    </p>
                    {ev.note ? (
                      <p className="text-xs text-muted">{ev.note}</p>
                    ) : null}
                    <p className="text-xs text-faint">
                      {new Date(ev.createdAt).toLocaleString(locale)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      ) : null}

      {/* Actions */}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {pending && (
          <Link
            href="/checkout"
            className="rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface"
          >
            {tc.backToCheckout}
          </Link>
        )}
        {backHref && (
          <Link
            href={backHref}
            className="rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-background hover:bg-gold/90"
          >
            {t.account.nav.orders}
          </Link>
        )}
        <Link
          href="/shop"
          className="rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-black dark:bg-gold dark:text-background dark:hover:bg-gold/90"
        >
          {tc.continueShopping}
        </Link>
      </div>
    </div>
  );
}

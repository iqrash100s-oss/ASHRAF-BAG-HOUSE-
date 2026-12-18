"use client";

/* Admin order detail — items, address, payment, timeline + workflow
 * actions (server validates transitions; stock restores on cancel). */
import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { formatPrice } from "@/lib/format";
import {
  PAYMENT_LABEL,
  STATUS_BADGE,
  STATUS_LABEL,
  TRANSITIONS,
} from "@/lib/orderStatus";

export interface AdminOrderDetail {
  orderNumber: string;
  status: string;
  createdAt: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  currency: string;
  customerName: string;
  email: string;
  phone: string;
  note: string | null;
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
    sku: string;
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
    transactionId: string | null;
    maskedCard: string | null;
    amount: number;
  } | null;
  events: { id: string; status: string; note: string; createdAt: string }[];
}

const TRANSITION_LABEL_KEY: Record<string, string> = {
  CONFIRMED: "tConfirmed",
  PROCESSING: "tProcessing",
  SHIPPED: "tShipped",
  DELIVERED: "tDelivered",
  CANCELLED: "tCancelled",
  REFUNDED: "tRefunded",
};

export function OrderDetailView({ order }: { order: AdminOrderDetail }) {
  const { t, locale } = useSettings();
  const o = t.admin.orders;
  const router = useRouter();
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const available = TRANSITIONS[order.status] ?? [];
  const fmtDate = (iso: string) =>
    new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-nu-latn" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));

  function transitionTo(to: string) {
    if (to === "CANCELLED" && !window.confirm(o.confirmCancel)) return;
    if (to === "REFUNDED" && !window.confirm(o.confirmRefund)) return;
    setError(null);
    setMessage(null);

    startTransition(async () => {
      try {
        const res = await fetch(
          `/api/admin/orders/${order.orderNumber}/status`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: to, note: note.trim() || undefined }),
          },
        );
        const data: { error?: string; status?: string } = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(
            data.error === "invalid_transition" ? o.errTransition : o.errGeneric,
          );
          return;
        }
        setMessage(o.updated);
        setNote("");
        router.refresh();
      } catch {
        setError(o.errGeneric);
      }
    });
  }

  const infoCard = (title: string, body: React.ReactNode) => (
    <section className="rounded-3xl border border-line bg-surface p-5">
      <h2 className="mb-3 text-xs font-semibold tracking-wider text-muted uppercase">
        {title}
      </h2>
      {body}
    </section>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="rounded-full border border-line p-2 text-muted transition hover:text-foreground"
            aria-label={o.back}
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="font-display text-2xl font-medium">{order.orderNumber}</h1>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              STATUS_BADGE[order.status] ?? "bg-surface-2 text-muted"
            }`}
          >
            {STATUS_LABEL[order.status]?.[locale === "ar" ? "ar" : "en"] ?? order.status}
          </span>
        </div>
        <span className="text-sm text-muted">{fmtDate(order.createdAt)}</span>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="rounded-2xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm font-medium text-green-700">
          {message}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          {/* Items */}
          <section className="rounded-3xl border border-line bg-surface">
            <h2 className="border-b border-line px-5 py-4 font-display text-lg font-medium">
              {o.items}
            </h2>
            <ul className="divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2">
                    <Image
                      src={item.image ?? "/images/placeholder-bag.svg"}
                      alt={item.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted">
                      {item.sku}
                      {[item.color, item.size].some(Boolean)
                        ? ` · ${[item.color, item.size].filter(Boolean).join(" · ")}`
                        : ""}
                      {" ×"}
                      {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {formatPrice(item.total, order.currency as "SAR", locale)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 border-t border-line px-5 py-4 text-sm">
              <div className="flex justify-between text-muted">
                <dt>{t.checkout.subtotal}</dt>
                <dd>{formatPrice(order.subtotal, order.currency as "SAR", locale)}</dd>
              </div>
              <div className="flex justify-between text-muted">
                <dt>{t.checkout.shipping}</dt>
                <dd>
                  {order.shippingCost === 0
                    ? t.checkout.free
                    : formatPrice(order.shippingCost, order.currency as "SAR", locale)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 font-semibold">
                <dt>{t.checkout.total}</dt>
                <dd>{formatPrice(order.total, order.currency as "SAR", locale)}</dd>
              </div>
            </dl>
          </section>

          {/* Timeline */}
          {infoCard(
            o.timeline,
            <ol className="space-y-3">
              {order.events.map((e) => (
                <li key={e.id} className="flex gap-3 text-sm">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-gold" />
                  <div>
                    <p className="font-medium">
                      {STATUS_LABEL[e.status]?.[locale === "ar" ? "ar" : "en"] ?? e.status}
                      <span className="ms-2 font-normal text-muted">
                        {fmtDate(e.createdAt)}
                      </span>
                    </p>
                    {e.note && <p className="text-xs text-muted">{e.note}</p>}
                  </div>
                </li>
              ))}
              {order.events.length === 0 && (
                <li className="text-sm text-muted">{o.noEvents}</li>
              )}
            </ol>,
          )}
        </div>

        <div className="space-y-5">
          {/* Customer + shipping */}
          {infoCard(
            o.shippingTo,
            <div className="space-y-1 text-sm">
              <p className="font-medium">{order.customerName}</p>
              <p className="text-muted">{order.email}</p>
              <p className="text-muted">{order.phone}</p>
              <p className="pt-2 text-muted">
                {[order.shipping.line1, order.shipping.line2, order.shipping.city,
                  order.shipping.region, order.shipping.postal]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <p className="text-muted">{order.shipping.country}</p>
              {order.note && (
                <p className="mt-2 rounded-xl bg-surface-2 px-3 py-2 text-xs">
                  “{order.note}”
                </p>
              )}
            </div>,
          )}

          {/* Payment */}
          {infoCard(
            o.paymentDetails,
            order.payment ? (
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">
                    {PAYMENT_LABEL[order.payment.method]?.[
                      locale === "ar" ? "ar" : "en"
                    ] ?? order.payment.method}
                  </span>
                  <span className="font-medium">
                    {formatPrice(order.payment.amount, order.currency as "SAR", locale)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Status</span>
                  <span className="font-medium">{order.payment.status}</span>
                </div>
                {order.payment.gateway && (
                  <div className="flex justify-between">
                    <span className="text-muted">Gateway</span>
                    <span className="font-medium">
                      {order.payment.gateway}
                      {order.payment.maskedCard ? ` · ${order.payment.maskedCard}` : ""}
                    </span>
                  </div>
                )}
                {order.payment.transactionId && (
                  <p className="truncate text-xs text-muted" title={order.payment.transactionId}>
                    {order.payment.transactionId}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted">—</p>
            ),
          )}

          {/* Workflow actions */}
          {infoCard(
            o.actions,
            <div className="space-y-3">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                placeholder={o.transitionNote}
                className="w-full rounded-xl border border-line bg-background px-3 py-2 text-sm focus:border-gold focus:outline-none"
              />
              <div className="flex flex-col gap-2">
                {available.map((to) => (
                  <button
                    key={to}
                    type="button"
                    disabled={isPending}
                    onClick={() => transitionTo(to)}
                    className={[
                      "rounded-full px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60",
                      to === "CANCELLED" || to === "REFUNDED"
                        ? "border border-red-300 text-red-600 hover:bg-red-500/10"
                        : "bg-gold text-gold-ink hover:bg-gold-hover",
                    ].join(" ")}
                  >
                    {isPending
                      ? o.updating
                      : o[TRANSITION_LABEL_KEY[to] as keyof typeof o] ?? to}
                  </button>
                ))}
                {available.length === 0 && (
                  <p className="flex items-center gap-2 text-xs text-muted">
                    <Clock className="h-3.5 w-3.5" />
                    {STATUS_LABEL[order.status]?.[locale === "ar" ? "ar" : "en"]}
                  </p>
                )}
              </div>
            </div>,
          )}
        </div>
      </div>
    </div>
  );
}

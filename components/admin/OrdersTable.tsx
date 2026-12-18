"use client";

/* Admin orders table — URL-driven search + status filter + pagination. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { formatPrice } from "@/lib/format";
import { PAYMENT_LABEL, STATUS_BADGE, STATUS_LABEL } from "@/lib/orderStatus";

export interface OrderListRow {
  orderNumber: string;
  status: string;
  total: number;
  currency: string;
  customerName: string;
  email: string;
  createdAt: string; // ISO
  paymentMethod: string | null;
}

interface Props {
  rows: OrderListRow[];
  total: number;
  page: number;
  pageSize: number;
  q: string;
  status: string;
}

const STATUS_FILTERS = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

export function OrdersTable({ rows, total, page, pageSize, q, status }: Props) {
  const { t, locale } = useSettings();
  const o = t.admin.orders;
  const router = useRouter();
  const [search, setSearch] = useState(q);
  const [isPending, startTransition] = useTransition();

  useEffect(() => setSearch(q), [q]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function push(params: Record<string, string | undefined>) {
    const url = new URL(window.location.href);
    for (const [k, v] of Object.entries(params)) {
      if (v === undefined || v === "") url.searchParams.delete(k);
      else url.searchParams.set(k, v);
    }
    startTransition(() => router.push(url.pathname + url.search));
  }

  const fmtDate = (iso: string) =>
    new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-nu-latn" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-medium">{o.title}</h1>

      <div className="flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            push({ q: search.trim() || undefined, page: undefined });
          }}
          className="relative"
        >
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={o.search}
            className="h-10 w-64 rounded-full border border-line bg-background ps-9 pe-4 text-sm focus:border-gold focus:outline-none"
          />
        </form>
        <div className="flex flex-wrap gap-1 rounded-full border border-line p-1">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => push({ status: s === "ALL" ? undefined : s, page: undefined })}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                status === s
                  ? "bg-ink text-white dark:bg-gold dark:text-background"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {s === "ALL" ? o.all : STATUS_LABEL[s]?.[locale === "ar" ? "ar" : "en"] ?? s}
            </button>
          ))}
        </div>
        {isPending && <span className="text-xs text-muted">…</span>}
      </div>

      <div className="overflow-x-auto rounded-3xl border border-line bg-surface">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-line text-xs tracking-wider text-muted uppercase">
              <th className="px-5 py-3 text-start font-medium">{o.colOrder}</th>
              <th className="px-4 py-3 text-start font-medium">{o.colDate}</th>
              <th className="px-4 py-3 text-start font-medium">{o.colCustomer}</th>
              <th className="px-4 py-3 text-start font-medium">{o.colTotal}</th>
              <th className="px-4 py-3 text-start font-medium">{o.colPayment}</th>
              <th className="px-4 py-3 text-start font-medium">{o.colStatus}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.orderNumber} className="hover:bg-surface-2/60">
                <td className="px-5 py-3">
                  <Link
                    href={`/admin/orders/${row.orderNumber}`}
                    className="font-medium text-gold hover:underline"
                  >
                    {row.orderNumber}
                  </Link>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-muted">{fmtDate(row.createdAt)}</td>
                <td className="px-4 py-3">
                  <p className="font-medium">{row.customerName}</p>
                  <p className="text-xs text-muted">{row.email}</p>
                </td>
                <td className="px-4 py-3 font-semibold whitespace-nowrap">
                  {formatPrice(row.total, row.currency as "SAR", locale)}
                </td>
                <td className="px-4 py-3 text-muted whitespace-nowrap">
                  {row.paymentMethod
                    ? PAYMENT_LABEL[row.paymentMethod]?.[
                        locale === "ar" ? "ar" : "en"
                      ] ?? row.paymentMethod
                    : "—"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      STATUS_BADGE[row.status] ?? "bg-surface-2 text-muted"
                    }`}
                  >
                    {STATUS_LABEL[row.status]?.[locale === "ar" ? "ar" : "en"] ?? row.status}
                  </span>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-sm text-muted">
                  {o.empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => push({ page: String(page - 1) })}
            className="rounded-full border border-line px-4 py-2 text-sm font-medium disabled:opacity-40"
          >
            {o.prev}
          </button>
          <span className="text-sm text-muted">
            {o.pageInfo.replace("{n}", String(page)).replace("{m}", String(totalPages))}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => push({ page: String(page + 1) })}
            className="rounded-full border border-line px-4 py-2 text-sm font-medium disabled:opacity-40"
          >
            {o.next}
          </button>
        </div>
      )}
    </div>
  );
}

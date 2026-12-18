"use client";

/* Admin dashboard — KPIs + recent orders + low stock (labels via i18n). */
import Link from "next/link";
import { useSettings } from "@/context/SettingsProvider";
import { formatPrice } from "@/lib/format";
import { STATUS_BADGE, STATUS_LABEL } from "@/lib/orderStatus";

export interface DashboardData {
  revenue: number;
  orderCount: number;
  pendingCount: number;
  productCount: number;
  lowStockCount: number;
  lowStockProducts: { id: string; name: string; stock: number; sku: string }[];
  recentOrders: {
    orderNumber: string;
    status: string;
    total: number;
    currency: string;
    customerName: string;
    createdAt: string; // ISO
  }[];
}

export function DashboardView({ data }: { data: DashboardData }) {
  const { t, locale } = useSettings();
  const d = t.admin.dashboard;

  const kpis = [
    {
      label: d.revenue,
      value: formatPrice(data.revenue, "SAR", locale),
      hint: d.revenueHint,
    },
    {
      label: d.orders,
      value: String(data.orderCount),
      hint: d.awaiting.replace("{n}", String(data.pendingCount)),
    },
    {
      label: d.products,
      value: String(data.productCount),
      hint: d.lowStockCount.replace("{n}", String(data.lowStockCount)),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-medium">{d.title}</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-3xl border border-line bg-surface p-5">
            <p className="text-xs font-medium tracking-wider text-muted uppercase">
              {kpi.label}
            </p>
            <p className="mt-2 font-display text-2xl font-semibold">{kpi.value}</p>
            <p className="mt-1 text-xs text-muted">{kpi.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="rounded-3xl border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-lg font-medium">{d.recentOrders}</h2>
            <Link href="/admin/orders" className="text-sm font-medium text-gold hover:underline">
              {d.viewAll}
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {data.recentOrders.map((order) => (
              <li key={order.orderNumber}>
                <Link
                  href={`/admin/orders/${order.orderNumber}`}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-surface-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{order.orderNumber}</p>
                    <p className="truncate text-xs text-muted">
                      {order.customerName} ·{" "}
                      {new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-nu-latn" : "en-GB", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(order.createdAt))}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold whitespace-nowrap">
                      {formatPrice(order.total, order.currency as "SAR", locale)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        STATUS_BADGE[order.status] ?? "bg-surface-2 text-muted"
                      }`}
                    >
                      {STATUS_LABEL[order.status]?.[locale === "ar" ? "ar" : "en"] ?? order.status}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
            {data.recentOrders.length === 0 && (
              <li className="px-5 py-8 text-center text-sm text-muted">{d.noOrders}</li>
            )}
          </ul>
        </section>

        <section className="rounded-3xl border border-line bg-surface">
          <div className="border-b border-line px-5 py-4">
            <h2 className="font-display text-lg font-medium">{d.lowStock}</h2>
          </div>
          <ul className="divide-y divide-line">
            {data.lowStockProducts.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="block truncate text-sm font-medium hover:text-gold"
                  >
                    {p.name}
                  </Link>
                  <p className="text-xs text-muted">{p.sku}</p>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    p.stock === 0 ? "text-red-600" : "text-amber-600"
                  }`}
                >
                  {p.stock}
                </span>
              </li>
            ))}
            {data.lowStockProducts.length === 0 && (
              <li className="px-5 py-8 text-center text-sm text-muted">{d.allStocked}</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}

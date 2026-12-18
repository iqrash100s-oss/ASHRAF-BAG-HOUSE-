"use client";

/* Admin products table — URL-driven search/filters + pagination. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Pencil, Plus, Search } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { formatPrice } from "@/lib/format";

export interface ProductRow {
  id: string;
  name: string;
  nameAr: string;
  sku: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  published: boolean;
}

type Filter = "all" | "published" | "draft" | "low";

interface Props {
  rows: ProductRow[];
  total: number;
  page: number;
  pageSize: number;
  q: string;
  filter: Filter;
}

export function ProductsTable({ rows, total, page, pageSize, q, filter }: Props) {
  const { t, locale } = useSettings();
  const p = t.admin.products;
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

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: p.all },
    { id: "published", label: p.publishedFilter },
    { id: "draft", label: p.draftFilter },
    { id: "low", label: p.lowFilter },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-medium">{p.title}</h1>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover"
        >
          <Plus className="h-4 w-4" />
          {p.newProduct}
        </Link>
      </div>

      {/* Controls */}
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
            placeholder={p.search}
            className="h-10 w-64 rounded-full border border-line bg-background ps-9 pe-4 text-sm focus:border-gold focus:outline-none"
          />
        </form>
        <div className="flex gap-1 rounded-full border border-line p-1">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => push({ filter: f.id === "all" ? undefined : f.id, page: undefined })}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === f.id
                  ? "bg-ink text-white dark:bg-gold dark:text-background"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        {isPending && <span className="text-xs text-muted">…</span>}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-3xl border border-line bg-surface">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-line text-start text-xs tracking-wider text-muted uppercase">
              <th className="px-5 py-3 text-start font-medium">{p.product}</th>
              <th className="px-4 py-3 text-start font-medium">{p.price}</th>
              <th className="px-4 py-3 text-start font-medium">{p.stock}</th>
              <th className="px-4 py-3 text-start font-medium">{p.status}</th>
              <th className="px-4 py-3 text-end font-medium">{p.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-surface-2/60">
                <td className="px-5 py-3">
                  <p className="font-medium">{locale === "ar" ? row.nameAr : row.name}</p>
                  <p className="text-xs text-muted">{row.sku}</p>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatPrice(row.discountPrice ?? row.price, "SAR", locale)}
                  {row.discountPrice != null && (
                    <span className="ms-1.5 text-xs text-muted line-through">
                      {formatPrice(row.price, "SAR", locale)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`text-sm font-semibold ${
                      row.stock === 0
                        ? "text-red-600"
                        : row.stock <= 5
                          ? "text-amber-600"
                          : ""
                    }`}
                  >
                    {row.stock}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      row.published
                        ? "bg-green-500/10 text-green-600"
                        : "bg-neutral-500/10 text-neutral-500"
                    }`}
                  >
                    {row.published ? p.published : p.draft}
                  </span>
                </td>
                <td className="px-4 py-3 text-end">
                  <Link
                    href={`/admin/products/${row.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold transition hover:border-gold hover:text-gold"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {p.edit}
                  </Link>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-sm text-muted">
                  {p.empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => push({ page: String(page - 1) })}
            className="rounded-full border border-line px-4 py-2 text-sm font-medium disabled:opacity-40"
          >
            {p.prev}
          </button>
          <span className="text-sm text-muted">
            {p.pageInfo.replace("{n}", String(page)).replace("{m}", String(totalPages))}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => push({ page: String(page + 1) })}
            className="rounded-full border border-line px-4 py-2 text-sm font-medium disabled:opacity-40"
          >
            {p.next}
          </button>
        </div>
      )}
    </div>
  );
}

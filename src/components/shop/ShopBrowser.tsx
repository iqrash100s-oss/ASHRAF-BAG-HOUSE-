"use client";

/* ============================================================
 * Shop browser layout: filters + toolbar + responsive grid.
 * Used by /shop and /shop/[slug]; data comes from the server
 * pages (PostgreSQL via the catalog service).
 * ============================================================ */
import Link from "next/link";
import type { Product } from "@/types";
import { useSettings } from "@/context/SettingsProvider";
import { CATEGORIES } from "@/lib/constants";
import { ProductCard } from "@/components/products/ProductCard";
import { ShopFilters, type ShopOptions } from "./ShopFilters";
import { ShopToolbar } from "./ShopToolbar";
import type { ShopParams } from "@/lib/shop-params";
import { cn } from "@/lib/utils";

interface ShopBrowserProps {
  filters: ShopParams;
  options: ShopOptions;
  products: Product[];
  total: number;
}

export function ShopBrowser({ filters, options, products, total }: ShopBrowserProps) {
  const { t, locale } = useSettings();
  const activeCategory = filters.category
    ? CATEGORIES.find((c) => c.slug === filters.category)
    : null;
  const heading = activeCategory
    ? locale === "ar"
      ? activeCategory.nameAr
      : activeCategory.name
    : t.shop.title;

  return (
    <div className="flex flex-col gap-7">
      {/* Breadcrumb + page heading */}
      <div>
        <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-xs text-muted">
          <Link href="/" className="transition hover:text-gold">
            {t.shop.breadcrumbHome}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/shop" className="transition hover:text-gold">
            {t.shop.title}
          </Link>
          {activeCategory && (
            <>
              <span aria-hidden="true">/</span>
              <span className="text-foreground">{heading}</span>
            </>
          )}
        </nav>
        <h1 className="font-display text-3xl font-medium tracking-tight text-foreground md:text-4xl">
          {heading}
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <ShopFilters filters={filters} options={options} />

        <div className="flex min-w-0 flex-col gap-6">
          <ShopToolbar filters={filters} total={total} />

          {products.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-line bg-surface px-6 py-16 text-center">
              <p className="font-display text-xl font-medium">{t.shop.noResults}</p>
              <p className="max-w-sm text-sm text-muted">{t.shop.noResultsHint}</p>
              <Link
                href="/shop"
                className="mt-1 inline-flex rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover"
              >
                {t.shop.clearAll}
              </Link>
            </div>
          ) : (
            <div
              key={JSON.stringify(filters)}
              className={cn(
                "grid grid-cols-2 gap-x-4 gap-y-9 animate-fade-in md:grid-cols-3 xl:grid-cols-4",
                "gap-x-5",
              )}
            >
              {products.map((product, i) => (
                <ProductCard key={product.id} product={product} priority={i < 4} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

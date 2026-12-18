"use client";

/* Full search results page content (localized). */
import Link from "next/link";
import type { Product } from "@/types";
import { useSettings } from "@/context/SettingsProvider";
import { ProductCard } from "@/components/products/ProductCard";

interface SearchResultsProps {
  q: string;
  products: Product[];
}

export function SearchResults({ q, products }: SearchResultsProps) {
  const { t } = useSettings();

  if (!q) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-line bg-surface px-6 py-16 text-center">
        <p className="font-display text-xl font-medium">{t.search.results}</p>
        <p className="text-sm text-muted">{t.search.noResultsHint}</p>
        <Link
          href="/shop"
          className="mt-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover"
        >
          {t.shop.title}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight md:text-4xl">
          {t.search.resultsFor.replace("{q}", q)}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {t.search.found.replace("{n}", String(products.length))}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-line bg-surface px-6 py-16 text-center">
          <p className="font-display text-xl font-medium">
            {t.search.empty.replace("{q}", q)}
          </p>
          <p className="max-w-sm text-sm text-muted">{t.search.emptyHint}</p>
          <Link
            href="/shop"
            className="mt-2 rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover"
          >
            {t.shop.title}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3 xl:grid-cols-4">
          {products.map((product, i) => (
            <ProductCard key={product.id} product={product} priority={i < 4} />
          ))}
        </div>
      )}
    </div>
  );
}

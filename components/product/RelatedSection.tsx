"use client";

/* Related products section for the product detail page. */
import Link from "next/link";
import type { Product } from "@/types";
import { useSettings } from "@/context/SettingsProvider";
import { ProductCard } from "@/components/products/ProductCard";

interface RelatedSectionProps {
  products: Product[];
  categorySlug: string | null;
}

export function RelatedSection({ products, categorySlug }: RelatedSectionProps) {
  const { t } = useSettings();
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="related-heading" className="mt-16">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 id="related-heading" className="font-display text-2xl font-medium">
          {t.productPage.relatedTitle}
        </h2>
        {categorySlug && (
          <Link
            href={`/shop/${categorySlug}`}
            className="text-sm font-medium text-gold transition hover:underline"
          >
            {t.shop.allProducts}
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3 xl:grid-cols-4">
        {products.map((p, i) => (
          <ProductCard key={p.id} product={p} priority={i < 4} />
        ))}
      </div>
    </section>
  );
}

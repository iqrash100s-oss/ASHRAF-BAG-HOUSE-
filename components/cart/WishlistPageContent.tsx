"use client";

/* Full wishlist page — resolves saved ids to products via /api/products. */
import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import type { Product } from "@/types";
import { useCart } from "@/context/CartProvider";
import { useSettings } from "@/context/SettingsProvider";
import { ProductCard } from "@/components/products/ProductCard";

export function WishlistPageContent() {
  const { wishlistIds } = useCart();
  const { t } = useSettings();
  const [items, setItems] = useState<Product[] | null>(null);

  // Resolve ids → products whenever the wishlist changes.
  useEffect(() => {
    if (wishlistIds.length === 0) {
      setItems([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/products?ids=${wishlistIds.join(",")}`);
        const data = (await res.json()) as { items?: Product[] };
        if (!cancelled) setItems(data.items ?? []);
      } catch {
        if (!cancelled) setItems([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [wishlistIds]);

  if (items === null) {
    return (
      <div className="flex flex-col gap-8">
        <div className="skeleton h-10 w-48 rounded-full" />
        <div className="grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-3">
              <div className="skeleton aspect-square rounded-3xl" />
              <div className="skeleton h-4 w-3/4 rounded-full" />
              <div className="skeleton h-4 w-1/2 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-line bg-surface px-6 py-20 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-2">
          <Heart className="h-7 w-7 text-muted-2" />
        </span>
        <h1 className="font-display text-2xl font-medium">{t.wishlist.empty}</h1>
        <p className="text-sm text-muted">{t.wishlist.emptyHint}</p>
        <Link
          href="/shop"
          className="mt-3 rounded-full bg-gold px-7 py-3 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover"
        >
          {t.cart.cta}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-medium tracking-tight md:text-4xl">
          {t.wishlistPage.title}
        </h1>
        <span className="text-sm text-muted">
          {items.length === 1
            ? t.wishlist.savedOne
            : t.wishlist.savedMany.replace("{n}", String(items.length))}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3 xl:grid-cols-4">
        {items.map((product, i) => (
          <ProductCard key={product.id} product={product} priority={i < 4} />
        ))}
      </div>

      <div className="flex justify-center">
        <Link
          href="/shop"
          className="rounded-full border border-line px-7 py-3 text-sm font-semibold text-foreground transition hover:border-gold/60 hover:text-gold"
        >
          {t.cart.continue}
        </Link>
      </div>
    </div>
  );
}

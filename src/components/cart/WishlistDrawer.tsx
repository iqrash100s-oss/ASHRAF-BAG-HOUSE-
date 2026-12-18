"use client";

/* Wishlist side sheet — PHASE 2: resolves saved ids to full
 * products via GET /api/products when opened. */
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Product } from "@/types";
import { useCart } from "@/context/CartProvider";
import { useSettings } from "@/context/SettingsProvider";
import { formatPrice } from "@/lib/format";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { scrollToSection } from "@/lib/utils";

interface WishlistDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function WishlistDrawer({ open, onClose }: WishlistDrawerProps) {
  const { wishlistIds, removeWishlist, addItem } = useCart();
  const { t, locale, currency } = useSettings();
  const [items, setItems] = useState<Product[] | null>(null);

  useEffect(() => {
    if (!open) return;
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
  }, [open, wishlistIds]);

  return (
    <Drawer open={open} onClose={onClose} title={t.wishlist.title}>
      {items === null ? (
        <div className="space-y-4 px-5 py-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-3.5">
              <div className="skeleton h-24 w-20 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="skeleton h-4 w-3/4 rounded-full" />
                <div className="skeleton h-4 w-1/2 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-2">
            <Heart className="h-7 w-7 text-muted-2" />
          </span>
          <h3 className="font-display text-xl font-medium">{t.wishlist.empty}</h3>
          <p className="text-sm text-muted">{t.wishlist.emptyHint}</p>
          <Button
            variant="primary"
            className="mt-2"
            onClick={() => {
              onClose();
              window.setTimeout(() => scrollToSection("categories"), 250);
            }}
          >
            {t.cart.cta}
          </Button>
        </div>
      ) : (
        <>
        <ul className="divide-y divide-line px-5">
          {items.map((product) => (
            <li key={product.id} className="flex gap-3.5 py-4">
              <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-2">
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-medium text-foreground">
                    {locale === "ar" ? product.nameAr : product.name}
                  </p>
                  <button
                    type="button"
                    aria-label={t.wishlist.remove}
                    onClick={() => removeWishlist(product.id)}
                    className="shrink-0 text-muted-2 transition hover:text-red-500"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1 text-sm font-semibold text-foreground">
                  {formatPrice(product.discountPrice ?? product.price, currency, locale)}
                </p>
                <div className="mt-auto flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="surface"
                    disabled={product.stock <= 0}
                    onClick={() => {
                      addItem(product);
                      removeWishlist(product.id);
                    }}
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {t.wishlist.moveToCart}
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="border-t border-line px-5 py-4">
          <Link
            href="/wishlist"
            onClick={onClose}
            className="flex w-full items-center justify-center rounded-full border border-line px-6 py-3 text-sm font-semibold text-foreground transition hover:border-gold/60 hover:text-gold"
          >
            {t.wishlistPage.viewWishlist}
          </Link>
        </div>
        </>
      )}
    </Drawer>
  );
}

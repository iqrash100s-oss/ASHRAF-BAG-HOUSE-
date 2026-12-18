"use client";

/* ============================================================
 * ProductCard — used by every homepage rail and grid.
 * Fully functional in Phase 1: add-to-cart, wishlist, quick view.
 * ============================================================ */
import Image from "next/image";
import { Heart, Check, Eye } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { Product } from "@/types";
import { cn } from "@/lib/utils";
import { discountPercent } from "@/lib/format";
import { useSettings } from "@/context/SettingsProvider";
import { useCart } from "@/context/CartProvider";
import { useUI } from "@/context/UIProvider";
import { Price } from "@/components/ui/Price";
import { Rating } from "@/components/ui/Rating";

interface ProductCardProps {
  product: Product;
  /** Prioritize image loading (above-the-fold cards). */
  priority?: boolean;
  className?: string;
}

export function ProductCard({ product, priority, className }: ProductCardProps) {
  const { t, locale } = useSettings();
  const { addItem, isWished, toggleWishlist } = useCart();
  const { openQuickView } = useUI();
  const [added, setAdded] = useState(false);

  const name = locale === "ar" ? product.nameAr : product.name;
  const percent = discountPercent(product.price, product.discountPrice);
  const wished = isWished(product.id);
  const outOfStock = product.stock <= 0;
  const needsSizeChoice = (product.sizes?.length ?? 0) > 1;

  const handleAdd = () => {
    if (outOfStock) return;
    if (needsSizeChoice) {
      openQuickView(product);
      return;
    }
    addItem(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  const badges: ReactNode[] = [];
  if (percent) {
    badges.push(
      <span key="sale" className="rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold tracking-wide text-gold-ink uppercase">
        {t.common.savePercent.replace("{n}", String(percent))}
      </span>,
    );
  }
  if (product.isNew) {
    badges.push(
      <span key="new" className="rounded-full bg-foreground px-2.5 py-1 text-[11px] font-bold tracking-wide text-background uppercase">
        {t.common.new}
      </span>,
    );
  }
  if (!badges.length && product.bestSeller) {
    badges.push(
      <span key="best" className="rounded-full border border-gold/60 bg-background/90 px-2.5 py-1 text-[11px] font-bold tracking-wide text-gold uppercase backdrop-blur">
        {t.common.bestSeller}
      </span>,
    );
  }

  return (
    <article className={cn("group flex flex-col", className)}>
      {/* Image */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface-2">
        <button
          type="button"
          onClick={() => openQuickView(product)}
          aria-label={`${t.common.quickView}: ${name}`}
          className="absolute inset-0 z-0 cursor-pointer"
        >
          <Image
            src={product.images[0]}
            alt={name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
          />
        </button>

        {/* Badges */}
        {badges.length > 0 && (
          <div className="pointer-events-none absolute start-3 top-3 z-10 flex flex-col items-start gap-1.5">
            {badges}
          </div>
        )}

        {/* Wishlist */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-pressed={wished}
          aria-label={t.header.wishlist}
          className={cn(
            "absolute end-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-background/85 shadow-sm backdrop-blur transition-all duration-200 hover:scale-105",
            wished ? "text-gold" : "text-muted hover:text-foreground",
          )}
        >
          <Heart className={cn("h-4 w-4", wished && "fill-current")} />
        </button>

        {/* Quick view bar (desktop hover) */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 translate-y-[calc(100%+0.75rem)] opacity-0 transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            onClick={() => openQuickView(product)}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-background/95 text-[13px] font-semibold text-foreground shadow-lg backdrop-blur transition hover:bg-foreground hover:text-background"
          >
            <Eye className="h-3.5 w-3.5" />
            {t.common.quickView}
          </button>
        </div>

        {outOfStock && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/70">
            <span className="rounded-full border border-line bg-background px-4 py-1.5 text-xs font-semibold text-muted">
              {t.common.outOfStock}
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="mt-3.5 flex flex-1 flex-col gap-1.5 px-0.5">
        <div className="flex items-center justify-between gap-2">
          <Rating value={product.rating} count={product.reviewCount} />
        </div>
        <h3 className="text-[15px] leading-snug font-medium tracking-tight text-foreground">
          <button
            type="button"
            onClick={() => openQuickView(product)}
            className="text-start transition hover:text-gold"
          >
            {name}
          </button>
        </h3>
        <div className="mt-0.5">
          <Price price={product.price} discountPrice={product.discountPrice} />
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={outOfStock}
          className={cn(
            "mt-2.5 flex h-10 w-full items-center justify-center gap-2 rounded-full border text-[13px] font-semibold transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
            added
              ? "border-transparent bg-gold text-gold-ink"
              : "border-line text-foreground hover:border-foreground hover:bg-foreground hover:text-background",
          )}
        >
          {added ? (
            <>
              <Check className="h-3.5 w-3.5" />
              {t.common.added}
            </>
          ) : outOfStock ? (
            t.common.outOfStock
          ) : (
            t.common.addToCart
          )}
        </button>
      </div>
    </article>
  );
}

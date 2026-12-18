"use client";

/* Purchase panel: price, colour/size options, quantity, stock, SKU, add to cart. */
import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "@/types";
import { useCart } from "@/context/CartProvider";
import { useSettings } from "@/context/SettingsProvider";
import { discountPercent, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ProductPurchaseProps {
  product: Product;
}

export function ProductPurchase({ product }: ProductPurchaseProps) {
  const { addItem } = useCart();
  const { t, locale, currency } = useSettings();
  const sizes = product.sizes ?? [];
  const [color, setColor] = useState(product.colors[0]?.name);
  const [size, setSize] = useState(sizes[0]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const out = product.stock === 0;
  const maxQty = Math.max(1, Math.min(product.stock, 10));
  const price = product.discountPrice ?? product.price;
  const off = discountPercent(product.price, product.discountPrice);

  function handleAdd() {
    addItem(product, { color, size, qty });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div className="flex flex-col gap-5 rounded-3xl border border-line bg-surface p-5 md:p-6">
      {/* Price */}
      <div className="flex flex-wrap items-end gap-3">
        <span className="text-3xl font-semibold tracking-tight text-foreground">
          {formatPrice(price, currency, locale)}
        </span>
        {product.discountPrice && off !== null && (
          <>
            <span className="text-base text-muted-2 line-through">
              {formatPrice(product.price, currency, locale)}
            </span>
            <span className="rounded-full bg-discount px-2 py-0.5 text-xs font-bold text-white">
              −{off}%
            </span>
          </>
        )}
      </div>

      {/* Colours */}
      {product.colors.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-foreground">
            {t.productPage.color}
            {color && <span className="text-muted"> — {color}</span>}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {product.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setColor(c.name)}
                aria-pressed={color === c.name}
                aria-label={c.name}
                className={cn(
                  "h-8 w-8 rounded-full border-2 transition",
                  color === c.name
                    ? "scale-110 border-gold shadow-[0_0_0_2px_rgba(166,124,46,0.25)]"
                    : "border-line hover:border-gold/50",
                )}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Sizes */}
      {sizes.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-foreground">{t.productPage.size}</p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                aria-pressed={size === s}
                className={cn(
                  "min-w-12 rounded-xl border px-3 py-2 text-sm transition",
                  size === s
                    ? "border-gold bg-gold/10 font-semibold text-gold"
                    : "border-line text-foreground hover:border-gold/50",
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stock + SKU */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        <span className={cn("flex items-center gap-1.5 font-medium", out ? "text-destructive" : "text-success")}>
          <span className={cn("h-2 w-2 rounded-full", out ? "bg-destructive" : "bg-success")} aria-hidden />
          {out ? t.productPage.outOfStock : `${t.productPage.inStock} (${product.stock})`}
        </span>
        <span className="text-muted">
          {t.productPage.sku}: <span className="text-foreground/80">{product.sku}</span>
        </span>
      </div>

      {/* Quantity + add to cart */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 rounded-full border border-line p-1">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={out || qty <= 1}
            aria-label="Decrease quantity"
            className="grid h-9 w-9 place-items-center rounded-full text-foreground transition hover:bg-muted disabled:opacity-40"
          >
            <Minus size={15} />
          </button>
          <span className="w-6 text-center text-sm font-semibold" aria-live="polite">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            disabled={out || qty >= maxQty}
            aria-label="Increase quantity"
            className="grid h-9 w-9 place-items-center rounded-full text-foreground transition hover:bg-muted disabled:opacity-40"
          >
            <Plus size={15} />
          </button>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={out}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition",
            out
              ? "cursor-not-allowed bg-muted text-muted-2"
              : "bg-gold text-gold-ink hover:bg-gold-hover active:scale-[0.98]",
          )}
        >
          {added ? (
            <>
              <Check size={16} /> {t.productPage.added}
            </>
          ) : (
            <>
              <ShoppingBag size={16} /> {t.productPage.addToCart}
            </>
          )}
        </button>
      </div>

      <p className="text-xs text-muted">{t.productPage.shippingNote}</p>
    </div>
  );
}

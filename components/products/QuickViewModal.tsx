"use client";

/* ============================================================
 * Quick View modal — global via UIProvider. Opens from product
 * cards, search results and rails. Chooses variant, adds to cart.
 * ============================================================ */
import Image from "next/image";
import { Heart, Check, Truck, RotateCcw, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useUI } from "@/context/UIProvider";
import { useCart } from "@/context/CartProvider";
import { useSettings } from "@/context/SettingsProvider";
import { Modal } from "@/components/ui/Modal";
import { Price } from "@/components/ui/Price";
import { Rating } from "@/components/ui/Rating";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function QuickViewModal() {
  const { quickView: product, closeQuickView } = useUI();
  const { addItem, isWished, toggleWishlist } = useCart();
  const { t, locale } = useSettings();

  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);

  // Reset variant state during render when the opened product changes
  // (React's "adjusting state when props change" pattern).
  const [prevProductId, setPrevProductId] = useState<string | null>(null);
  if (!product && prevProductId !== null) {
    setPrevProductId(null);
  } else if (product && product.id !== prevProductId) {
    setPrevProductId(product.id);
    setColor(product.colors[0]?.name ?? "");
    setSize(product.sizes?.[0] ?? "");
    setQty(1);
    setAdded(false);
    setImageIndex(0);
  }

  if (!product) return null;

  const name = locale === "ar" ? product.nameAr : product.name;
  const description = locale === "ar" ? product.descriptionAr : product.description;
  const categoryName = product.categories[0];
  const outOfStock = product.stock <= 0;
  const wished = isWished(product.id);

  const handleAdd = () => {
    if (outOfStock) return;
    addItem(product, { color: color || undefined, size: size || undefined, qty });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <Modal open={!!product} onClose={closeQuickView} ariaLabel={`${t.quickview.description}: ${name}`}>
      <div className="grid gap-0 md:grid-cols-2">
        {/* Gallery */}
        <div className="relative aspect-square md:aspect-auto md:min-h-[520px]">
          <Image
            src={product.images[imageIndex]}
            alt={name}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="rounded-t-3xl object-cover md:rounded-s-none md:rounded-s-3xl"
            priority
          />
          {product.images.length > 1 && (
            <div className="absolute bottom-3 start-3 flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  aria-label={`Image ${i + 1}`}
                  className={cn(
                    "h-2 w-2 rounded-full transition",
                    i === imageIndex ? "bg-gold" : "bg-background/70",
                  )}
                />
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col gap-4 p-6 md:p-8">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <p className="eyebrow">{categoryName?.replace("-", " ")}</p>
              <h2 className="font-display text-2xl leading-tight font-medium md:text-[28px]">{name}</h2>
            </div>
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              aria-pressed={wished}
              aria-label={t.header.wishlist}
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line transition hover:border-gold",
                wished ? "text-gold" : "text-muted hover:text-foreground",
              )}
            >
              <Heart className={cn("h-4.5 w-4.5", wished && "fill-current")} />
            </button>
          </div>

          <Rating value={product.rating} count={product.reviewCount} size="md" />
          <Price price={product.price} discountPrice={product.discountPrice} size="lg" />

          <p className="text-sm leading-relaxed text-muted">{description}</p>

          {/* Colour */}
          {product.colors.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wide text-foreground uppercase">
                {t.product.chooseColor}
                {color && <span className="ms-1.5 font-normal text-muted">— {color}</span>}
              </p>
              <div className="flex gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColor(c.name)}
                    aria-label={locale === "ar" ? c.nameAr : c.name}
                    aria-pressed={color === c.name}
                    className={cn(
                      "h-8 w-8 rounded-full border-2 transition-all",
                      color === c.name
                        ? "border-gold ring-2 ring-gold/30 ring-offset-2 ring-offset-background"
                        : "border-line hover:border-muted-2",
                    )}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size */}
          {product.sizes && product.sizes.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold tracking-wide text-foreground uppercase">
                {t.product.chooseSize}
                {size && <span className="ms-1.5 font-normal text-muted">— {size}</span>}
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    aria-pressed={size === s}
                    className={cn(
                      "h-9 min-w-11 rounded-full border px-3 text-[13px] font-medium transition",
                      size === s
                        ? "border-foreground bg-foreground text-background"
                        : "border-line text-foreground hover:border-foreground",
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock line */}
          <p className={cn("text-xs font-medium", outOfStock ? "text-red-500" : "text-muted")}>
            {outOfStock
              ? t.common.outOfStock
              : product.stock <= 10
                ? t.product.limitedStock.replace("{n}", String(product.stock))
                : t.common.inStock}
          </p>

          {/* Actions */}
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <QuantityStepper value={qty} onChange={setQty} max={Math.max(1, product.stock)} />
            <Button
              variant="primary"
              size="lg"
              onClick={handleAdd}
              disabled={outOfStock}
              className="h-11 flex-1"
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" />
                  {t.common.added}
                </>
              ) : outOfStock ? (
                t.common.outOfStock
              ) : (
                t.common.addToCart
              )}
            </Button>
          </div>

          {/* Meta */}
          <div className="mt-1 space-y-2 border-t border-line pt-4 text-xs text-muted">
            <p className="flex items-center gap-2">
              <Truck className="h-3.5 w-3.5 text-gold" />
              {t.quickview.freeShipping}
            </p>
            <p className="flex items-center gap-2">
              <RotateCcw className="h-3.5 w-3.5 text-gold" />
              {t.trust.items[1].text}
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-gold" />
              {t.product.sku}: {product.sku}
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
}

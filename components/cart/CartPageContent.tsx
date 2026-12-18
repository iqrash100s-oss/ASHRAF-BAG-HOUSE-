"use client";

/* Full shopping bag page — line editing, summary, cross-sell. */
import Link from "next/link";
import Image from "next/image";
import { Lock, ShoppingBag, Trash2, Truck } from "lucide-react";
import type { Product } from "@/types";
import { useCart, lineId } from "@/context/CartProvider";
import { useSettings } from "@/context/SettingsProvider";
import { formatPrice } from "@/lib/format";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { ProductCard } from "@/components/products/ProductCard";

interface CartPageContentProps {
  suggestions: Product[];
}

export function CartPageContent({ suggestions }: CartPageContentProps) {
  const {
    items,
    setQty,
    removeItem,
    clearCart,
    count,
    subtotal,
    freeShippingRemaining,
    freeShippingThreshold,
  } = useCart();
  const { t, locale, currency } = useSettings();

  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);
  const shippingFree = freeShippingRemaining === 0;

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-line bg-surface px-6 py-20 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-2">
          <ShoppingBag className="h-7 w-7 text-muted-2" />
        </span>
        <h1 className="font-display text-2xl font-medium">{t.cart.empty}</h1>
        <p className="text-sm text-muted">{t.cart.emptyHint}</p>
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
      {/* Heading */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-medium tracking-tight md:text-4xl">
          {t.cartPage.title}
        </h1>
        <span className="text-sm text-muted">
          {count === 1 ? t.cart.itemOne : t.cart.itemMany.replace("{n}", String(count))}
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-10">
        {/* Lines */}
        <div className="flex flex-col gap-4">
          <ul className="divide-y divide-line rounded-3xl border border-line bg-surface">
            {items.map((item) => {
              const id = lineId(item);
              return (
                <li key={id} className="flex gap-4 p-4 sm:p-5">
                  <Link
                    href={`/product/${item.slug}`}
                    className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-2 sm:h-28 sm:w-24"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.slug}`}
                        className="truncate text-sm font-medium text-foreground transition hover:text-gold sm:text-base"
                      >
                        {locale === "ar" ? item.nameAr : item.name}
                      </Link>
                      <button
                        type="button"
                        aria-label={t.cart.remove}
                        onClick={() => removeItem(id)}
                        className="shrink-0 text-muted-2 transition hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {(item.color || item.size) && (
                      <p className="mt-1 text-xs text-muted">
                        {[item.color, item.size].filter(Boolean).join(" · ")}
                      </p>
                    )}

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="text-sm font-semibold text-foreground">
                        {formatPrice(item.price, currency, locale)}
                      </span>
                      {item.qty >= item.maxQty && (
                        <span className="text-xs text-muted-2">
                          {t.productPage.inStock} ({item.maxQty})
                        </span>
                      )}
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                      <QuantityStepper
                        value={item.qty}
                        onChange={(qty) => setQty(id, qty)}
                        max={item.maxQty}
                        className="h-9"
                      />
                      <span className="text-sm font-semibold text-foreground">
                        {formatPrice(item.price * item.qty, currency, locale)}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/shop"
              className="text-sm font-medium text-gold transition hover:underline"
            >
              ← {t.cart.continue}
            </Link>
            <button
              type="button"
              onClick={clearCart}
              className="text-sm text-muted-2 transition hover:text-red-500"
            >
              {t.cartPage.clear}
            </button>
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
            {/* Free-shipping progress */}
            <div className="mb-5">
              <div className="mb-2 flex items-center gap-2 text-xs font-medium">
                <Truck className="h-3.5 w-3.5 text-gold" />
                {shippingFree ? (
                  <span className="text-gold">{t.cart.unlocked}</span>
                ) : (
                  <span className="text-muted">
                    {t.cart.progress.replace(
                      "{amount}",
                      formatPrice(freeShippingRemaining, currency, locale),
                    )}
                  </span>
                )}
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div
                  className="h-full rounded-full bg-gold transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex items-baseline justify-between">
                <dt className="text-muted">{t.cart.subtotal}</dt>
                <dd className="font-medium text-foreground">
                  {formatPrice(subtotal, currency, locale)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-muted">{t.cartPage.shipping}</dt>
                <dd className={shippingFree ? "font-medium text-gold" : "text-foreground/80"}>
                  {shippingFree ? t.cartPage.free : t.cartPage.shippingAtCheckout}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <dt className="font-medium text-foreground">{t.cartPage.total}</dt>
                <dd className="font-display text-xl font-semibold text-foreground">
                  {formatPrice(subtotal, currency, locale)}
                </dd>
              </div>
            </dl>

            <p className="mt-3 text-xs leading-relaxed text-muted-2">{t.cartPage.summaryNote}</p>

            {/* Phase5: checkout handler exists — CTA goes live */}
            <Link
              href="/checkout"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-black focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 dark:bg-gold dark:text-background dark:hover:bg-gold/90"
            >
              <Lock className="h-4 w-4" />
              {t.checkout.title}
            </Link>
            <Link
              href="/shop"
              className="mt-3 flex w-full items-center justify-center rounded-full border border-line px-6 py-3 text-sm font-medium transition hover:bg-surface-2"
            >
              {t.cart.continue}
            </Link>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-surface-2 px-4 py-3 text-xs text-muted">
            <Truck className="h-4 w-4 shrink-0 text-gold" />
            {t.cartPage.freeShipNote.replace(
              "{amount}",
              formatPrice(freeShippingThreshold, currency, locale),
            )}
          </div>
        </aside>
      </div>

      {/* Cross-sell */}
      {suggestions.length > 0 && (
        <section aria-labelledby="cart-suggestions" className="mt-4">
          <h2
            id="cart-suggestions"
            className="mb-6 font-display text-2xl font-medium tracking-tight"
          >
            {t.cartPage.youMayLike}
          </h2>
          <div className="grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3 xl:grid-cols-4">
            {suggestions.map((product, i) => (
              <ProductCard key={product.id} product={product} priority={i < 4} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

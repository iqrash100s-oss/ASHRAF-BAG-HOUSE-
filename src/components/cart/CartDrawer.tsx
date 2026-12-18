"use client";

/* Shopping bag side sheet — add/remove/qty/subtotal all live. */
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Trash2, Truck } from "lucide-react";
import { useCart, lineId } from "@/context/CartProvider";
import { useSettings } from "@/context/SettingsProvider";
import { formatPrice } from "@/lib/format";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { scrollToSection } from "@/lib/utils";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, removeItem, setQty, count, subtotal, freeShippingRemaining, freeShippingThreshold } = useCart();
  const { t, locale, currency } = useSettings();

  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <Drawer open={open} onClose={onClose} title={`${t.cart.title} (${count})`}>
      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-2">
            <ShoppingBag className="h-7 w-7 text-muted-2" />
          </span>
          <h3 className="font-display text-xl font-medium">{t.cart.empty}</h3>
          <p className="text-sm text-muted">{t.cart.emptyHint}</p>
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
        <div className="flex h-full flex-col">
          {/* Free-shipping progress */}
          <div className="border-b border-line px-5 py-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-medium">
              <Truck className="h-3.5 w-3.5 text-gold" />
              {freeShippingRemaining > 0 ? (
                <span className="text-muted">
                  {t.cart.progress.replace(
                    "{amount}",
                    formatPrice(freeShippingRemaining, currency, locale),
                  )}
                </span>
              ) : (
                <span className="text-gold">{t.cart.unlocked}</span>
              )}
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div
                className="h-full rounded-full bg-gold transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Lines */}
          <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
            {items.map((item) => {
              const id = lineId(item);
              return (
                <li key={id} className="flex gap-3.5 py-4">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-2">
                    <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-medium text-foreground">
                        {locale === "ar" ? item.nameAr : item.name}
                      </p>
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
                      <p className="mt-0.5 text-xs text-muted">
                        {[item.color, item.size].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {formatPrice(item.price, currency, locale)}
                    </p>
                    <div className="mt-auto pt-2">
                      <QuantityStepper
                        value={item.qty}
                        onChange={(qty) => setQty(id, qty)}
                        max={item.maxQty}
                        className="h-9"
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Footer */}
          <div className="border-t border-line px-5 py-4">
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-sm text-muted">{t.cart.subtotal}</span>
              <span className="font-display text-xl font-semibold">
                {formatPrice(subtotal, currency, locale)}
              </span>
            </div>
            <Link
              href="/cart"
              onClick={onClose}
              className="mb-2 flex w-full items-center justify-center rounded-full bg-gold px-6 py-3 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover"
            >
              {t.cartPage.viewCart}
            </Link>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => {
                onClose();
                window.setTimeout(() => scrollToSection("categories"), 250);
              }}
            >
              {t.cart.continue}
            </Button>
          </div>
        </div>
      )}
    </Drawer>
  );
}

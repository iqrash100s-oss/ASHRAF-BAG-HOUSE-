"use client";

/* ============================================================
 * Filter sidebar (desktop) + drawer (mobile). Every change
 * patches the URL → the server page re-queries PostgreSQL.
 * Category entries are real links to /shop/[slug] (SEO).
 * ============================================================ */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import { useSettings } from "@/context/SettingsProvider";
import { CATEGORIES } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { patchShopParams, type ShopParams } from "@/lib/shop-params";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export interface ShopOptions {
  counts: Record<string, number>;
  brands: string[];
  colors: { name: string; hex: string }[];
  bounds: { min: number; max: number };
}

interface ShopFiltersProps {
  filters: ShopParams;
  options: ShopOptions;
}

export function ShopFilters({ filters, options }: ShopFiltersProps) {
  const { t, locale, currency } = useSettings();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [minInput, setMinInput] = useState<string>(
    filters.min != null ? String(Math.round(filters.min / 100)) : "",
  );
  const [maxInput, setMaxInput] = useState<string>(
    filters.max != null ? String(Math.round(filters.max / 100)) : "",
  );

  const navigate = (patch: Partial<ShopParams>) => {
    router.push(patchShopParams(filters, patch));
  };

  const toggleIn = (list: string[], value: string): string[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const applyPrice = () => {
    const min = minInput ? Math.round(Number(minInput) * 100) : undefined;
    const max = maxInput ? Math.round(Number(maxInput) * 100) : undefined;
    navigate({
      min: Number.isFinite(min as number) ? min : undefined,
      max: Number.isFinite(max as number) ? max : undefined,
    });
    setOpen(false);
  };

  const clearAll = () => {
    router.push(filters.q ? `/shop?q=${encodeURIComponent(filters.q)}` : "/shop");
    setMinInput("");
    setMaxInput("");
    setOpen(false);
  };

  const groups = (
    <div className="flex flex-col gap-7">
      {/* Category — real links */}
      <fieldset>
        <legend className="mb-3 text-xs font-bold tracking-[0.18em] text-foreground uppercase">
          {t.shop.category}
        </legend>
        <ul className="space-y-1.5">
          <li>
            <Link
              href="/shop"
              className={cn(
                "flex items-center justify-between rounded-lg px-2 py-1.5 text-sm transition",
                !filters.category
                  ? "bg-gold/12 font-semibold text-gold"
                  : "text-muted hover:bg-surface-2 hover:text-foreground",
              )}
            >
              {t.shop.allProducts}
            </Link>
          </li>
          {CATEGORIES.map((cat) => (
            <li key={cat.slug}>
              <Link
                href={`/shop/${cat.slug}`}
                className={cn(
                  "flex items-center justify-between rounded-lg px-2 py-1.5 text-sm transition",
                  filters.category === cat.slug
                    ? "bg-gold/12 font-semibold text-gold"
                    : "text-muted hover:bg-surface-2 hover:text-foreground",
                )}
              >
                <span>{locale === "ar" ? cat.nameAr : cat.name}</span>
                <span className="text-xs text-muted-2">
                  {options.counts[cat.slug] ?? 0}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </fieldset>

      {/* Price */}
      <fieldset>
        <legend className="mb-3 text-xs font-bold tracking-[0.18em] text-foreground uppercase">
          {t.shop.priceRange}
        </legend>
        <p className="mb-2 text-xs text-muted">
          {formatPrice(options.bounds.min, currency, locale)} —{" "}
          {formatPrice(options.bounds.max, currency, locale)}
        </p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder={t.shop.min}
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyPrice()}
            className="h-9 w-full min-w-0 rounded-lg border border-line bg-background px-2.5 text-sm focus:border-gold focus:outline-none"
          />
          <span className="text-muted-2">–</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder={t.shop.max}
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyPrice()}
            className="h-9 w-full min-w-0 rounded-lg border border-line bg-background px-2.5 text-sm focus:border-gold focus:outline-none"
          />
        </div>
        <Button size="sm" variant="surface" className="mt-2.5 w-full" onClick={applyPrice}>
          {t.shop.apply}
        </Button>
      </fieldset>

      {/* Brand */}
      {options.brands.length > 0 && (
        <fieldset>
          <legend className="mb-3 text-xs font-bold tracking-[0.18em] text-foreground uppercase">
            {t.shop.brand}
          </legend>
          <ul className="space-y-2">
            {options.brands.map((brand) => (
              <li key={brand}>
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted transition hover:text-foreground">
                  <input
                    type="checkbox"
                    checked={filters.brands.includes(brand)}
                    onChange={() => navigate({ brands: toggleIn(filters.brands, brand) })}
                    className="h-4 w-4 shrink-0 accent-[var(--gold)]"
                  />
                  {brand}
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      )}

      {/* Colour */}
      {options.colors.length > 0 && (
        <fieldset>
          <legend className="mb-3 text-xs font-bold tracking-[0.18em] text-foreground uppercase">
            {t.shop.color}
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {options.colors.map((c) => {
              const active = filters.colors.includes(c.name);
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => navigate({ colors: toggleIn(filters.colors, c.name) })}
                  aria-pressed={active}
                  title={locale === "ar" ? c.name : c.name}
                  className={cn(
                    "h-8 w-8 rounded-full border-2 transition-all",
                    active
                      ? "border-gold ring-2 ring-gold/30 ring-offset-2 ring-offset-background"
                      : "border-line hover:border-muted-2",
                  )}
                  style={{ backgroundColor: c.hex }}
                >
                  <span className="sr-only">{c.name}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Availability & flags */}
      <fieldset>
        <legend className="mb-3 text-xs font-bold tracking-[0.18em] text-foreground uppercase">
          {t.shop.availability}
        </legend>
        <ul className="space-y-2">
          <li>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted transition hover:text-foreground">
              <input
                type="checkbox"
                checked={filters.inStock}
                onChange={() => navigate({ inStock: !filters.inStock })}
                className="h-4 w-4 accent-[var(--gold)]"
              />
              {t.shop.inStockOnly}
            </label>
          </li>
          <li>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted transition hover:text-foreground">
              <input
                type="checkbox"
                checked={filters.onSale}
                onChange={() => navigate({ onSale: !filters.onSale })}
                className="h-4 w-4 accent-[var(--gold)]"
              />
              {t.shop.onSaleOnly}
            </label>
          </li>
          <li>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted transition hover:text-foreground">
              <input
                type="checkbox"
                checked={filters.isNew}
                onChange={() => navigate({ isNew: !filters.isNew })}
                className="h-4 w-4 accent-[var(--gold)]"
              />
              {t.shop.newArrivalsOnly}
            </label>
          </li>
        </ul>
      </fieldset>

      <Button variant="outline" size="sm" onClick={clearAll}>
        <X className="h-3.5 w-3.5" />
        {t.shop.clearAll}
      </Button>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block">{groups}</aside>

      {/* Mobile trigger + drawer */}
      <div className="lg:hidden">
        <Button variant="outline" onClick={() => setOpen(true)}>
          <SlidersHorizontal className="h-4 w-4" />
          {t.shop.openFilters}
        </Button>
        <Drawer open={open} onClose={() => setOpen(false)} title={t.shop.filters}>
          <div className="px-5 py-5">{groups}</div>
        </Drawer>
      </div>
    </>
  );
}

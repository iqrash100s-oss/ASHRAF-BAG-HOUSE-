"use client";

/* Result count, active filter chips, sort dropdown. */
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { CATEGORIES } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import {
  patchShopParams,
  toQueryString,
  type ShopParams,
} from "@/lib/shop-params";
import type { SortKey } from "@/lib/products";
import { cn } from "@/lib/utils";

interface ShopToolbarProps {
  filters: ShopParams;
  total: number;
}

export function ShopToolbar({ filters, total }: ShopToolbarProps) {
  const { t, locale, currency } = useSettings();
  const router = useRouter();

  const navigate = (patch: Partial<ShopParams>) => {
    router.push(patchShopParams(filters, patch));
  };

  const chips: { key: string; label: string; onRemove: () => void }[] = [];

  if (filters.category) {
    const cat = CATEGORIES.find((c) => c.slug === filters.category);
    if (cat) {
      chips.push({
        key: "cat",
        label: locale === "ar" ? cat.nameAr : cat.name,
        onRemove: () => router.push(toQueryString({ ...filters, category: undefined })),
      });
    }
  }
  for (const b of filters.brands) {
    chips.push({
      key: `b-${b}`,
      label: b,
      onRemove: () => navigate({ brands: filters.brands.filter((x) => x !== b) }),
    });
  }
  for (const c of filters.colors) {
    chips.push({
      key: `c-${c}`,
      label: c,
      onRemove: () => navigate({ colors: filters.colors.filter((x) => x !== c) }),
    });
  }
  if (filters.min != null || filters.max != null) {
    const parts: string[] = [];
    if (filters.min != null) parts.push(formatPrice(filters.min, currency, locale));
    if (filters.max != null) parts.push(formatPrice(filters.max, currency, locale));
    chips.push({
      key: "price",
      label: parts.join(" – "),
      onRemove: () => navigate({ min: undefined, max: undefined }),
    });
  }
  if (filters.inStock)
    chips.push({ key: "stock", label: t.shop.inStockOnly, onRemove: () => navigate({ inStock: false }) });
  if (filters.onSale)
    chips.push({ key: "sale", label: t.shop.onSaleOnly, onRemove: () => navigate({ onSale: false }) });
  if (filters.isNew)
    chips.push({ key: "new", label: t.shop.newArrivalsOnly, onRemove: () => navigate({ isNew: false }) });

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {t.shop.showing
            .replace("{shown}", String(total))
            .replace("{total}", String(total))}
        </p>

        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted">{t.shop.sortBy}</span>
          <select
            value={filters.sort}
            onChange={(e) => navigate({ sort: e.target.value as SortKey })}
            className="h-9 rounded-full border border-line bg-background px-3 text-sm font-medium text-foreground focus:border-gold focus:outline-none"
          >
            {(Object.keys(t.shop.sortOptions) as SortKey[]).map((key) => (
              <option key={key} value={key}>
                {t.shop.sortOptions[key]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 text-[12.5px] font-medium text-gold transition hover:bg-gold/20",
              )}
            >
              {chip.label}
              <X className="h-3 w-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={() => router.push(filters.q ? `/shop?q=${encodeURIComponent(filters.q)}` : "/shop")}
            className="text-[12.5px] font-medium text-muted underline-offset-2 transition hover:text-foreground hover:underline"
          >
            {t.shop.clearAll}
          </button>
        </div>
      )}
    </div>
  );
}

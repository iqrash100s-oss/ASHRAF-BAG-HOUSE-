/* ============================================================
 * Shop URL parameter parsing / building — shared by the server
 * pages (parse) and the filter UI (patch). Pure functions, safe
 * on both client and server.
 * ============================================================ */
import type { SortKey } from "@/lib/products";

export const SORT_KEYS: SortKey[] = [
  "featured",
  "popularity",
  "price-asc",
  "price-desc",
  "newest",
  "rating",
];

export interface ShopParams {
  category?: string;
  brands: string[];
  colors: string[];
  min?: number;
  max?: number;
  inStock: boolean;
  onSale: boolean;
  isNew: boolean;
  sort: SortKey;
  q?: string;
}

type SearchParamsRecord = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined): string | undefined =>
  Array.isArray(v) ? v[0] : v;

const list = (v: string | string[] | undefined): string[] => {
  const s = one(v);
  return s ? s.split(",").map((x) => x.trim()).filter(Boolean) : [];
};

const num = (v: string | string[] | undefined): number | undefined => {
  const s = one(v);
  if (!s) return undefined;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

export function parseShopParams(sp: SearchParamsRecord): ShopParams {
  const rawSort = one(sp.sort);
  const sort = (SORT_KEYS as string[]).includes(rawSort ?? "")
    ? (rawSort as SortKey)
    : "featured";
  return {
    category: one(sp.category) || undefined,
    brands: list(sp.brand),
    colors: list(sp.color),
    min: num(sp.min),
    max: num(sp.max),
    inStock: one(sp.stock) === "1",
    onSale: one(sp.sale) === "1",
    isNew: one(sp.new) === "1",
    sort,
    q: one(sp.q) || undefined,
  };
}

export function toQueryString(p: ShopParams): string {
  const usp = new URLSearchParams();
  if (p.category) usp.set("category", p.category);
  if (p.brands.length) usp.set("brand", p.brands.join(","));
  if (p.colors.length) usp.set("color", p.colors.join(","));
  if (p.min != null) usp.set("min", String(p.min));
  if (p.max != null) usp.set("max", String(p.max));
  if (p.inStock) usp.set("stock", "1");
  if (p.onSale) usp.set("sale", "1");
  if (p.isNew) usp.set("new", "1");
  if (p.sort !== "featured") usp.set("sort", p.sort);
  if (p.q) usp.set("q", p.q);
  const s = usp.toString();
  return s ? `?${s}` : "";
}

/** Merge a patch into current params and return the query string. */
export function patchShopParams(current: ShopParams, patch: Partial<ShopParams>): string {
  return toQueryString({ ...current, ...patch });
}

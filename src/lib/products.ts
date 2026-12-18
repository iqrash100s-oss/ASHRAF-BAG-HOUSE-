/* ============================================================
 * Product catalog service (PHASE 2 — PostgreSQL live).
 * ------------------------------------------------------------
 * Every function is async and reads from PostgreSQL via Prisma.
 * If the database is unreachable, it falls back to the sample
 * catalog so the storefront never renders empty shelves.
 * Component-facing signatures are stable across phases.
 * ============================================================ */
import type {
  Category as CategoryRow,
  Product as ProductRow,
  Prisma,
  ProductImage,
} from "@prisma/client";
import type { Product, ProductColor } from "@/types";
import { prisma } from "./db";
import { SAMPLE_PRODUCTS } from "./sample-catalog";

type ProductWithRels = ProductRow & {
  categories: CategoryRow[];
  images: ProductImage[];
};

export type SortKey =
  | "featured"
  | "popularity"
  | "price-asc"
  | "price-desc"
  | "newest"
  | "rating";

export interface ProductFilters {
  category?: string;
  brands?: string[];
  colors?: string[];
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  isNew?: boolean;
  onSale?: boolean;
  q?: string;
  sort?: SortKey;
  limit?: number;
}

const INCLUDE = {
  categories: true,
  images: { orderBy: { sortOrder: "asc" as const } },
};

/* ------------------------- mapping ------------------------- */

function toProduct(row: ProductWithRels): Product {
  const imageUrls = row.images.map((img) => img.url);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    nameAr: row.nameAr,
    description: row.description,
    descriptionAr: row.descriptionAr,
    price: row.price,
    discountPrice: row.discountPrice ?? undefined,
    categories: row.categories.map((c) => c.slug),
    images: imageUrls.length > 0 ? imageUrls : [`/images/products/${row.slug}.jpg`],
    colors: (row.colors as unknown as ProductColor[]) ?? [],
    sizes: row.sizes ?? [],
    stock: row.stock,
    sku: row.sku,
    brand: row.brand,
    rating: row.rating,
    reviewCount: row.reviewCount,
    sold: row.sold,
    featured: row.featured || undefined,
    isNew: row.isNew || undefined,
    bestSeller: row.bestSeller || undefined,
    createdAt:
      row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : String(row.createdAt),
  };
}

/** DB first; sample catalog as resilient fallback. */
async function load<T>(db: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await db();
  } catch (err) {
    const msg = err instanceof Error ? err.message.split("\n")[0] : String(err);
    console.warn(`[catalog] DB unavailable — using sample catalog (${msg})`);
    return fallback();
  }
}

/* ------------------------- in-memory helpers (fallback) ------------------------- */

function fbSort(items: Product[], sort: SortKey = "featured"): Product[] {
  const arr = [...items];
  switch (sort) {
    case "popularity":
      return arr.sort((a, b) => b.sold - a.sold);
    case "price-asc":
      return arr.sort((a, b) => a.price - b.price);
    case "price-desc":
      return arr.sort((a, b) => b.price - a.price);
    case "newest":
      return arr.sort(
        (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
      );
    case "rating":
      return arr.sort((a, b) => b.rating - a.rating);
    case "featured":
    default:
      return arr.sort(
        (a, b) =>
          Number(b.featured ?? false) - Number(a.featured ?? false) ||
          b.sold - a.sold,
      );
  }
}

function fbFilter(items: Product[], f: ProductFilters): Product[] {
  let out = items;
  if (f.category) out = out.filter((p) => p.categories.includes(f.category!));
  if (f.brands?.length) out = out.filter((p) => f.brands!.includes(p.brand));
  if (f.inStock) out = out.filter((p) => p.stock > 0);
  if (f.isNew) out = out.filter((p) => p.isNew);
  if (f.onSale) out = out.filter((p) => Boolean(p.discountPrice));
  if (f.minPrice != null) out = out.filter((p) => p.price >= f.minPrice!);
  if (f.maxPrice != null) out = out.filter((p) => p.price <= f.maxPrice!);
  if (f.q) {
    const q = f.q.toLowerCase();
    out = out.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.nameAr.includes(f.q!) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q),
    );
  }
  if (f.colors?.length) {
    out = out.filter((p) =>
      p.colors.some((c) => f.colors!.includes(c.name)),
    );
  }
  return out;
}

/* ------------------------- public API ------------------------- */

export async function getAllProducts(): Promise<Product[]> {
  return load(
    async () => {
      const rows = (await prisma.product.findMany({
        where: { published: true },
        include: INCLUDE,
        orderBy: { createdAt: "desc" },
      })) as ProductWithRels[];
      return rows.map(toProduct);
    },
    () => fbSort(SAMPLE_PRODUCTS, "newest"),
  );
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  return load(
    async () => {
      const rows = (await prisma.product.findMany({
        where: { id: { in: ids } },
        include: INCLUDE,
      })) as ProductWithRels[];
      const byId = new Map(rows.map((r) => [r.id, toProduct(r)]));
      return ids.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p));
    },
    () =>
      ids
        .map((id) => SAMPLE_PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
  );
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return load(
    async () => {
      const row = (await prisma.product.findUnique({
        where: { slug },
        include: INCLUDE,
      })) as ProductWithRels | null;
      return row && row.published ? toProduct(row) : null;
    },
    () => SAMPLE_PRODUCTS.find((p) => p.slug === slug) ?? null,
  );
}

export async function getBestSellers(limit = 8): Promise<Product[]> {
  return load(
    async () => {
      const rows = (await prisma.product.findMany({
        where: { published: true },
        include: INCLUDE,
        orderBy: { sold: "desc" },
        take: limit,
      })) as ProductWithRels[];
      return rows.map(toProduct);
    },
    () => fbSort(SAMPLE_PRODUCTS, "popularity").slice(0, limit),
  );
}

export async function getNewArrivals(limit = 6): Promise<Product[]> {
  return load(
    async () => {
      const rows = (await prisma.product.findMany({
        where: { published: true, isNew: true },
        include: INCLUDE,
        orderBy: { createdAt: "desc" },
        take: limit,
      })) as ProductWithRels[];
      return rows.map(toProduct);
    },
    () =>
      fbSort(
        SAMPLE_PRODUCTS.filter((p) => p.isNew),
        "newest",
      ).slice(0, limit),
  );
}

export async function getSaleProducts(limit = 8): Promise<Product[]> {
  return load(
    async () => {
      const rows = (await prisma.product.findMany({
        where: { published: true, discountPrice: { not: null } },
        include: INCLUDE,
        take: limit,
      })) as ProductWithRels[];
      return rows.map(toProduct);
    },
    () => SAMPLE_PRODUCTS.filter((p) => p.discountPrice).slice(0, limit),
  );
}

export async function getProductsByCategory(slug: string): Promise<Product[]> {
  return load(
    async () => {
      const rows = (await prisma.product.findMany({
        where: { published: true, categories: { some: { slug } } },
        include: INCLUDE,
        orderBy: { sold: "desc" },
      })) as ProductWithRels[];
      return rows.map(toProduct);
    },
    () =>
      fbSort(
        fbFilter(SAMPLE_PRODUCTS, { category: slug }),
        "popularity",
      ),
  );
}

export async function getRelatedProducts(
  product: Product,
  limit = 4,
): Promise<Product[]> {
  return load(
    async () => {
      const rows = (await prisma.product.findMany({
        where: {
          published: true,
          id: { not: product.id },
          categories: { some: { slug: { in: product.categories } } },
        },
        include: INCLUDE,
        orderBy: { sold: "desc" },
        take: limit,
      })) as ProductWithRels[];
      return rows.map(toProduct);
    },
    () =>
      fbSort(
        SAMPLE_PRODUCTS.filter(
          (p) =>
            p.id !== product.id &&
            p.categories.some((c) => product.categories.includes(c)),
        ),
        "popularity",
      ).slice(0, limit),
  );
}

export async function searchProducts(
  query: string,
  limit = 8,
): Promise<Product[]> {
  const q = query.trim();
  if (!q) return [];
  return load(
    async () => {
      const rows = (await prisma.product.findMany({
        where: {
          published: true,
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { nameAr: { contains: q } },
            { sku: { contains: q, mode: "insensitive" } },
            { brand: { contains: q, mode: "insensitive" } },
          ],
        },
        include: INCLUDE,
        orderBy: { sold: "desc" },
        take: limit,
      })) as ProductWithRels[];
      return rows.map(toProduct);
    },
    () => fbFilter(SAMPLE_PRODUCTS, { q }).slice(0, limit),
  );
}

/** Faceted query for the shop page. */
export async function getFilteredProducts(
  filters: ProductFilters,
): Promise<{ items: Product[]; total: number }> {
  return load(
    async () => {
      const where: Prisma.ProductWhereInput = { published: true };
      if (filters.category) {
        where.categories = { some: { slug: filters.category } };
      }
      if (filters.brands?.length) where.brand = { in: filters.brands };
      if (filters.inStock) where.stock = { gt: 0 };
      if (filters.isNew) where.isNew = true;
      if (filters.onSale) where.discountPrice = { not: null };
      if (filters.minPrice != null || filters.maxPrice != null) {
        where.price = {
          ...(filters.minPrice != null ? { gte: filters.minPrice } : {}),
          ...(filters.maxPrice != null ? { lte: filters.maxPrice } : {}),
        };
      }
      if (filters.q) {
        where.OR = [
          { name: { contains: filters.q, mode: "insensitive" } },
          { nameAr: { contains: filters.q } },
          { sku: { contains: filters.q, mode: "insensitive" } },
        ];
      }

      const orderBy = orderByFor(filters.sort ?? "featured");
      const rows = (await prisma.product.findMany({
        where,
        include: INCLUDE,
        orderBy,
      })) as ProductWithRels[];

      let items = rows.map(toProduct);
      // Colour lives in JSON — filter in JS (catalog scale is small).
      if (filters.colors?.length) {
        items = items.filter((p) =>
          p.colors.some((c) => filters.colors!.includes(c.name)),
        );
      }
      const total = items.length;
      if (filters.limit != null) items = items.slice(0, filters.limit);
      return { items, total };
    },
    () => {
      let items = fbSort(fbFilter(SAMPLE_PRODUCTS, filters), filters.sort ?? "featured");
      const total = items.length;
      if (filters.limit != null) items = items.slice(0, filters.limit);
      return { items, total };
    },
  );
}

function orderByFor(sort: SortKey): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "popularity":
      return [{ sold: "desc" }];
    case "price-asc":
      return [{ price: "asc" }];
    case "price-desc":
      return [{ price: "desc" }];
    case "newest":
      return [{ createdAt: "desc" }];
    case "rating":
      return [{ rating: "desc" }];
    case "featured":
    default:
      return [{ featured: "desc" }, { sold: "desc" }];
  }
}

/** Distinct brands for the Brand filter. */
export async function getBrands(): Promise<string[]> {
  return load(
    async () => {
      const rows = await prisma.product.groupBy({ by: ["brand"] });
      return rows.map((r) => r.brand).sort();
    },
    () => [...new Set(SAMPLE_PRODUCTS.map((p) => p.brand))].sort(),
  );
}

/** Product count per category (for sidebar / category cards). */
export async function getCategoryCounts(): Promise<Record<string, number>> {
  return load(
    async () => {
      const cats = await prisma.category.findMany({
        include: { _count: { select: { products: true } } },
      });
      const counts: Record<string, number> = {};
      for (const c of cats) counts[c.slug] = c._count.products;
      return counts;
    },
    () => {
      const counts: Record<string, number> = {};
      for (const p of SAMPLE_PRODUCTS) {
        for (const c of p.categories) counts[c] = (counts[c] ?? 0) + 1;
      }
      return counts;
    },
  );
}

/** Distinct colours across the catalog (for the Colour filter). */
export async function getColorOptions(): Promise<{ name: string; hex: string }[]> {
  return load(
    async () => {
      const rows = await prisma.product.findMany({
        where: { published: true },
        select: { colors: true },
      });
      const map = new Map<string, string>();
      for (const row of rows) {
        for (const c of (row.colors as unknown as ProductColor[]) ?? []) {
          if (!map.has(c.name)) map.set(c.name, c.hex);
        }
      }
      return [...map].map(([name, hex]) => ({ name, hex }));
    },
    () => {
      const map = new Map<string, string>();
      for (const p of SAMPLE_PRODUCTS) {
        for (const c of p.colors) if (!map.has(c.name)) map.set(c.name, c.hex);
      }
      return [...map].map(([name, hex]) => ({ name, hex }));
    },
  );
}

/** All filter options in one round-trip (counts, brands, colours, price bounds). */
export async function getShopOptions(): Promise<{
  counts: Record<string, number>;
  brands: string[];
  colors: { name: string; hex: string }[];
  bounds: { min: number; max: number };
}> {
  const [counts, brands, colors, bounds] = await Promise.all([
    getCategoryCounts(),
    getBrands(),
    getColorOptions(),
    getPriceBounds(),
  ]);
  return { counts, brands, colors, bounds };
}

/** Price bounds for the range slider. */
export async function getPriceBounds(): Promise<{ min: number; max: number }> {
  return load(
    async () => {
      const agg = await prisma.product.aggregate({
        _min: { price: true },
        _max: { price: true },
        where: { published: true },
      });
      return { min: agg._min.price ?? 0, max: agg._max.price ?? 100_000 };
    },
    () => {
      const prices = SAMPLE_PRODUCTS.map((p) => p.price);
      return { min: Math.min(...prices), max: Math.max(...prices) };
    },
  );
}

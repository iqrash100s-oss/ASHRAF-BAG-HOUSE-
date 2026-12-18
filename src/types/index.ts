/* ============================================================
 * Ashraf Bag House — Core type definitions
 * Shared across components, services and (Phase 2) the API layer.
 * ============================================================ */

export type Locale = "en" | "ar";

export type CurrencyCode = "SAR" | "USD" | "PKR";

export type ThemeMode = "light" | "dark";

/** A selectable color option of a product variant. */
export interface ProductColor {
  name: string;
  nameAr: string;
  /** CSS hex used for the swatch dot. */
  hex: string;
}

/** A product as served by the catalog service. */
export interface Product {
  id: string;
  slug: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  /** Base price in SAR **minor units** (halalas). Never a float. */
  price: number;
  /** Optional sale price in SAR minor units (must be < price). */
  discountPrice?: number;
  /** Primary category first, additional categories after. */
  categories: string[];
  images: string[];
  colors: ProductColor[];
  sizes?: string[];
  stock: number;
  sku: string;
  /** House line / brand — drives the Brand filter. */
  brand: string;
  /** Average rating, 0–5. */
  rating: number;
  reviewCount: number;
  /** Units sold — drives "best selling" ordering. */
  sold: number;
  featured?: boolean;
  isNew?: boolean;
  bestSeller?: boolean;
  /** ISO date string — drives "new arrivals". */
  createdAt: string;
}

export interface Category {
  slug: string;
  name: string;
  nameAr: string;
  image: string;
}

/** A line inside the persistent shopping cart. */
export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  nameAr: string;
  image: string;
  /** Unit price actually charged (discount applied), SAR minor units. */
  price: number;
  color?: string;
  size?: string;
  qty: number;
  maxQty: number;
}

/** A homepage customer review (Phase 7 moves these to the DB). */
export interface Review {
  id: string;
  name: string;
  nameAr: string;
  role: string;
  roleAr: string;
  rating: number;
  text: string;
  textAr: string;
  productSlug: string;
}

/** Public user shape returned by auth APIs (password never included). */
export interface SafeUser {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN";
  createdAt: Date;
}

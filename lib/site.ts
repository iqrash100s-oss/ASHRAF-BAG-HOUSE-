/* ============================================================
 * Ashraf Bag House — Single source of truth for brand & site configuration.
 * Change the store name / currency / socials HERE only.
 * ============================================================ */
import type { CurrencyCode, Locale } from "@/types";

export const site = {
  name: "Ashraf Bag House",
  nameAr: "أشرف بيت الحقائب",
  legalName: "Ashraf Bag House",
  tagline: { en: "Carry the Journey", ar: "احمل رحلتك" },
  description: {
    en: "Ashraf Bag House — premium leather bags, backpacks, travel gear and accessories for men and women. Free shipping over SAR 300, 30-day easy returns.",
    ar: "أشرف بيت الحقائب — حقائب جلدية فاخرة، حقائب ظهر، حقائب سفر وإكسسوارات للرجال والنساء. شحن مجاني للطلبات فوق 300 ريال وإرجاع سهل خلال 30 يومًا.",
  },
  /** Canonical origin — driven by NEXT_PUBLIC_SITE_URL (Phase 9).
   * Production sets the real domain; local runs use localhost. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ashrafbaghouse.com").replace(/\/+$/, ""),
  email: "care@ashrafbaghouse.com",
  phone: "+966 55 000 0000",
  address: {
    en: "King Fahd Road, Al Olaya, Riyadh 11543, Saudi Arabia",
    ar: "طريق الملك فهد، العليا، الرياض ١١٥٣٤، المملكة العربية السعودية",
  },
  /** Free-shipping threshold in SAR minor units. */
  freeShippingThreshold: 30_000,
  /** Flat shipping fee below the threshold, SAR minor units (Phase 5). */
  flatShippingFee: 1_500,
  currency: {
    default: "SAR" as CurrencyCode,
    /** Conversion rates from base SAR — configurable by the administrator. */
    rates: {
      SAR: 1,
      USD: 0.2666,
      PKR: 74.7,
    } satisfies Record<CurrencyCode, number>,
    symbols: {
      SAR: "SAR",
      USD: "$",
      PKR: "Rs",
    } satisfies Record<CurrencyCode, string>,
  },
  social: {
    instagram: "https://www.instagram.com/ashrafbaghouse.com",
    tiktok: "https://www.tiktok.com/@ashrafbaghouse.com",
    x: "https://x.com/ashrafbaghouse",
    facebook: "https://www.facebook.com/ashrafbaghouse",
    pinterest: "https://www.pinterest.com/ashrafbaghouse",
  },
  /** Routes the navigation points at. Phase 2 swaps anchors → real routes in one place. */
  routes: {
    shop: "/#categories",
    collections: "/#collections",
    offers: "/#offers",
    bestSellers: "/#best-sellers",
    newArrivals: "/#new-arrivals",
    reviews: "/#reviews",
    newsletter: "/#newsletter",
    instagram: "/#instagram",
    account: "/account", // Phase 4
    cart: "/cart", // Phase 3
    checkout: "/checkout", // Phase 5
    admin: "/admin", // ✅ Phase 6
  },
} as const;

export const SITE_NAME = site.name;

export function absoluteUrl(path: string): string {
  return `${site.url}${path}`;
}

export type { Locale };

/* ============================================================
 * Locale & currency aware formatting helpers.
 * All prices are stored in SAR minor units (halalas) as integers;
 * conversion happens only at display time.
 * ============================================================ */
import type { CurrencyCode, Locale } from "@/types";
import { site } from "./site";

const intlLocale = (locale: Locale) => (locale === "ar" ? "ar-u-nu-latn" : "en-US");

/** Format an amount (SAR minor units) into the active currency, e.g. "SAR 899" / "$239.67". */
export function formatPrice(
  minorSar: number,
  currency: CurrencyCode = site.currency.default,
  locale: Locale = "en",
): string {
  const rate = site.currency.rates[currency] ?? 1;
  const value = (minorSar * rate) / 100;
  try {
    return new Intl.NumberFormat(intlLocale(locale), {
      style: "currency",
      currency,
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
      maximumFractionDigits: currency === "PKR" ? 0 : 2,
    }).format(value);
  } catch {
    return `${site.currency.symbols[currency]} ${value.toFixed(2)}`;
  }
}

/** Format a plain number (e.g. units sold), with compact notation for large values. */
export function formatNumber(value: number, locale: Locale = "en", compact = false): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);
}

/** Discount percentage rounded for badges, e.g. 18. */
export function discountPercent(price: number, discountPrice?: number): number | null {
  if (!discountPrice || discountPrice >= price) return null;
  return Math.round(((price - discountPrice) / price) * 100);
}

/** Format an ISO date for the active locale. */
export function formatDate(iso: string, locale: Locale = "en"): string {
  try {
    return new Intl.DateTimeFormat(intlLocale(locale), {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

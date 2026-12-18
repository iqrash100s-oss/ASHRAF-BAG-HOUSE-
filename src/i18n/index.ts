import type { Locale } from "@/types";
import { en, type Dictionary } from "./en";
import { ar } from "./ar";

export const dictionaries: Record<Locale, Dictionary> = { en, ar };
export const LOCALES: Locale[] = ["en", "ar"];
export const LOCALE_LABELS: Record<Locale, string> = { en: "English", ar: "العربية" };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? en;
}

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "ar";
}

export type { Dictionary };

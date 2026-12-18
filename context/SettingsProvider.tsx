"use client";

/* ============================================================
 * Settings: language (EN/AR + RTL direction) and currency.
 * Persisted to localStorage; <html lang/dir> kept in sync.
 * ============================================================ */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { CurrencyCode, Locale } from "@/types";
import { getDictionary, isLocale, type Dictionary } from "@/i18n";
import { site } from "@/lib/site";

const LOCALE_KEY = "abh-locale";
const CURRENCY_KEY = "abh-currency";

interface SettingsValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  dir: "ltr" | "rtl";
  t: Dictionary;
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
}

const SettingsContext = createContext<SettingsValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [currency, setCurrencyState] = useState<CurrencyCode>(site.currency.default);

  // Hydrate persisted preferences after mount.
  useEffect(() => {
    try {
      const storedLocale = localStorage.getItem(LOCALE_KEY);
      if (isLocale(storedLocale)) setLocaleState(storedLocale);
      const storedCurrency = localStorage.getItem(CURRENCY_KEY);
      if (storedCurrency && storedCurrency in site.currency.rates) {
        setCurrencyState(storedCurrency as CurrencyCode);
      }
    } catch {
      /* storage unavailable */
    }
  }, []);

  // Keep <html lang/dir> and persistence in sync.
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    try {
      localStorage.setItem(LOCALE_KEY, locale);
    } catch {
      /* ignore */
    }
  }, [locale]);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_KEY, currency);
    } catch {
      /* ignore */
    }
  }, [currency]);

  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);
  const setCurrency = useCallback((next: CurrencyCode) => setCurrencyState(next), []);

  const value: SettingsValue = {
    locale,
    setLocale,
    dir: locale === "ar" ? "rtl" : "ltr",
    t: getDictionary(locale),
    currency,
    setCurrency,
  };

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}

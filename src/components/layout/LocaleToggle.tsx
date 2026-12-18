"use client";

import { useSettings } from "@/context/SettingsProvider";
import { LOCALE_LABELS } from "@/i18n";

/** EN ⇄ AR switch — flips <html dir> to RTL automatically. */
export function LocaleToggle({ className = "" }: { className?: string }) {
  const { locale, setLocale, t } = useSettings();
  const target = locale === "en" ? "ar" : "en";

  return (
    <button
      type="button"
      onClick={() => setLocale(target)}
      aria-label={t.header.switchTo.replace("{lang}", LOCALE_LABELS[target])}
      className={`flex h-10 min-w-10 items-center justify-center rounded-full border border-line px-2.5 text-[12px] font-bold tracking-wider text-foreground transition hover:border-gold hover:text-gold ${className}`}
    >
      {locale === "en" ? "ع" : "EN"}
    </button>
  );
}

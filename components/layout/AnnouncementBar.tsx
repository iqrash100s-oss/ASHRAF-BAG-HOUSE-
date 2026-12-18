"use client";

/* Rotating announcement bar — dismissible, persisted. */
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { useStoreConfig } from "@/lib/store-config";

const DISMISS_KEY = "abh-announcement-dismissed";
const ROTATE_MS = 5000;

export function AnnouncementBar() {
  const { t, locale } = useSettings();
  const config = useStoreConfig();
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  // Admin-managed items replace the i18n defaults when present.
  const dbItems = (config?.announcement ?? [])
    .map((item) => (locale === "ar" ? item.ar : item.en))
    .filter(Boolean);
  const items = dbItems.length > 0 ? dbItems : t.announcement.items;

  useEffect(() => {
    try {
      setDismissed(localStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (dismissed) return;
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % items.length),
      ROTATE_MS,
    );
    return () => window.clearInterval(timer);
  }, [dismissed, items.length]);

  if (dismissed) return null;

  return (
    <div className="relative bg-gold text-gold-ink">
      <div className="container-site flex h-10 items-center justify-center px-10">
        <p
          key={index}
          className="truncate text-center text-[12.5px] font-semibold tracking-[0.06em] animate-fade-in sm:text-[13px]"
        >
          {items[index]}
        </p>
      </div>
      <button
        type="button"
        aria-label={t.announcement.close}
        onClick={() => {
          setDismissed(true);
          try {
            localStorage.setItem(DISMISS_KEY, "1");
          } catch {
            /* ignore */
          }
        }}
        className="absolute end-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-gold-ink/70 transition hover:bg-gold-ink/10 hover:text-gold-ink"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

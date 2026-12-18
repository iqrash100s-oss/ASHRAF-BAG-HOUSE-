"use client";

/* Shared client-side store config (from GET /api/config) with a
 * module-level cache so AnnouncementBar, CartProvider and checkout
 * share one request per page load. Display-only — the server reads
 * the DB directly for anything money-related. */
import { useEffect, useState } from "react";

export interface StoreConfig {
  freeShippingThreshold: number; // minor units
  flatShippingFee: number; // minor units
  cod: boolean;
  tap: boolean;
  stripe: boolean;
  announcement: { en: string; ar: string }[];
}

let cached: StoreConfig | null = null;
let inflight: Promise<StoreConfig> | null = null;

export function fetchStoreConfig(): Promise<StoreConfig> {
  if (cached) return Promise.resolve(cached);
  if (!inflight) {
    inflight = fetch("/api/config")
      .then((r) => r.json() as Promise<StoreConfig>)
      .then((c) => {
        cached = {
          freeShippingThreshold: c.freeShippingThreshold ?? 30_000,
          flatShippingFee: c.flatShippingFee ?? 1_500,
          cod: c.cod !== false,
          tap: Boolean(c.tap),
          stripe: Boolean(c.stripe),
          announcement: Array.isArray(c.announcement) ? c.announcement : [],
        };
        return cached;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

/** React hook: config after first fetch (site.ts defaults until then). */
export function useStoreConfig(): StoreConfig | null {
  const [config, setConfig] = useState<StoreConfig | null>(cached);
  useEffect(() => {
    let alive = true;
    fetchStoreConfig()
      .then((c) => {
        if (alive) setConfig(c);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  return config;
}

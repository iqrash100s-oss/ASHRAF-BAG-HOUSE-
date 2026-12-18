/* ============================================================
 * Store settings + banners (Phase 6) — server-only.
 * Reads fall back to site.ts defaults until an admin saves, so
 * the site works with zero seeded config rows.
 * ============================================================ */
import { prisma } from "./db";
import { site } from "./site";

export interface StoreSettingsValues {
  freeShippingThreshold: number; // SAR minor units
  flatShippingFee: number; // SAR minor units
  codEnabled: boolean;
}

export async function getStoreSettings(): Promise<StoreSettingsValues> {
  const row = await prisma.storeSettings.findUnique({ where: { id: "main" } });
  if (!row) {
    return {
      freeShippingThreshold: site.freeShippingThreshold,
      flatShippingFee: site.flatShippingFee,
      codEnabled: true,
    };
  }
  return {
    freeShippingThreshold: row.freeShippingThreshold,
    flatShippingFee: row.flatShippingFee,
    codEnabled: row.codEnabled,
  };
}

export async function saveStoreSettings(
  values: StoreSettingsValues,
): Promise<StoreSettingsValues> {
  const row = await prisma.storeSettings.upsert({
    where: { id: "main" },
    update: values,
    create: { id: "main", ...values },
  });
  return {
    freeShippingThreshold: row.freeShippingThreshold,
    flatShippingFee: row.flatShippingFee,
    codEnabled: row.codEnabled,
  };
}

/* ------------------------- banners ------------------------- */

export type BannerPlacement = "announcement" | "offer";

export interface BannerValues {
  id: string;
  placement: BannerPlacement;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  link: string;
  image: string;
  enabled: boolean;
  sortOrder: number;
}

function toValues(row: {
  id: string;
  placement: string;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  link: string;
  image: string;
  enabled: boolean;
  sortOrder: number;
}): BannerValues {
  return { ...row, placement: row.placement as BannerPlacement };
}

/** Enabled banners for a placement, ordered. */
export async function getBanners(
  placement: BannerPlacement,
): Promise<BannerValues[]> {
  const rows = await prisma.banner.findMany({
    where: { placement, enabled: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return rows.map(toValues);
}

/** First enabled homepage offer banner (DB override) or null. */
export async function getOfferBanner(): Promise<BannerValues | null> {
  const rows = await getBanners("offer");
  return rows[0] ?? null;
}

/** All banners (admin list) across placements. */
export async function getAllBanners(): Promise<BannerValues[]> {
  const rows = await prisma.banner.findMany({
    orderBy: [{ placement: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return rows.map(toValues);
}

/* GET /api/config — public storefront configuration.
 * Single source for the CLIENT (display): shipping rules, COD toggle,
 * payment availability, announcement items. Server code reads the DB
 * directly (lib/settings) — this endpoint never drives money logic. */
import { NextResponse } from "next/server";
import { getStoreSettings, getBanners } from "@/lib/settings";
import { paymentConfig } from "@/lib/payments";

export async function GET() {
  const [settings, announcement] = await Promise.all([
    getStoreSettings(),
    getBanners("announcement"),
  ]);
  const payments = paymentConfig();

  return NextResponse.json({
    freeShippingThreshold: settings.freeShippingThreshold,
    flatShippingFee: settings.flatShippingFee,
    cod: settings.codEnabled && payments.cod,
    tap: payments.tap,
    stripe: payments.stripe,
    announcement: announcement.map((b) => ({ en: b.titleEn, ar: b.titleAr })),
  });
}

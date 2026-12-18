import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAllBanners } from "@/lib/settings";
import { BannerManager } from "@/components/admin/BannerManager";

export const metadata: Metadata = { title: "Banners" };
export const instant = false;

export default async function AdminBannersPage() {
  await requireAdmin();
  const banners = await getAllBanners();
  return <BannerManager banners={banners} />;
}

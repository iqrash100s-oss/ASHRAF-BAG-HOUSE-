import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata: Metadata = { title: "Settings" };
export const instant = false;

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getStoreSettings();
  return <SettingsForm initial={settings} />;
}

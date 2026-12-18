import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · Ashraf Bag House" },
  robots: { index: false, follow: false },
};

export const instant = false; // reads the session cookie (RBAC)

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Defence in depth: proxy.ts already verified role pre-render —
  // this re-checks with a real session read before any content.
  await requireAdmin();

  return <AdminShell>{children}</AdminShell>;
}

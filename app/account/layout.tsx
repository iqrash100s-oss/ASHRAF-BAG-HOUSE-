import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { AccountShell } from "@/components/account/AccountShell";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false },
};

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  // Middleware already checks the cookie; this verifies the session for real.
  const user = await requireUser();
  return <AccountShell user={user}>{children}</AccountShell>;
}

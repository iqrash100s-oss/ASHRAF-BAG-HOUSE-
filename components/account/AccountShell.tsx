"use client";

/* Account area chrome: heading, section nav, sign-out. */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, User } from "lucide-react";
import type { SafeUser } from "@/types";
import { useSettings } from "@/context/SettingsProvider";
import { useAuth } from "@/context/AuthProvider";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export function AccountShell({ user, children }: { user: SafeUser; children: React.ReactNode }) {
  const { t, locale } = useSettings();
  const { logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const nav = [
    { href: "/account", label: t.account.nav.profile },
    { href: "/account/orders", label: t.account.nav.orders },
    { href: "/account/addresses", label: t.account.nav.addresses },
    { href: "/account/security", label: t.account.nav.security },
    // Admins get a shortcut into the dashboard (Phase 6).
    ...(user.role === "ADMIN" ? [{ href: "/admin", label: t.admin.title }] : []),
  ];

  async function handleLogout() {
    await logout();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="container-site py-10 lg:py-14">
      {/* Heading */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="hidden h-14 w-14 shrink-0 place-items-center rounded-full bg-gold/10 sm:grid">
            <User className="h-6 w-6 text-gold" />
          </span>
          <div>
            <h1 className="font-display text-3xl font-medium tracking-tight md:text-4xl">
              {t.account.title}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {t.account.welcome.replace("{name}", user.name)}
            </p>
            <p className="mt-0.5 text-xs text-muted-2">
              {t.account.memberSince.replace(
                "{date}",
                formatDate(user.createdAt.toISOString(), locale),
              )}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-foreground transition hover:border-red-500/50 hover:text-red-500"
        >
          <LogOut className="h-4 w-4" />
          {t.account.logout}
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[220px_1fr] lg:gap-10">
        {/* Section nav */}
        <nav aria-label={t.account.title} className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
            {nav.map((item) => {
              const active =
                item.href === "/account"
                  ? pathname === "/account"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "block whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition lg:rounded-xl",
                      active
                        ? "bg-gold/10 text-gold"
                        : "text-muted hover:bg-surface-2 hover:text-foreground",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Section content */}
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}

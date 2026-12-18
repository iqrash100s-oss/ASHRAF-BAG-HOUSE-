"use client";

/* Admin shell — sidebar navigation + top bar (client for active states). */
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Megaphone,
  Settings,
  ArrowLeft,
} from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";

interface NavItem {
  href: string;
  labelKey: "dashboard" | "products" | "orders" | "banners" | "settings";
  icon: typeof LayoutDashboard;
  exact?: boolean;
}

const NAV: NavItem[] = [
  { href: "/admin", labelKey: "dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", labelKey: "products", icon: Package },
  { href: "/admin/orders", labelKey: "orders", icon: ClipboardList },
  { href: "/admin/banners", labelKey: "banners", icon: Megaphone },
  { href: "/admin/settings", labelKey: "settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useSettings();
  const admin = t.admin;

  return (
    <div className="flex min-h-[calc(100vh-2.5rem)] flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="border-b border-line bg-surface lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-e">
        <div className="px-5 py-4">
          <p className="font-display text-lg font-medium">
            {admin.title}
            <span className="ms-2 rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-gold uppercase">
              {admin.badge}
            </span>
          </p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {NAV.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  "flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-ink text-white dark:bg-gold dark:text-background"
                    : "text-muted hover:bg-surface-2 hover:text-foreground",
                ].join(" ")}
              >
                <Icon className="h-4 w-4" />
                {admin.nav[item.labelKey]}
              </Link>
            );
          })}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-foreground lg:mt-4"
          >
            <ArrowLeft className="h-4 w-4" />
            {admin.backToStore}
          </Link>
        </nav>
      </aside>

      {/* Content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

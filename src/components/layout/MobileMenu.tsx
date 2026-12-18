"use client";

/* Mobile navigation sheet: real routes for shop, categories, settings. */
import Link from "next/link";
import { Mail, Phone, User } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { LocaleToggle } from "@/components/layout/LocaleToggle";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useSettings } from "@/context/SettingsProvider";
import { useAuth } from "@/context/AuthProvider";
import { CATEGORIES } from "@/lib/constants";
import { site } from "@/lib/site";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

const NAV = [
  { key: "newArrivals" as const, href: "/shop?sort=newest" },
  { key: "bestSellers" as const, href: "/shop?sort=popularity" },
  { key: "collections" as const, href: "/#collections" },
  { key: "offers" as const, href: "/#offers" },
];

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const { t, locale } = useSettings();
  const { user } = useAuth();

  return (
    <Drawer open={open} onClose={onClose} side="start" title={t.header.menu}>
      <div className="flex flex-col gap-1 px-5 py-4">
        <Link
          href="/shop"
          onClick={onClose}
          className="rounded-xl px-3 py-3 text-start text-[15px] font-semibold text-gold transition hover:bg-surface-2"
        >
          {t.nav.shop} →
        </Link>
        {NAV.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            onClick={onClose}
            className="rounded-xl px-3 py-3 text-start text-[15px] font-medium text-foreground transition hover:bg-surface-2"
          >
            {t.nav[item.key]}
          </Link>
        ))}
        <Link
          href={user ? "/account" : "/auth/login"}
          onClick={onClose}
          className="flex items-center gap-2 rounded-xl px-3 py-3 text-start text-[15px] font-medium text-foreground transition hover:bg-surface-2"
        >
          <User className="h-4 w-4 text-gold" />
          {user ? t.account.title : t.auth.signIn}
        </Link>
      </div>

      <div className="border-t border-line px-5 py-4">
        <p className="eyebrow mb-3">{t.nav.allCategories}</p>
        <div className="grid grid-cols-2 gap-1.5">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop/${cat.slug}`}
              onClick={onClose}
              className="rounded-lg px-2.5 py-2 text-start text-[13.5px] text-muted transition hover:bg-surface-2 hover:text-foreground"
            >
              {locale === "ar" ? cat.nameAr : cat.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-line px-5 py-4">
        <LocaleToggle />
        <ThemeToggle />
      </div>

      <div className="space-y-2.5 border-t border-line px-5 py-4 text-sm text-muted">
        <a
          href={`mailto:${site.email}`}
          className="flex items-center gap-2.5 transition hover:text-gold"
        >
          <Mail className="h-4 w-4 text-gold" />
          {site.email}
        </a>
        <a
          href={`tel:${site.phone.replace(/\s/g, "")}`}
          dir="ltr"
          className="flex items-center gap-2.5 transition hover:text-gold"
        >
          <Phone className="h-4 w-4 text-gold" />
          {site.phone}
        </a>
      </div>
    </Drawer>
  );
}

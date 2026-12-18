"use client";

/* ============================================================
 * Sticky header: announcement bar, logo, mega-menu navigation
 * (real /shop routes), live search, toggles, wishlist & cart.
 * ============================================================ */
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Logo } from "@/components/layout/Logo";
import { SearchBar } from "@/components/layout/SearchBar";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { LocaleToggle } from "@/components/layout/LocaleToggle";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { WishlistDrawer } from "@/components/cart/WishlistDrawer";
import { useSettings } from "@/context/SettingsProvider";
import { useCart } from "@/context/CartProvider";
import { useAuth } from "@/context/AuthProvider";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const NAV = [
  { key: "newArrivals" as const, href: "/shop?sort=newest" },
  { key: "bestSellers" as const, href: "/shop?sort=popularity" },
  { key: "collections" as const, href: "/#collections" },
  { key: "offers" as const, href: "/#offers" },
];

function Badge({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <span className="absolute -top-0.5 -end-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-gold px-1 text-[10px] leading-none font-bold text-gold-ink">
      {n > 9 ? "9+" : n}
    </span>
  );
}

export function Header() {
  const { t, locale } = useSettings();
  const { user } = useAuth();
  const { count, wishlistIds } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-foreground focus:px-5 focus:py-2.5 focus:text-sm focus:text-background"
      >
        {t.a11y.skipToContent}
      </a>

      <header className="sticky top-0 z-40">
        <AnnouncementBar />

        <div
          className={cn(
            "border-b border-line bg-background/90 backdrop-blur-xl transition-shadow duration-300",
            scrolled && "shadow-[0_8px_30px_rgba(0,0,0,0.06)]",
          )}
        >
          <div className="container-site flex h-16 items-center gap-3 lg:h-[72px] lg:gap-5">
            {/* Mobile: menu */}
            <button
              type="button"
              aria-label={t.header.menu}
              onClick={() => setMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:bg-surface-2 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Logo />

            {/* Desktop nav */}
            <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
              {/* Shop mega-menu */}
              <div className="group relative">
                <Link
                  href="/shop"
                  className="block rounded-full px-4 py-2.5 text-sm font-medium text-foreground transition group-hover:text-gold"
                >
                  {t.nav.shop}
                </Link>
                <div className="invisible absolute start-0 top-full z-50 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <div className="w-max rounded-2xl border border-line bg-background p-6 shadow-2xl">
                    <p className="eyebrow mb-4">{t.nav.allCategories}</p>
                    <div className="grid grid-cols-3 gap-x-10 gap-y-1">
                      {CATEGORIES.map((cat) => (
                        <Link
                          key={cat.slug}
                          href={`/shop/${cat.slug}`}
                          className="whitespace-nowrap rounded-lg px-2 py-1.5 text-sm text-muted transition hover:bg-surface-2 hover:text-gold"
                        >
                          {locale === "ar" ? cat.nameAr : cat.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {NAV.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className="rounded-full px-4 py-2.5 text-sm font-medium text-foreground transition hover:text-gold"
                >
                  {t.nav[item.key]}
                </Link>
              ))}
            </nav>

            {/* Desktop search */}
            <div className="mx-auto hidden max-w-md flex-1 md:block lg:mx-6">
              <SearchBar />
            </div>

            {/* Actions */}
            <div className="ms-auto flex items-center gap-0.5 md:ms-0 lg:gap-1">
              {/* Mobile search toggle */}
              <button
                type="button"
                aria-label={t.header.openSearch}
                aria-expanded={mobileSearch}
                onClick={() => setMobileSearch((v) => !v)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:bg-surface-2 md:hidden"
              >
                {mobileSearch ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
              </button>

              <span className="hidden md:block">
                <LocaleToggle />
              </span>
              <span className="hidden md:block">
                <ThemeToggle />
              </span>

              <Link
                href={user ? "/account" : "/auth/login"}
                aria-label={t.header.account}
                title={t.header.account}
                className="grid h-10 w-10 place-items-center rounded-full text-foreground transition hover:bg-surface-2"
              >
                <User className={cn("h-5 w-5", user && "text-gold")} />
              </Link>

              <button
                type="button"
                aria-label={t.header.wishlist}
                onClick={() => setWishOpen(true)}
                className="relative hidden h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:bg-surface-2 sm:flex"
              >
                <Heart className="h-5 w-5" />
                <Badge n={wishlistIds.length} />
              </button>

              <button
                type="button"
                aria-label={t.header.cart}
                onClick={() => setCartOpen(true)}
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:bg-surface-2"
              >
                <ShoppingBag className="h-5 w-5" />
                <Badge n={count} />
              </button>
            </div>
          </div>

          {/* Mobile search overlay */}
          {mobileSearch && (
            <div className="border-t border-line bg-background px-4 py-3 md:hidden animate-fade-in">
              <SearchBar autoFocus onDone={() => setMobileSearch(false)} />
            </div>
          )}
        </div>
      </header>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <WishlistDrawer open={wishOpen} onClose={() => setWishOpen(false)} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}

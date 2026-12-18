"use client";

/* Professional footer: brand, navigation, help, legal, currency, payments. */
import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { useSettings } from "@/context/SettingsProvider";
import { CATEGORIES } from "@/lib/constants";
import { site } from "@/lib/site";
import { FacebookIcon, InstagramIcon, TikTokIcon, XIcon } from "@/components/ui/SocialIcons";
import type { CurrencyCode } from "@/types";

const SOCIALS = [
  { label: "Instagram", href: site.social.instagram, Icon: InstagramIcon },
  { label: "TikTok", href: site.social.tiktok, Icon: TikTokIcon },
  { label: "X", href: site.social.x, Icon: XIcon },
  { label: "Facebook", href: site.social.facebook, Icon: FacebookIcon },
];

export function Footer({ year }: { year: number }) {
  const { t, locale, currency, setCurrency } = useSettings();

  return (
    <footer className="border-t border-line bg-surface">
      <div className="container-site py-14 lg:py-18">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{t.footer.tagline}</p>
            <div className="mt-5 space-y-2.5 text-sm text-muted">
              <a href={`mailto:${site.email}`} className="flex items-center gap-2.5 transition hover:text-gold">
                <Mail className="h-4 w-4 text-gold" /> {site.email}
              </a>
              <a
                href={`tel:${site.phone.replace(/\s/g, "")}`}
                dir="ltr"
                className="flex items-center gap-2.5 transition hover:text-gold"
              >
                <Phone className="h-4 w-4 text-gold" /> {site.phone}
              </a>
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                {locale === "ar" ? site.address.ar : site.address.en}
              </p>
            </div>
            <div className="mt-5 flex gap-2">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-muted transition hover:border-gold hover:text-gold"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <nav className="lg:col-span-3" aria-label={t.footer.shopTitle}>
            <h3 className="mb-4 text-xs font-bold tracking-[0.2em] text-foreground uppercase">
              {t.footer.shopTitle}
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 lg:grid-cols-1">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/shop/${cat.slug}`}
                    className="text-start text-sm text-muted transition hover:text-gold"
                  >
                    {locale === "ar" ? cat.nameAr : cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Help */}
          <nav className="lg:col-span-2" aria-label={t.footer.helpTitle}>
            <h3 className="mb-4 text-xs font-bold tracking-[0.2em] text-foreground uppercase">
              {t.footer.helpTitle}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href={`mailto:${site.email}`} className="text-muted transition hover:text-gold">
                  {t.footer.contact}
                </a>
              </li>
              <li>
                <Link href="/legal/shipping" className="text-muted transition hover:text-gold">
                  {t.footer.shipping}
                </Link>
              </li>
              <li>
                <Link href="/legal/faq" className="text-muted transition hover:text-gold">
                  {t.footer.faq}
                </Link>
              </li>
              <li>
                <Link href="/shop?sort=popularity" className="text-muted transition hover:text-gold">
                  {t.nav.bestSellers}
                </Link>
              </li>
              <li>
                <Link href="/cart" className="text-muted transition hover:text-gold">
                  {t.cartPage.title}
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="text-muted transition hover:text-gold">
                  {t.wishlistPage.title}
                </Link>
              </li>
              <li>
                <Link href="/account" className="text-muted transition hover:text-gold">
                  {t.account.title}
                </Link>
              </li>
            </ul>
          </nav>

          {/* Company */}
          <nav className="lg:col-span-3" aria-label={t.footer.companyTitle}>
            <h3 className="mb-4 text-xs font-bold tracking-[0.2em] text-foreground uppercase">
              {t.footer.companyTitle}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/legal/about" className="text-muted transition hover:text-gold">
                  {t.footer.about}
                </Link>
              </li>
              <li>
                <Link href="/legal/privacy" className="text-muted transition hover:text-gold">
                  {t.footer.privacy}
                </Link>
              </li>
              <li>
                <Link href="/legal/terms" className="text-muted transition hover:text-gold">
                  {t.footer.terms}
                </Link>
              </li>
              <li>
                <Link href="/legal/shipping" className="text-muted transition hover:text-gold">
                  {t.footer.shipping}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-line">
        <div className="container-site flex flex-col items-center gap-4 py-5 md:flex-row md:justify-between">
          <div className="flex flex-col items-center gap-1 text-center text-xs text-muted md:flex-row md:gap-4 md:text-start">
            <span>{t.footer.rights.replace("{year}", String(year)).replace("{name}", site.name)}</span>
            <span className="hidden md:inline">·</span>
            <span>{t.footer.madeIn}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {/* Currency selector */}
            <label className="flex items-center gap-1.5 text-xs text-muted">
              <span className="sr-only sm:not-sr-only">{t.common.currency}</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="h-8 rounded-full border border-line bg-background px-2.5 text-xs font-semibold text-foreground focus:border-gold focus:outline-none"
              >
                <option value="SAR">SAR (ر.س)</option>
                <option value="USD">USD ($)</option>
                <option value="PKR">PKR (Rs)</option>
              </select>
            </label>

            {/* Payment methods */}
            <div className="flex items-center gap-1.5" aria-label={t.footer.paymentTitle}>
              <span className="rounded-md border border-line px-2 py-1 text-[10px] font-black tracking-wide text-[#1a1f71]">
                VISA
              </span>
              <span className="flex items-center gap-0.5 rounded-md border border-line px-1.5 py-1">
                <svg viewBox="0 0 24 16" className="h-3 w-4.5" aria-hidden="true">
                  <circle cx="9" cy="8" r="6.5" fill="#eb001b" />
                  <circle cx="15" cy="8" r="6.5" fill="#f79e1b" opacity="0.85" />
                </svg>
                <span className="sr-only">Mastercard</span>
              </span>
              <span className="rounded-md border border-line px-2 py-1 text-[10px] font-black tracking-wide text-[#007537]">
                mada
              </span>
              <span className="rounded-md border border-line px-2 py-1 text-[10px] font-bold tracking-wide text-foreground">
                Pay
              </span>
              <span className="rounded-md border border-line px-2 py-1 text-[10px] font-bold tracking-wide text-[#003087]">
                PayPal
              </span>
              <span className="rounded-md border border-line px-2 py-1 text-[10px] font-semibold tracking-wide text-muted">
                COD
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

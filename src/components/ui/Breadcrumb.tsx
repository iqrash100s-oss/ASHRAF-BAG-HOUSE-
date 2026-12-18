"use client";

/* Breadcrumbs: localized home label, arbitrary trail items. */
import Link from "next/link";
import { Fragment } from "react";
import { useSettings } from "@/context/SettingsProvider";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  const { t } = useSettings();

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-xs text-muted"
    >
      <Link href="/" className="transition hover:text-gold">
        {t.shop.breadcrumbHome}
      </Link>
      {items.map((item, i) => (
        <Fragment key={`${item.label}-${i}`}>
          <span aria-hidden="true">/</span>
          {item.href ? (
            <Link href={item.href} className="transition hover:text-gold">
              {item.label}
            </Link>
          ) : (
            <span className="text-foreground">{item.label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

"use client";

import Link from "next/link";
import { Compass } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";

export default function NotFound() {
  const { t } = useSettings();

  return (
    <div className="container-site flex min-h-[60vh] flex-col items-center justify-center gap-4 py-24 text-center">
      <span className="font-display text-7xl font-semibold text-gold/30">{t.notFound.code}</span>
      <h1 className="font-display text-3xl font-medium">{t.notFound.title}</h1>
      <p className="max-w-md text-sm leading-relaxed text-muted">{t.notFound.text}</p>
      <Link
        href="/"
        className="mt-2 inline-flex h-11 items-center gap-2 rounded-full bg-gold px-7 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover"
      >
        <Compass className="h-4 w-4" />
        {t.notFound.cta}
      </Link>
    </div>
  );
}

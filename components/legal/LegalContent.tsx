"use client";

/* Localized legal document renderer (privacy, terms, shipping, FAQ, about). */
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LEGAL_DOCS } from "@/i18n/legal";
import { useSettings } from "@/context/SettingsProvider";
import { formatDate } from "@/lib/format";

export function LegalContent({ slug }: { slug: string }) {
  const { locale, t } = useSettings();
  const entry = LEGAL_DOCS[slug];
  if (!entry) return null;
  const doc = locale === "ar" ? entry.ar : entry.en;

  return (
    <article className="container-site max-w-3xl py-16 lg:py-24">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-gold"
      >
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
        {t.legal.backToHome}
      </Link>

      <p className="eyebrow">Ashraf Bag House</p>
      <h1 className="mt-3 font-display text-4xl leading-tight font-medium tracking-tight">
        {doc.title}
      </h1>
      <p className="mt-2 text-sm text-muted-2">
        {t.legal.lastUpdated.replace("{date}", formatDate(doc.updated, locale))}
      </p>

      <p className="mt-7 text-[15px] leading-relaxed text-foreground/90">{doc.intro}</p>

      <div className="mt-8 space-y-8 border-t border-line pt-8">
        {doc.sections.map((section) => (
          <section key={section.h}>
            <h2 className="font-display text-xl font-medium text-foreground">{section.h}</h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{section.p}</p>
          </section>
        ))}
      </div>
    </article>
  );
}

"use client";

/* ============================================================
 * Shop by Category — PHASE 2: cards now link to real
 * SEO-friendly category pages (/shop/[slug]).
 * ============================================================ */
import Image from "next/image";
import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";
import { useSettings } from "@/context/SettingsProvider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

interface CategorySectionProps {
  counts: Record<string, number>;
}

export function CategorySection({ counts }: CategorySectionProps) {
  const { t, locale } = useSettings();

  return (
    <section id="categories" className="scroll-mt-28 py-16 lg:py-24">
      <div className="container-site">
        <Reveal>
          <SectionHeading
            eyebrow={t.sections.categories.eyebrow}
            title={t.sections.categories.title}
            subtitle={t.sections.categories.subtitle}
          />
        </Reveal>

        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6 lg:gap-4">
          {CATEGORIES.map((cat) => {
            const count = counts[cat.slug];
            return (
              <Reveal key={cat.slug}>
                <Link
                  href={`/shop/${cat.slug}`}
                  className="group relative block aspect-[3/4] overflow-hidden rounded-2xl transition-all duration-300 hover:ring-1 hover:ring-gold/50 hover:ring-offset-1 hover:ring-offset-background"
                >
                  <Image
                    src={cat.image}
                    alt={locale === "ar" ? cat.nameAr : cat.name}
                    fill
                    sizes="(max-width: 640px) 33vw, (max-width: 1024px) 25vw, 16vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="absolute inset-0 bg-linear-to-t from-black/80 via-black/25 to-transparent" />
                  <span className="absolute inset-x-2 bottom-2.5 text-center text-[12.5px] leading-tight font-semibold text-white sm:text-[13px]">
                    {locale === "ar" ? cat.nameAr : cat.name}
                    {count !== undefined && (
                      <span className="mt-0.5 block text-[10px] font-normal text-white/70">
                        {t.sections.categories.count.replace("{n}", String(count))}
                      </span>
                    )}
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

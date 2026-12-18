"use client";

/* Customer reviews section (sample data — Phase 7 moves to DB). */
import { BadgeCheck } from "lucide-react";
import { REVIEWS } from "@/lib/constants";
import { useSettings } from "@/context/SettingsProvider";
import { Rating } from "@/components/ui/Rating";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export function ReviewsSection() {
  const { t, locale } = useSettings();

  return (
    <section id="reviews" className="scroll-mt-28 bg-surface py-16 lg:py-24">
      <div className="container-site">
        <Reveal>
          <SectionHeading
            eyebrow={t.sections.reviews.eyebrow}
            title={t.sections.reviews.title}
            subtitle={t.sections.reviews.subtitle}
          />
        </Reveal>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {REVIEWS.map((review, i) => (
            <Reveal key={review.id} delay={(i % 3) * 80}>
              <figure className="flex h-full flex-col rounded-3xl border border-line bg-background p-6 transition hover:border-gold/40 hover:shadow-[0_12px_40px_rgba(0,0,0,0.05)]">
                <Rating value={review.rating} size="md" />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted">
                  “{locale === "ar" ? review.textAr : review.text}”
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-gold/15 text-sm font-bold text-gold">
                    {(locale === "ar" ? review.nameAr : review.name).charAt(0)}
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                      {locale === "ar" ? review.nameAr : review.name}
                      <BadgeCheck className="h-3.5 w-3.5 text-gold" />
                    </span>
                    <span className="block truncate text-xs text-muted-2">
                      {locale === "ar" ? review.roleAr : review.role}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

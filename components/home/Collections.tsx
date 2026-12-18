"use client";

/* Featured collections — clicking one filters the category grid. */
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { COLLECTIONS } from "@/lib/constants";
import { useSettings } from "@/context/SettingsProvider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { scrollToSection } from "@/lib/utils";

export function Collections() {
  const { t, locale } = useSettings();

  const explore = (category: string) => {
    window.dispatchEvent(new CustomEvent("abh:category", { detail: category }));
    window.setTimeout(() => scrollToSection("categories"), 60);
  };

  return (
    <section id="collections" className="scroll-mt-28 bg-surface py-16 lg:py-24">
      <div className="container-site">
        <Reveal>
          <SectionHeading
            eyebrow={t.sections.collections.eyebrow}
            title={t.sections.collections.title}
            subtitle={t.sections.collections.subtitle}
          />
        </Reveal>

        <div className="grid gap-5 md:grid-cols-3">
          {COLLECTIONS.map((col, i) => (
            <Reveal key={col.slug} delay={i * 90}>
              <button
                type="button"
                onClick={() => explore(col.category)}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-3xl text-start"
              >
                <Image
                  src={col.image}
                  alt={locale === "ar" ? col.nameAr : col.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-linear-to-t from-black/85 via-black/30 to-black/5" />
                <span className="absolute inset-x-5 bottom-5 flex flex-col gap-1.5 text-white">
                  <span className="text-[10px] font-bold tracking-[0.24em] text-[#e3c489] uppercase">
                    {locale === "ar" ? col.nameAr : col.name}
                  </span>
                  <span className="font-display text-2xl leading-tight font-medium">
                    {locale === "ar" ? col.descriptionAr : col.description}
                  </span>
                  <span className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-white/90 transition group-hover:text-[#e3c489]">
                    {t.sections.collections.explore}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                  </span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

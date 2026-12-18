"use client";

/* Full-bleed hero slider with localized slides and CTAs. */
import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { Button } from "@/components/ui/Button";
import { scrollToSection } from "@/lib/utils";
import { cn } from "@/lib/utils";

const SLIDE_IMAGES = ["/images/hero-1.jpg", "/images/hero-2.jpg"];
const AUTO_MS = 6500;

export function Hero() {
  const { t, dir } = useSettings();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slides = t.hero.slides;

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      AUTO_MS,
    );
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIndex((i) => (i + 1) % slides.length);

  const PrevIcon = dir === "rtl" ? ArrowRight : ArrowLeft;
  const NextIcon = dir === "rtl" ? ArrowLeft : ArrowRight;
  const slide = slides[index];

  return (
    <section
      aria-label="Ashraf Bag House hero"
      className="relative isolate overflow-hidden bg-foreground"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-[78vh] max-h-[860px] min-h-[540px]">
        {/* Images (crossfade) */}
        {SLIDE_IMAGES.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            priority={i === 0}
            sizes="100vw"
            className={cn(
              "object-cover transition-opacity duration-[1200ms] ease-in-out",
              i === index ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
        {/* Legibility overlay */}
        <div className="absolute inset-0 bg-linear-to-b from-black/65 via-black/25 to-black/75" />
        <div className="absolute inset-0 bg-linear-to-r from-black/55 via-transparent to-transparent rtl:bg-linear-to-l" />

        {/* Content */}
        <div className="container-site relative z-10 flex h-full flex-col justify-center pb-16 text-white">
          <div key={index} className="max-w-2xl animate-fade-up">
            <span className="inline-flex items-center rounded-full border border-white/40 bg-white/10 px-4 py-1.5 text-[11px] font-bold tracking-[0.22em] uppercase backdrop-blur-sm">
              {slide.badge}
            </span>
            <h1 className="mt-5 font-display text-5xl leading-[1.04] font-medium tracking-tight text-balance sm:text-6xl lg:text-[68px]">
              {slide.title}
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/85 sm:text-base">
              {slide.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                variant="primary"
                size="lg"
                onClick={() => scrollToSection("categories")}
              >
                {slide.ctaPrimary}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-white/45 bg-transparent text-white hover:border-white hover:text-white"
                onClick={() =>
                  scrollToSection(index === 0 ? "best-sellers" : "new-arrivals")
                }
              >
                {slide.ctaSecondary}
              </Button>
            </div>
          </div>
        </div>

        {/* Arrows */}
        <button
          type="button"
          aria-label={t.hero.prev}
          onClick={prev}
          className="absolute start-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/25 text-white backdrop-blur transition hover:bg-black/50 md:flex"
        >
          <PrevIcon className="h-5 w-5" />
        </button>
        <button
          type="button"
          aria-label={t.hero.next}
          onClick={next}
          className="absolute end-3 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/25 text-white backdrop-blur transition hover:bg-black/50 md:flex"
        >
          <NextIcon className="h-5 w-5" />
        </button>

        {/* Dots */}
        <div className="absolute inset-x-0 bottom-6 z-10 flex items-center justify-center gap-2.5">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={t.hero.slideLabel
                .replace("{i}", String(i + 1))
                .replace("{n}", String(slides.length))}
              onClick={() => setIndex(i)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                i === index ? "w-8 bg-gold" : "w-1.5 bg-white/50 hover:bg-white/80",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

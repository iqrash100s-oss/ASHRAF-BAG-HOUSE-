"use client";

/* Special offer band with live countdown + copyable code. */
import { useEffect, useState } from "react";
import { Check, Copy, Tag } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { scrollToSection } from "@/lib/utils";

const CODE = "WELCOME10";

function useCountdown() {
  const [left, setLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0); // end of month
      const diff = Math.max(0, end.getTime() - now.getTime());
      setLeft({
        d: Math.floor(diff / 86_400_000),
        h: Math.floor((diff / 3_600_000) % 24),
        m: Math.floor((diff / 60_000) % 60),
        s: Math.floor((diff / 1_000) % 60),
      });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return left;
}

export interface OfferOverride {
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  link: string;
  image: string;
}

export function OfferBanner({ override }: { override?: OfferOverride | null }) {
  const { t, locale } = useSettings();
  const { d, h, m, s } = useCountdown();
  const [copied, setCopied] = useState(false);
  const o = t.sections.offers;
  // Admin-managed banner overrides the i18n copy when present.
  const ovTitle = override
    ? locale === "ar"
      ? override.titleAr || null
      : override.titleEn || null
    : null;
  const ovSubtitle = override
    ? locale === "ar"
      ? override.subtitleAr || null
      : override.subtitleEn || null
    : null;
  const offerTitle = ovTitle ?? o.title;
  const offerSubtitle = ovSubtitle ?? o.subtitle;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  const units = [
    { v: d, l: o.units.days },
    { v: h, l: o.units.hours },
    { v: m, l: o.units.mins },
    { v: s, l: o.units.secs },
  ];

  return (
    <section id="offers" className="scroll-mt-28 py-16 lg:py-24">
      <div className="container-site">
        <Reveal>
          <div
            className="relative overflow-hidden rounded-3xl bg-foreground bg-cover bg-center px-7 py-12 text-background lg:px-16 lg:py-16"
            style={
              override?.image
                ? {
                    backgroundImage: `linear-gradient(90deg, rgba(14,13,11,0.92), rgba(14,13,11,0.75)), url(${override.image})`,
                  }
                : undefined
            }
          >
            {/* Gold glow */}
            <div
              aria-hidden
              className="pointer-events-none absolute -top-32 end-[-5rem] h-80 w-80 rounded-full bg-gold/25 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-40 start-[-2.5rem] h-96 w-96 rounded-full bg-gold/10 blur-3xl"
            />

            <div className="relative grid items-center gap-10 lg:grid-cols-2">
              <div>
                <p className="text-xs font-bold tracking-[0.24em] text-[#e3c489] uppercase">
                  {o.eyebrow}
                </p>
                <h2 className="mt-3 font-display text-3xl leading-tight font-medium text-white sm:text-4xl lg:text-[44px]">
                  {offerTitle}
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70">
                  {offerSubtitle}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {override?.link ? (
                    <Button variant="primary" size="lg" href={override.link}>
                      <Tag className="h-4 w-4" />
                      {o.cta}
                    </Button>
                  ) : (
                    <Button variant="primary" size="lg" onClick={() => scrollToSection("categories")}>
                      <Tag className="h-4 w-4" />
                      {o.cta}
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={copyCode}
                    className="group flex h-12 items-center gap-2 rounded-full border border-dashed border-[#e3c489]/70 px-5 text-sm font-bold tracking-[0.14em] text-[#e3c489] transition hover:bg-[#e3c489]/10"
                    aria-label={o.copyCode}
                  >
                    {CODE}
                    {copied ? (
                      <Check className="h-4 w-4 text-green-400" />
                    ) : (
                      <Copy className="h-4 w-4 opacity-70" />
                    )}
                  </button>
                  {copied && (
                    <span className="text-xs font-medium text-green-400 animate-fade-in">
                      {o.copied}
                    </span>
                  )}
                </div>
              </div>

              {/* Countdown */}
              <div className="lg:justify-self-end">
                <p className="mb-3 text-[11px] font-bold tracking-[0.2em] text-white/50 uppercase">
                  {o.endsIn}
                </p>
                <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
                  {units.map((u) => (
                    <div
                      key={u.l}
                      className="flex min-w-16 flex-col items-center rounded-2xl border border-white/15 bg-white/8 px-2 py-4 backdrop-blur sm:min-w-20"
                    >
                      <span className="font-display text-3xl leading-none font-semibold text-[#e3c489] tabular-nums sm:text-4xl">
                        {String(u.v).padStart(2, "0")}
                      </span>
                      <span className="mt-2 text-[10px] font-semibold tracking-widest text-white/60 uppercase">
                        {u.l}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

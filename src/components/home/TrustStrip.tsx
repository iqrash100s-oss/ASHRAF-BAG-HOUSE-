"use client";

import { Award, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";

const ICONS = [Truck, RotateCcw, ShieldCheck, Award];

/** Value-proposition strip beneath the hero. */
export function TrustStrip() {
  const { t } = useSettings();

  return (
    <section className="border-b border-line bg-surface" aria-label="Store benefits">
      <div className="container-site grid grid-cols-2 gap-x-4 gap-y-6 py-7 lg:grid-cols-4 lg:gap-8">
        {t.trust.items.map((item, i) => {
          const Icon = ICONS[i] ?? Truck;
          return (
            <div key={item.title} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/12 text-gold">
                <Icon className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-semibold text-foreground">{item.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-muted">{item.text}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

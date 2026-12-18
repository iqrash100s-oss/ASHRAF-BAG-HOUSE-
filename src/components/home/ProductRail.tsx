"use client";

import type { Product } from "@/types";
import { ProductCard } from "@/components/products/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { useSettings } from "@/context/SettingsProvider";

interface ProductRailProps {
  id: "best-sellers" | "new-arrivals";
  products: Product[];
}

/** Homepage product rail — labels localized from the dictionary. */
export function ProductRail({ id, products }: ProductRailProps) {
  const { t } = useSettings();
  const copy = id === "best-sellers" ? t.sections.bestSellers : t.sections.newArrivals;

  return (
    <section id={id} className="scroll-mt-28 py-14 lg:py-18">
      <div className="container-site">
        <Reveal>
          <SectionHeading eyebrow={copy.eyebrow} title={copy.title} subtitle={copy.subtitle} />
        </Reveal>
        <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5">
          {products.map((product, i) => (
            <Reveal key={product.id} delay={(i % 4) * 70}>
              <ProductCard product={product} priority={i < 4} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

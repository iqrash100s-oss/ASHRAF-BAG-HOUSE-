"use client";

/* Localized product header: breadcrumb, brand, name, rating, description + purchase panel. */
import type { Product } from "@/types";
import { useSettings } from "@/context/SettingsProvider";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Rating } from "@/components/ui/Rating";
import { ProductPurchase } from "./ProductPurchase";

interface ProductInfoProps {
  product: Product;
  category: { slug: string; name: string; nameAr: string } | null;
}

export function ProductInfo({ product, category }: ProductInfoProps) {
  const { t, locale } = useSettings();
  const name = locale === "ar" ? product.nameAr : product.name;
  const description =
    (locale === "ar" ? product.descriptionAr : product.description) || product.description;

  const crumbs = [
    { label: t.shop.title, href: "/shop" },
    ...(category
      ? [
          {
            label: locale === "ar" ? category.nameAr : category.name,
            href: `/shop/${category.slug}`,
          },
        ]
      : []),
    { label: name },
  ];

  return (
    <div className="flex flex-col gap-5">
      <Breadcrumb items={crumbs} />

      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
        {product.brand}
      </p>

      <h1 className="font-display text-3xl font-medium leading-tight tracking-tight md:text-4xl">
        {name}
      </h1>

      <div className="flex flex-wrap items-center gap-4">
        <Rating value={product.rating} count={product.reviewCount} size="md" />
      </div>

      <p className="max-w-prose leading-relaxed text-muted">{description}</p>

      <ProductPurchase product={product} />
    </div>
  );
}

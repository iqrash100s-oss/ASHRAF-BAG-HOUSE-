import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { parseShopParams } from "@/lib/shop-params";
import { getFilteredProducts, getShopOptions } from "@/lib/products";
import { CATEGORIES } from "@/lib/constants";
import { absoluteUrl, site } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) return {};
  return {
    title: category.name,
    description: `Shop ${category.name} at Ashraf Bag House — premium quality, free shipping over SAR 300 and 30-day easy returns.`,
    alternates: { canonical: `/shop/${slug}` },
    openGraph: {
      title: `${category.name} | ${site.name}`,
      images: [{ url: category.image }],
    },
  };
}

export const instant = false;

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();

  const sp = await searchParams;
  const filters = { ...parseShopParams(sp), category: slug };

  const [{ items, total }, options] = await Promise.all([
    getFilteredProducts(filters),
    getShopOptions(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Shop", item: absoluteUrl("/shop") },
      { "@type": "ListItem", position: 3, name: category.name, item: absoluteUrl(`/shop/${slug}`) },
    ],
  };

  return (
    <div className="container-site py-10 lg:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ShopBrowser filters={filters} options={options} products={items} total={total} />
    </div>
  );
}

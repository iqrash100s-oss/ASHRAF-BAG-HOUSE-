import type { Metadata } from "next";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { parseShopParams } from "@/lib/shop-params";
import { getFilteredProducts, getShopOptions } from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop All Bags",
  description:
    "Shop all bags at Ashraf Bag House — handbags, backpacks, laptop bags, travel bags, wallets and accessories. Free shipping over SAR 300, 30-day returns.",
  alternates: { canonical: "/shop" },
};

// Query-driven page: blocking searchParams read is acceptable here
// (Next16 instant-shell guidance).
export const instant = false;

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ShopPage({ searchParams }: Props) {
  const sp = await searchParams;
  const filters = parseShopParams(sp);

  const [{ items, total }, options] = await Promise.all([
    getFilteredProducts(filters),
    getShopOptions(),
  ]);

  return (
    <div className="container-site py-10 lg:py-14">
      <ShopBrowser filters={filters} options={options} products={items} total={total} />
    </div>
  );
}

import type { Metadata } from "next";
import { searchProducts } from "@/lib/products";
import { SearchResults } from "@/components/shop/SearchResults";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false }, // search result pages are not indexed
};

export const instant = false;

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  const q = (raw ?? "").trim();
  const products = q ? await searchProducts(q, 48) : [];

  return (
    <div className="container-site py-10 lg:py-14">
      <SearchResults q={q} products={products} />
    </div>
  );
}

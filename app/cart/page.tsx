import type { Metadata } from "next";
import { getBestSellers } from "@/lib/products";
import { CartPageContent } from "@/components/cart/CartPageContent";

export const metadata: Metadata = {
  title: "Shopping Bag",
  robots: { index: false }, // private page
  alternates: { canonical: "/cart" },
};

export default async function CartPage() {
  const suggestions = await getBestSellers(4);

  return (
    <div className="container-site py-10 lg:py-14">
      <CartPageContent suggestions={suggestions} />
    </div>
  );
}

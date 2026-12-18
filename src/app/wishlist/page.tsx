import type { Metadata } from "next";
import { WishlistPageContent } from "@/components/cart/WishlistPageContent";

export const metadata: Metadata = {
  title: "Wishlist",
  robots: { index: false }, // private page
  alternates: { canonical: "/wishlist" },
};

export default function WishlistPage() {
  return (
    <div className="container-site py-10 lg:py-14">
      <WishlistPageContent />
    </div>
  );
}

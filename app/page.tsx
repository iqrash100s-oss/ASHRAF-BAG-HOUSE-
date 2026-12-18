import { Hero } from "@/components/home/Hero";
import { site } from "@/lib/site";
import { TrustStrip } from "@/components/home/TrustStrip";
import { CategorySection } from "@/components/home/CategorySection";
import { ProductRail } from "@/components/home/ProductRail";
import { Collections } from "@/components/home/Collections";
import { OfferBanner } from "@/components/home/OfferBanner";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { Newsletter } from "@/components/home/Newsletter";
import { InstagramSection } from "@/components/home/InstagramSection";
import {
  getCategoryCounts,
  getBestSellers,
  getNewArrivals,
} from "@/lib/products";
import { getOfferBanner } from "@/lib/settings";

/* ============================================================
 * HOMEPAGE — server component reading live data from
 * PostgreSQL (falls back to the sample catalog if DB is down).
 * ============================================================ */
export default async function HomePage() {
  const [bestSellers, newArrivals, counts, offerBanner] = await Promise.all([
    getBestSellers(8),
    getNewArrivals(4),
    getCategoryCounts(),
    getOfferBanner(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: site.name,
        url: site.url,
        inLanguage: ["en", "ar"],
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${site.url}/search?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        name: site.name,
        url: site.url,
        logo: `${site.url}/icon.svg`,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          email: "care@ashrafbaghouse.com",
          availableLanguage: ["en", "ar"],
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero />
      <TrustStrip />
      <CategorySection counts={counts} />
      <div className="bg-surface">
        <ProductRail id="best-sellers" products={bestSellers} />
      </div>
      <ProductRail id="new-arrivals" products={newArrivals} />
      <Collections />
      <OfferBanner override={offerBanner} />
      <ReviewsSection />
      <Newsletter />
      <InstagramSection />
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllProducts, getProductBySlug, getRelatedProducts } from "@/lib/products";
import { listReviews, canReview, getUserReview } from "@/lib/reviews";
import { getSessionUser } from "@/lib/auth";
import { CATEGORIES } from "@/lib/constants";
import { absoluteUrl, site } from "@/lib/site";
import { Gallery } from "@/components/product/Gallery";
import { ProductInfo } from "@/components/product/ProductInfo";
import { ProductReviews } from "@/components/product/ProductReviews";
import { RelatedSection } from "@/components/product/RelatedSection";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const products = await getAllProducts();
    return products.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  const description = product.description.slice(0, 155);
  return {
    title: product.name,
    description,
    alternates: { canonical: `/product/${slug}` },
    openGraph: {
      title: `${product.name} | ${site.name}`,
      description,
      type: "website",
      images: product.images[0] ? [{ url: product.images[0] }] : [],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 4);

  // Phase7: live reviews + the viewer's submission access.
  const [reviews, session] = await Promise.all([
    listReviews(product.id),
    getSessionUser(),
  ]);
  const access = session
    ? {
        signedIn: true,
        canReview: await canReview(session.id, product.id),
        existing: await getUserReview(session.id, product.id),
      }
    : { signedIn: false, canReview: false, existing: null };

  // Resolve the primary category (for breadcrumbs + links).
  const categoryName = product.categories[0];
  const category = categoryName
    ? CATEGORIES.find((c) => c.name === categoryName || c.nameAr === categoryName) ?? null
    : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description,
    brand: { "@type": "Brand", name: product.brand },
    image: product.images.map((u) => absoluteUrl(u)),
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "SAR",
      price: ((product.discountPrice ?? product.price) / 100).toFixed(2),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: absoluteUrl(`/product/${slug}`),
    },
    // Phase 8: breadcrumb + real review nodes (rich results).
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        {
          "@type": "ListItem",
          position: 2,
          name: category?.name ?? "Shop",
          item: absoluteUrl(category ? `/shop/${category.slug}` : "/shop"),
        },
        {
          "@type": "ListItem",
          position: 3,
          name: product.name,
          item: absoluteUrl(`/product/${slug}`),
        },
      ],
    },
    review: reviews.slice(0, 10).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.name },
      reviewRating: {
        "@type": "Rating",
        ratingValue: r.rating,
        bestRating: 5,
        worstRating: 1,
      },
      datePublished: r.createdAt.slice(0, 10),
      ...(r.title ? { name: r.title } : {}),
      reviewBody: r.body,
    })),
  };

  return (
    <div className="container-site py-8 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <Gallery images={product.images} alt={`${product.name} / ${product.nameAr}`} />
        <ProductInfo product={product} category={category} />
      </div>

      <ProductReviews
        productId={product.id}
        rating={product.rating}
        count={product.reviewCount}
        reviews={reviews}
        access={access}
      />

      <RelatedSection products={related} categorySlug={category?.slug ?? null} />
    </div>
  );
}

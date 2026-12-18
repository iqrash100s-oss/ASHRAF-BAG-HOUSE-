/* ============================================================
 * Review system (Phase 7).
 *  • Verified purchases only — the buyer of THIS product can review
 *    (cancelled/refunded orders don't qualify)
 *  • One review per user per product (upsert)
 *  • Auto-published; product.rating / reviewCount recomputed on write
 * ============================================================ */
import { prisma } from "./db";

export class ReviewError extends Error {
  constructor(
    public code: "not_purchased" | "not_found" | "invalid",
    message?: string,
  ) {
    super(message ?? code);
  }
}

export interface ReviewView {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  name: string;
  createdAt: string; // ISO
}

/** Published reviews for a product, newest first. */
export async function listReviews(productId: string): Promise<ReviewView[]> {
  const rows = await prisma.review.findMany({
    where: { productId, isPublished: true },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      rating: true,
      title: true,
      body: true,
      createdAt: true,
      user: { select: { name: true } },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    rating: r.rating,
    title: r.title,
    body: r.body,
    name: r.user?.name ?? "Customer",
    createdAt: r.createdAt.toISOString(),
  }));
}

/** Has this user bought the product (excluding cancelled/refunded)? */
export async function canReview(
  userId: string,
  productId: string,
): Promise<boolean> {
  const count = await prisma.orderItem.count({
    where: {
      productId,
      order: {
        userId,
        status: { notIn: ["CANCELLED", "REFUNDED"] },
      },
    },
  });
  return count > 0;
}

/** The user's existing review for prefill (null if none). */
export async function getUserReview(
  userId: string,
  productId: string,
): Promise<{ rating: number; title: string | null; body: string } | null> {
  const row = await prisma.review.findUnique({
    where: { productId_userId: { productId, userId } },
    select: { rating: true, title: true, body: true },
  });
  return row;
}

/** Upsert the user's review (verified path) and refresh product rating. */
export async function submitReview(
  userId: string,
  productId: string,
  data: { rating: number; title?: string; body: string },
): Promise<void> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!product) throw new ReviewError("not_found");

  if (!(await canReview(userId, productId))) {
    throw new ReviewError("not_purchased");
  }

  await prisma.review.upsert({
    where: { productId_userId: { productId, userId } },
    update: {
      rating: data.rating,
      title: data.title?.trim() || null,
      body: data.body.trim(),
      isPublished: true,
    },
    create: {
      productId,
      userId,
      rating: data.rating,
      title: data.title?.trim() || null,
      body: data.body.trim(),
      isPublished: true,
    },
  });

  await recomputeRating(productId);
}

/** Derive product.rating + reviewCount from published reviews. */
async function recomputeRating(productId: string): Promise<void> {
  const agg = await prisma.review.aggregate({
    where: { productId, isPublished: true },
    _avg: { rating: true },
    _count: true,
  });
  await prisma.product.update({
    where: { id: productId },
    data: {
      rating: Math.round((agg._avg.rating ?? 0) * 10) / 10,
      reviewCount: agg._count,
    },
  });
}

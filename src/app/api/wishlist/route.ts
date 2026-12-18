/* ============================================================
 * /api/wishlist — guest wishlist persistence (Phase 3).
 *   GET    → { ids }   current saved product ids (never sets cookies)
 *   POST   → { ids }   save one ({productId}) or bulk ({productIds:[…]})
 *   DELETE → { ids }   unsave ?productId=…
 * ============================================================ */
import { NextRequest, NextResponse } from "next/server";
import { addWishlistSchema } from "@/lib/validation";
import {
  addWishlist,
  ensureOwner,
  getWishlistIds,
  removeWishlist,
  resolveOwner,
} from "@/lib/cart";

export async function GET() {
  try {
    const owner = await resolveOwner();
    if (!owner) return NextResponse.json({ ids: [] });
    return NextResponse.json({ ids: await getWishlistIds(owner) });
  } catch (err) {
    console.error("[api/wishlist GET]", err);
    return NextResponse.json({ ids: [], error: "wishlist_unavailable" }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = addWishlistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "invalid_body" }, { status: 400 });
    }

    const owner = await ensureOwner();
    const ids = "productIds" in parsed.data ? parsed.data.productIds : [parsed.data.productId];

    try {
      for (const id of ids) await addWishlist(owner, id);
    } catch (err) {
      if (err instanceof Error && err.message === "PRODUCT_UNAVAILABLE") {
        return NextResponse.json({ error: "product_unavailable" }, { status: 409 });
      }
      throw err;
    }
    return NextResponse.json({ ids: await getWishlistIds(owner) });
  } catch (err) {
    console.error("[api/wishlist POST]", err);
    return NextResponse.json({ error: "wishlist_unavailable" }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const productId = request.nextUrl.searchParams.get("productId");
    if (!productId) {
      return NextResponse.json({ error: "missing_productId" }, { status: 400 });
    }
    const owner = await ensureOwner();
    await removeWishlist(owner, productId);
    return NextResponse.json({ ids: await getWishlistIds(owner) });
  } catch (err) {
    console.error("[api/wishlist DELETE]", err);
    return NextResponse.json({ error: "wishlist_unavailable" }, { status: 503 });
  }
}

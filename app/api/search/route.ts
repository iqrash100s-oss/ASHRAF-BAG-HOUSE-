import { NextRequest, NextResponse } from "next/server";
import { searchProducts } from "@/lib/products";

/** GET /api/search?q=tote — live search suggestions (used by the header). */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  try {
    const items = await searchProducts(q, 8);
    return NextResponse.json({ items });
  } catch (err) {
    console.error("[api/search]", err);
    return NextResponse.json({ items: [] }, { status: 500 });
  }
}

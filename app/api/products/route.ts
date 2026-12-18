import { NextRequest, NextResponse } from "next/server";
import { getProductsByIds } from "@/lib/products";

/** GET /api/products?ids=p-001,p-002 — fetch specific products (wishlist drawer). */
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("ids") ?? "";
  const ids = raw.split(",").map((s) => s.trim()).filter(Boolean);
  if (ids.length === 0) return NextResponse.json({ items: [] });
  if (ids.length > 50) {
    return NextResponse.json({ error: "Too many ids" }, { status: 400 });
  }
  try {
    const items = await getProductsByIds(ids);
    return NextResponse.json({ items });
  } catch (err) {
    console.error("[api/products]", err);
    return NextResponse.json({ items: [] }, { status: 500 });
  }
}

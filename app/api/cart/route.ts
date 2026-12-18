/* ============================================================
 * /api/cart — guest cart persistence (Phase 3).
 *   GET    → { items }            current hydrated lines
 *   POST   → { items }            add one line ({productId,…}) or
 *                                 bulk push ({lines:[…]}) — idempotent upsert-by-line
 *   PUT    → { items }            replace whole cart (hydration merge)
 *   PATCH  → { items }            set quantity ({lineId, qty}; 0 = remove)
 *   DELETE → { items }            remove ?lineId=… or clear with ?clear=1
 * ============================================================ */
import { NextRequest, NextResponse } from "next/server";
import {
  addToCartSchema,
  replaceCartSchema,
  updateCartSchema,
} from "@/lib/validation";
import {
  addLine,
  clearLines,
  ensureOwner,
  getCartLines,
  removeLine,
  replaceLines,
  resolveOwner,
  setLineQty,
  type Owner,
} from "@/lib/cart";

async function respond(owner: Owner) {
  return NextResponse.json({ items: await getCartLines(owner) });
}

export async function GET() {
  try {
    const owner = await resolveOwner();
    if (!owner) return NextResponse.json({ items: [] });
    return await respond(owner);
  } catch (err) {
    console.error("[api/cart GET]", err);
    return NextResponse.json({ items: [], error: "cart_unavailable" }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = addToCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "invalid_body" }, { status: 400 });
    }

    const owner = await ensureOwner();
    const lines = "lines" in parsed.data ? parsed.data.lines : [parsed.data];

    try {
      for (const line of lines) await addLine(owner, line);
    } catch (err) {
      if (err instanceof Error && err.message === "PRODUCT_UNAVAILABLE") {
        return NextResponse.json({ error: "product_unavailable" }, { status: 409 });
      }
      throw err;
    }
    return await respond(owner);
  } catch (err) {
    console.error("[api/cart POST]", err);
    return NextResponse.json({ error: "cart_unavailable" }, { status: 503 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = replaceCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "invalid_body" }, { status: 400 });
    }
    const owner = await ensureOwner();
    await replaceLines(owner, parsed.data.lines);
    return await respond(owner);
  } catch (err) {
    console.error("[api/cart PUT]", err);
    return NextResponse.json({ error: "cart_unavailable" }, { status: 503 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = updateCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "invalid_body" }, { status: 400 });
    }
    const owner = await ensureOwner();
    await setLineQty(owner, parsed.data.lineId, parsed.data.qty);
    return await respond(owner);
  } catch (err) {
    console.error("[api/cart PATCH]", err);
    return NextResponse.json({ error: "cart_unavailable" }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const owner = await ensureOwner();
    const lineId = request.nextUrl.searchParams.get("lineId");
    const clear = request.nextUrl.searchParams.get("clear");

    if (clear === "1") await clearLines(owner);
    else if (lineId) await removeLine(owner, lineId);
    else await clearLines(owner);

    return await respond(owner);
  } catch (err) {
    console.error("[api/cart DELETE]", err);
    return NextResponse.json({ error: "cart_unavailable" }, { status: 503 });
  }
}

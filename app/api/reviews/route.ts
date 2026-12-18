/* POST /api/reviews — verified-purchase review submission (Phase 7). */
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, assertSameOrigin, clientIp } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { reviewSchema } from "@/lib/validation";
import { submitReview, ReviewError } from "@/lib/reviews";

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    if (!(await assertSameOrigin(request))) {
      return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    }
    const ip = await clientIp();
    if (!rateLimit(`review:${ip}`, 5, 60_000)) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "validation_error" }, { status: 400 });
    }

    await submitReview(user.id, parsed.data.productId, {
      rating: parsed.data.rating,
      title: parsed.data.title,
      body: parsed.data.body,
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    if (err instanceof ReviewError) {
      if (err.code === "not_found") {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
      }
      return NextResponse.json({ error: err.code }, { status: 403 });
    }
    console.error("[api/reviews]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

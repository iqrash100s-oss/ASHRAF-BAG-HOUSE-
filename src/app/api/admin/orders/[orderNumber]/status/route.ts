/* POST /api/admin/orders/[orderNumber]/status — workflow transition.
 * Validates against TRANSITIONS; stock restore / payment flips are
 * handled inside transitionOrder(). */
import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin, assertSameOrigin, clientIp } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { orderStatusSchema } from "@/lib/validation";
import { transitionOrder } from "@/lib/orders";

export async function POST(
  request: NextRequest,
  ctx: { params: Promise<{ orderNumber: string }> },
) {
  try {
    const admin = await getSessionAdmin();
    if (!admin) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    if (!(await assertSameOrigin(request))) {
      return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    }
    const ip = await clientIp();
    if (!rateLimit(`admin:${ip}`, 60, 60_000)) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }

    const { orderNumber } = await ctx.params;
    const body = await request.json().catch(() => null);
    const parsed = orderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "validation_error" }, { status: 400 });
    }

    const result = await transitionOrder(orderNumber, parsed.data.status, {
      note: parsed.data.note,
      actor: admin.email,
    });

    if (!result.ok) {
      if (result.error === "not_found") {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
      }
      return NextResponse.json(
        { error: result.error, status: result.status },
        { status: 409 },
      );
    }
    return NextResponse.json({ ok: true, status: result.status });
  } catch (err) {
    console.error("[api/admin/orders/status]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

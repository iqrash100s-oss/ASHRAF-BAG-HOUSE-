/* POST /api/admin/banners — create a banner (announcement | offer). */
import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin, assertSameOrigin, clientIp } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { bannerSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const admin = await getSessionAdmin();
    if (!admin) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    if (!(await assertSameOrigin(request))) {
      return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    }
    const ip = await clientIp();
    if (!rateLimit(`admin:${ip}`, 30, 60_000)) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    const parsed = bannerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "validation_error", issues: parsed.error.issues.slice(0, 3) },
        { status: 400 },
      );
    }

    const { prisma } = await import("@/lib/db");
    const banner = await prisma.banner.create({ data: parsed.data });
    return NextResponse.json({ banner: { id: banner.id } }, { status: 201 });
  } catch (err) {
    console.error("[api/admin/banners]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

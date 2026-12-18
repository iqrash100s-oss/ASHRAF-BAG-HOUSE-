/* PATCH / DELETE /api/admin/banners/[id] — edit or remove a banner. */
import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin, assertSameOrigin, clientIp } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { bannerSchema } from "@/lib/validation";

async function guard(request: NextRequest) {
  const admin = await getSessionAdmin();
  if (!admin) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!(await assertSameOrigin(request))) {
    return NextResponse.json({ error: "bad_origin" }, { status: 403 });
  }
  const ip = await clientIp();
  if (!rateLimit(`admin:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }
  return null;
}

export async function PATCH(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const denied = await guard(request);
  if (denied) return denied;

  try {
    const { id } = await ctx.params;
    const body = await request.json().catch(() => null);
    const parsed = bannerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "validation_error", issues: parsed.error.issues.slice(0, 3) },
        { status: 400 },
      );
    }

    const { prisma } = await import("@/lib/db");
    const existing = await prisma.banner.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) return NextResponse.json({ error: "not_found" }, { status: 404 });

    await prisma.banner.update({ where: { id }, data: parsed.data });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/banners/[id]] PATCH", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const denied = await guard(request);
  if (denied) return denied;

  try {
    const { id } = await ctx.params;
    const { prisma } = await import("@/lib/db");
    const existing = await prisma.banner.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) return NextResponse.json({ error: "not_found" }, { status: 404 });
    await prisma.banner.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/banners/[id]] DELETE", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

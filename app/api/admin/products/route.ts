/* POST /api/admin/products — create a product (Phase 6 inventory). */
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getSessionAdmin, assertSameOrigin, clientIp } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { adminProductSchema } from "@/lib/validation";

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
    const parsed = adminProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "validation_error", issues: parsed.error.issues.slice(0, 3) },
        { status: 400 },
      );
    }
    const input = parsed.data;

    const { prisma } = await import("@/lib/db");
    const product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          name: input.name,
          nameAr: input.nameAr,
          slug: input.slug,
          description: input.description,
          descriptionAr: input.descriptionAr,
          price: input.price,
          discountPrice: input.discountPrice,
          stock: input.stock,
          sku: input.sku,
          published: input.published,
          colors: input.colors,
          sizes: input.sizes,
          images: {
            create: input.images.map((url, i) => ({ url, sortOrder: i })),
          },
          categories: { connect: input.categoryIds.map((id) => ({ id })) },
        },
      });
      return created;
    });

    return NextResponse.json(
      { product: { id: product.id, slug: product.slug } },
      { status: 201 },
    );
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      const field = Array.isArray(err.meta?.target)
        ? String(err.meta.target[0])
        : "field";
      return NextResponse.json(
        { error: "conflict", field },
        { status: 409 },
      );
    }
    console.error("[api/admin/products]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

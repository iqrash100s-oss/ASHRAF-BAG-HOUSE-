/* ============================================================
 * /api/account/addresses — CRUD for the signed-in user's addresses.
 *   POST   { address }            create (isDefault unsets siblings)
 *   PATCH  ?id=… { address }      update (ownership enforced via userId)
 *   DELETE ?id=…                  delete
 * ============================================================ */
import { NextRequest, NextResponse } from "next/server";
import { addressSchema } from "@/lib/validation";
import { assertSameOrigin, getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

async function unsetDefault(userId: string) {
  await prisma.address.updateMany({
    where: { userId, isDefault: true },
    data: { isDefault: false },
  });
}

export async function POST(request: NextRequest) {
  try {
    if (!(await assertSameOrigin(request))) {
      return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    }
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const body = await request.json().catch(() => null);
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "validation_error" }, { status: 400 });
    }
    const a = parsed.data;

    const count = await prisma.address.count({ where: { userId: user.id } });
    const makeDefault = a.isDefault || count === 0; // first address is default
    if (makeDefault) await unsetDefault(user.id);

    const address = await prisma.address.create({
      data: {
        userId: user.id,
        label: a.label || null,
        fullName: a.fullName,
        phone: a.phone,
        line1: a.line1,
        line2: a.line2 || null,
        city: a.city,
        region: a.region || null,
        postalCode: a.postalCode || null,
        country: a.country || "SA",
        isDefault: makeDefault,
      },
    });
    return NextResponse.json({ address });
  } catch (err) {
    console.error("[api/account/addresses POST]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    if (!(await assertSameOrigin(request))) {
      return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    }
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const id = request.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 });

    const body = await request.json().catch(() => null);
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "validation_error" }, { status: 400 });
    }
    const a = parsed.data;

    if (a.isDefault) await unsetDefault(user.id);

    // userId in the filter = ownership enforced atomically.
    const res = await prisma.address.updateMany({
      where: { id, userId: user.id },
      data: {
        label: a.label || null,
        fullName: a.fullName,
        phone: a.phone,
        line1: a.line1,
        line2: a.line2 || null,
        city: a.city,
        region: a.region || null,
        postalCode: a.postalCode || null,
        country: a.country || "SA",
        ...(a.isDefault ? { isDefault: true } : {}),
      },
    });
    if (res.count === 0) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/account/addresses PATCH]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!(await assertSameOrigin(request))) {
      return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    }
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const id = request.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 });

    const res = await prisma.address.deleteMany({ where: { id, userId: user.id } });
    if (res.count === 0) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/account/addresses DELETE]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

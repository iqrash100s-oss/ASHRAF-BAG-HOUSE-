/* PATCH /api/account/profile — update the signed-in user's name/phone. */
import { NextRequest, NextResponse } from "next/server";
import { profileSchema } from "@/lib/validation";
import { assertSameOrigin, getSessionUser, type SafeUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PATCH(request: NextRequest) {
  try {
    if (!(await assertSameOrigin(request))) {
      return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    }
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const body = await request.json().catch(() => null);
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "validation_error" }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { name: parsed.data.name, phone: parsed.data.phone || null },
    });

    const safe: SafeUser = {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      phone: updated.phone,
      role: updated.role,
      createdAt: updated.createdAt,
    };
    return NextResponse.json({ user: safe });
  } catch (err) {
    console.error("[api/account/profile]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

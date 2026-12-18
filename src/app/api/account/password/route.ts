/* POST /api/account/password — change password (verifies the current one,
 * keeps this session alive, revokes every other session). */
import { NextRequest, NextResponse } from "next/server";
import { changePasswordSchema } from "@/lib/validation";
import {
  assertSameOrigin,
  currentRawToken,
  destroyOtherSessions,
  getSessionUser,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    if (!(await assertSameOrigin(request))) {
      return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    }
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const body = await request.json().catch(() => null);
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "validation_error" }, { status: 400 });
    }

    const record = await prisma.user.findUnique({
      where: { id: user.id },
      select: { passwordHash: true },
    });
    if (!record || !(await verifyPassword(parsed.data.currentPassword, record.passwordHash))) {
      return NextResponse.json({ error: "wrong_password" }, { status: 401 });
    }

    const passwordHash = await hashPassword(parsed.data.newPassword);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });

    const raw = await currentRawToken();
    await destroyOtherSessions(user.id, raw ?? undefined);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/account/password]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

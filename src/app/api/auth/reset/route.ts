/* POST /api/auth/reset — consume a reset token, set the new password,
 * and revoke every existing session of that account. */
import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { resetSchema } from "@/lib/validation";
import { assertSameOrigin, clientIp, destroyOtherSessions, hashPassword } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    if (!(await assertSameOrigin(request))) {
      return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    }
    const ip = await clientIp();
    if (!rateLimit(`reset:${ip}`, 10, 60_000)) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "validation_error" }, { status: 400 });
    }

    const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
    const record = await prisma.passwordReset.findUnique({
      where: { token: tokenHash },
    });
    if (!record || record.usedAt || record.expiresAt < new Date()) {
      return NextResponse.json({ error: "invalid_token" }, { status: 400 });
    }

    const passwordHash = await hashPassword(parsed.data.password);
    await prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    });
    await prisma.passwordReset.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    });
    // Password changed → sign everything out everywhere.
    await destroyOtherSessions(record.userId);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/auth/reset]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

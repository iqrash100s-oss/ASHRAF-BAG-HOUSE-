/* ============================================================
 * POST /api/auth/forgot — create a password-reset token.
 *
 * Delivery: if an email provider is configured (Phase 7 keys) the
 * link is dispatched there; until then the reset URL is printed to
 * the SERVER CONSOLE (development delivery). The client always gets
 * the same neutral response — never reveals whether the email exists.
 * ============================================================ */
import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { forgotSchema } from "@/lib/validation";
import { assertSameOrigin, clientIp } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/db";

const RESET_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function POST(request: NextRequest) {
  try {
    if (!(await assertSameOrigin(request))) {
      return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    }
    const ip = await clientIp();
    if (!rateLimit(`forgot:${ip}`, 5, 60_000)) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "validation_error" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (user) {
      const raw = randomBytes(32).toString("hex");
      // One live token at a time per user.
      await prisma.passwordReset.deleteMany({ where: { userId: user.id, usedAt: null } });
      await prisma.passwordReset.create({
        data: {
          token: createHash("sha256").update(raw).digest("hex"),
          userId: user.id,
          expiresAt: new Date(Date.now() + RESET_TTL_MS),
        },
      });

      // Phase7 delivery: sends via EMAIL_* keys when configured, else
      // prints the link to the server console (honest dev delivery).
      const url = `${request.nextUrl.origin}/auth/reset-password?token=${raw}`;
      const { notifyPasswordReset } = await import("@/lib/notifications");
      await notifyPasswordReset(user.email, url);
    }

    // Neutral response — anti-enumeration.
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/auth/forgot]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

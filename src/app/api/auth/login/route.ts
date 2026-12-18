/* POST /api/auth/login — credentials check, session cookie, guest cart adoption. */
import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation";
import {
  assertSameOrigin,
  clientIp,
  createSession,
  dummyCompare,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { readGuestId, mergeGuestIntoUser } from "@/lib/cart";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    if (!(await assertSameOrigin(request))) {
      return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    }
    const ip = await clientIp();
    if (!rateLimit(`login:${ip}`, 10, 60_000)) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "validation_error" }, { status: 400 });
    }
    const { email, password } = parsed.data;

    // Per-account throttle too (blocks targeted stuffing even from many IPs).
    if (!rateLimit(`login-email:${email}`, 5, 300_000)) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    const ok = user ? await verifyPassword(password, user.passwordHash) : await dummyCompare(password);
    if (!user || !ok) {
      return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
    }

    const raw = await createSession(user.id, request.headers.get("user-agent"));
    await setSessionCookie(raw);
    await mergeGuestIntoUser(await readGuestId(), user.id);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error("[api/auth/login]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

/* POST /api/auth/register — create account, sign in, adopt guest cart. */
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { registerSchema } from "@/lib/validation";
import {
  assertSameOrigin,
  clientIp,
  createSession,
  hashPassword,
  setSessionCookie,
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
    if (!rateLimit(`register:${ip}`, 10, 60_000)) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "validation_error" }, { status: 400 });
    }
    const { name, email, password, phone } = parsed.data;

    const passwordHash = await hashPassword(password);
    let user;
    try {
      user = await prisma.user.create({
        data: {
          name,
          email,
          passwordHash,
          phone: phone || null,
        },
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        return NextResponse.json({ error: "email_taken" }, { status: 409 });
      }
      throw err;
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
    console.error("[api/auth/register]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

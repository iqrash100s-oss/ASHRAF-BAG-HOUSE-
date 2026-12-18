/* POST /api/auth/logout — revoke the current session and clear the cookie. */
import { NextRequest, NextResponse } from "next/server";
import { assertSameOrigin, clearSessionCookie, currentRawToken, destroySession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    if (!(await assertSameOrigin(request))) {
      return NextResponse.json({ error: "bad_origin" }, { status: 403 });
    }
    const raw = await currentRawToken();
    if (raw) await destroySession(raw);
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/auth/logout]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

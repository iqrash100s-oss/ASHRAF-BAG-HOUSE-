/* PATCH /api/admin/settings — store settings (shipping rules, COD). */
import { NextRequest, NextResponse } from "next/server";
import { getSessionAdmin, assertSameOrigin, clientIp } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { settingsSchema } from "@/lib/validation";
import { saveStoreSettings } from "@/lib/settings";

export async function PATCH(request: NextRequest) {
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
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "validation_error" }, { status: 400 });
    }

    const saved = await saveStoreSettings(parsed.data);
    return NextResponse.json({ ok: true, settings: saved });
  } catch (err) {
    console.error("[api/admin/settings]", err);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

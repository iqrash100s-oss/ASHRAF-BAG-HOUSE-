/* GET /api/health — deployment monitor (Phase 9).
 *200 when the database answers,503 otherwise (load balancers and
 * uptime checks treat503 as "unhealthy"). */
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const instant = false;

export async function GET() {
  const started = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json(
      {
        status: "ok",
        db: "up",
        uptime: Math.round(process.uptime()),
        version: process.env.npm_package_version ?? "1.0.0",
        latencyMs: Date.now() - started,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[api/health] database unreachable:", err);
    return NextResponse.json(
      { status: "degraded", db: "down" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}

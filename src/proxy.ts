/* Route guards (Next16 proxy — replaces middleware).
 *
 *1. /account/* + /admin/* require a session cookie. Cheap presence
 *    check — layouts re-verify the session for real via
 *    getSessionUser()/requireUser().
 *2. Document requests to dynamic detail routes are existence- and
 *    access-checked BEFORE rendering. With cacheComponents the PPR
 *    shell commits HTTP200 before the page's notFound() runs, which
 *    would soft-404 (200 + empty body). Unknown or inaccessible
 *    resources are rewritten to an unmatched path instead, so Next
 *    answers a real404 with the root not-found UI. RSC/prefetch
 *    requests skip these checks — client navigations resolve the
 *    not-found boundary from the flight payload themselves.
 */
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/session-cookie";
import { getUserByToken } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { LEGAL_SLUGS } from "@/i18n/legal";

/** No route matches this path → real404 + branded not-found UI. */
const MISSING_PATH = "/404";

function isDocumentRequest(request: NextRequest): boolean {
  if (
    request.headers.get("rsc") ||
    request.headers.get("next-router-prefetch") ||
    request.headers.get("next-router-state-tree")
  ) {
    return false;
  }
  const dest = request.headers.get("sec-fetch-dest");
  return !dest || dest === "document";
}

function notFoundRewrite(request: NextRequest): NextResponse {
  return NextResponse.rewrite(new URL(MISSING_PATH, request.url));
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  /* ----------1. Account guard ---------- */
  if (pathname.startsWith("/account")) {
    const raw = request.cookies.get(SESSION_COOKIE)?.value;
    if (!raw) {
      const url = request.nextUrl.clone();
      const next = url.pathname + url.search;
      url.pathname = "/auth/login";
      url.search = next && next !== "/" ? `?next=${encodeURIComponent(next)}` : "";
      return NextResponse.redirect(url);
    }

    /* Phase7 tracking — /account/orders/[orderNumber] is owner-only
     * (document loads): missing numbers and other people's orders both
     * become a real404 — never reveal whether a number exists. */
    const detail = pathname.match(/^\/account\/orders\/([^/]+)$/);
    if (detail && isDocumentRequest(request)) {
      const orderNumber = decodeURIComponent(detail[1]);
      const order = await prisma.order.findUnique({
        where: { orderNumber },
        select: { id: true, userId: true },
      });
      const user = await getUserByToken(raw);
      if (!(order && user && order.userId === user.id)) {
        return notFoundRewrite(request);
      }
    }
    return NextResponse.next();
  }

  /* ----------1b. Admin RBAC (Phase 6): real session + role check
   * before render, so the redirect carries a correct status (a check
   * inside the PPR shell could soft-commit200 first). ---------- */
  if (pathname.startsWith("/admin")) {
    const raw = request.cookies.get(SESSION_COOKIE)?.value;
    if (!raw) {
      const url = request.nextUrl.clone();
      const next = url.pathname + url.search;
      url.pathname = "/auth/login";
      url.search = `?next=${encodeURIComponent(next)}`;
      return NextResponse.redirect(url);
    }
    const user = await getUserByToken(raw);
    if (!user) {
      // Stale/invalid session cookie → clear it and go home.
      const url = request.nextUrl.clone();
      url.pathname = "/auth/login";
      url.search = "";
      const res = NextResponse.redirect(url);
      res.cookies.set(SESSION_COOKIE, "", { maxAge: 0, path: "/" });
      return res;
    }
    if (user.role !== "ADMIN") return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }

  /* ----------2. Detail-route existence checks ---------- */
  if (!isDocumentRequest(request)) return NextResponse.next();

  let match = pathname.match(/^\/product\/([^/]+)$/);
  if (match) {
    const slug = decodeURIComponent(match[1]);
    const product = await prisma.product.findFirst({
      where: { slug, published: true },
      select: { id: true },
    });
    if (!product) return notFoundRewrite(request);
    return NextResponse.next();
  }

  match = pathname.match(/^\/legal\/([^/]+)$/);
  if (match) {
    const slug = decodeURIComponent(match[1]);
    if (!LEGAL_SLUGS.includes(slug)) return notFoundRewrite(request);
    return NextResponse.next();
  }

  match = pathname.match(/^\/order-confirmation\/([^/]+)$/);
  if (match) {
    const orderNumber = decodeURIComponent(match[1]);
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      select: { id: true, userId: true },
    });

    // Access rule mirrors getOrderForAccess: one-time cookie OR the
    // owning signed-in user. Everyone else gets a plain404 (the page
    // must not reveal whether a number exists).
    let allowed =
      Boolean(order) &&
      request.cookies.get("abh-order")?.value === orderNumber;

    if (!allowed && order?.userId) {
      const raw = request.cookies.get(SESSION_COOKIE)?.value;
      if (raw) {
        const user = await getUserByToken(raw);
        allowed = user?.id === order.userId;
      }
    }
    if (!allowed) return notFoundRewrite(request);
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/account/:path*",
    "/admin/:path*",
    "/product/:path*",
    "/legal/:path*",
    "/order-confirmation/:path*",
  ],
};

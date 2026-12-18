/* ============================================================
 * Session & password core (Phase 4).
 *
 *  • Passwords: bcrypt, cost 12 (never reversible, never logged)
 *  • Sessions:  random 32-byte token in an httpOnly cookie; the DB
 *               stores only its SHA-256 (a DB leak yields nothing
 *               usable), expiry checked on every read
 *  • CSRF:      SameSite=Lax cookie + Origin check on mutations
 *               (assertSameOrigin in the route handlers)
 *
 * Server-only — never import from client components.
 * ============================================================ */
import { cookies, headers } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";
import { prisma } from "./db";
import { SESSION_COOKIE } from "./session-cookie";
import { originAllowed } from "./origin";
import type { SafeUser } from "@/types";

export const SESSION_TTL_DAYS = 30;
const BCRYPT_ROUNDS = 12;

/** Public user shape — passwordHash never lives outside this module. */
export type { SafeUser };

function toSafeUser(user: {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: string;
  createdAt: Date;
}): SafeUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role as SafeUser["role"],
    createdAt: user.createdAt,
  };
}

/* ------------------------- passwords ------------------------- */

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/** Compare against a throwaway hash when the user is missing so
 *  login timing doesn't reveal whether an account exists. */
let dummyHash: string | null = null;
export async function dummyCompare(password: string): Promise<false> {
  if (!dummyHash) dummyHash = await bcrypt.hash(randomBytes(16).toString("hex"), BCRYPT_ROUNDS);
  await bcrypt.compare(password, dummyHash);
  return false;
}

/* ------------------------- tokens ------------------------- */

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function generateToken(): string {
  return randomBytes(32).toString("hex");
}

const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
};

/* ------------------------- sessions ------------------------- */

/** Create a session; returns the raw token (goes into the cookie). */
export async function createSession(
  userId: string,
  userAgent?: string | null,
): Promise<string> {
  const raw = generateToken();
  await prisma.session.create({
    data: {
      id: sha256(raw),
      userId,
      expiresAt: new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000),
      userAgent: userAgent?.slice(0, 200) ?? null,
    },
  });
  return raw;
}

/** Look up a session user from a raw token (hash → DB → expiry). */
export async function getUserByToken(raw: string): Promise<SafeUser | null> {
  const session = await prisma.session.findUnique({
    where: { id: sha256(raw) },
    include: { user: true },
  });
  if (!session) return null;
  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  return toSafeUser(session.user);
}

export async function destroySession(raw: string): Promise<void> {
  await prisma.session.deleteMany({ where: { id: sha256(raw) } });
}

/** Revoke every session of a user (optionally keeping the current one). */
export async function destroyOtherSessions(
  userId: string,
  keepRaw?: string,
): Promise<void> {
  await prisma.session.deleteMany({
    where: {
      userId,
      ...(keepRaw ? { NOT: { id: sha256(keepRaw) } } : {}),
    },
  });
}

/** Current session user for server components (cookie read). */
export async function getSessionUser(): Promise<SafeUser | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  return getUserByToken(raw);
}

/** Server-component guard: redirect to login when signed out. */
export async function requireUser(): Promise<SafeUser> {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login");
  return user;
}

/** Server-component guard: signed-in ADMIN only (others → home). */
export async function requireAdmin(): Promise<SafeUser> {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login");
  if (user.role !== "ADMIN") redirect("/");
  return user;
}

/** Route-handler guard: returns the ADMIN user or null (caller →403). */
export async function getSessionAdmin(): Promise<SafeUser | null> {
  const user = await getSessionUser();
  return user?.role === "ADMIN" ? user : null;
}

/** Set/clear the session cookie from a route handler. */
export async function setSessionCookie(raw: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, raw, sessionCookieOptions);
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
}

/* ------------------------- CSRF ------------------------- */

/**
 * SameSite=Lax already blocks cross-site POST cookies; this is the
 * second layer — reject mutations whose Origin doesn't match.
 * Requests without an Origin header (same-origin fetches, curl) pass.
 */
export async function assertSameOrigin(request: NextRequest): Promise<boolean> {
  // Proxy-aware: behind Render/Caddy the internal nextUrl.host differs
  // from the browser's public Origin — accept any host that is ours.
  let siteHost: string | null = null;
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (site) {
    try {
      siteHost = new URL(site).host;
    } catch {
      siteHost = null;
    }
  }
  return originAllowed(request.headers.get("origin"), [
    request.headers.get("x-forwarded-host"),
    request.headers.get("host"),
    request.nextUrl.host,
    siteHost,
  ]);
}

/** Raw session token of the current request (for keep-current revokes). */
export async function currentRawToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

/** Client IP for rate limiting (first X-Forwarded-For entry). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const fwd = h.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return h.get("x-real-ip") ?? "local";
}

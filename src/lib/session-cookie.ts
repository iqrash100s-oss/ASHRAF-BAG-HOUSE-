/* Session cookie name — kept in its own module so middleware.ts
 * (edge runtime) can import it without pulling server-only code
 * (prisma, bcrypt, next/headers). */
export const SESSION_COOKIE = "abh-session";

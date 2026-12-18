/* Shared helpers for the auth forms (client-safe). */
import type { Dictionary } from "@/i18n";

/** Map an API error code to a localized message. */
export function authErrorText(t: Dictionary, code?: string): string {
  switch (code) {
    case "invalid_credentials":
      return t.auth.errInvalidCreds;
    case "email_taken":
      return t.auth.errEmailTaken;
    case "rate_limited":
      return t.auth.errRateLimited;
    case "invalid_token":
      return t.auth.errInvalidToken;
    case "wrong_password":
      return t.auth.errWrongPassword;
    case "validation_error":
      return t.auth.errWeak;
    default:
      return t.auth.errGeneric;
  }
}

/** Open-redirect guard: only same-site absolute paths, never back into /auth. */
export function safeNext(next?: string): string {
  if (
    next &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.startsWith("/auth")
  ) {
    return next;
  }
  return "/account";
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

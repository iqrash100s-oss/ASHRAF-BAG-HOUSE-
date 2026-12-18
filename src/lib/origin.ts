/* ============================================================
 * origin.ts — pure same-origin helper (zero dependencies).
 *
 * Behind reverse proxies (Render, Caddy, nginx) the request's
 * nextUrl/host can be an INTERNAL address (e.g. localhost:10000)
 * while the browser's Origin header carries the PUBLIC host —
 * a naive nextUrl-only comparison then rejects every same-site
 * POST with `bad_origin`. We therefore accept the Origin when it
 * matches ANY host that is actually ours:
 *   1. X-Forwarded-Host (first entry of the chain = client-facing)
 *   2. Host header
 *   3. request.nextUrl.host (direct, no proxy)
 *   4. NEXT_PUBLIC_SITE_URL (operator-configured canonical host)
 * Cross-site origins still fail — CSRF protection is unchanged.
 * ============================================================ */

/** First (client-facing) entry of a possibly comma-separated header. */
function firstHost(value: string | null | undefined): string | null {
  if (!value) return null;
  const first = value.split(",")[0].trim();
  return first.length > 0 ? first : null;
}

/** Normalize "host", "host:port" or full URL → comparable URL.host. */
function normalizeHost(value: string): string | null {
  try {
    const withScheme = value.includes("://") ? value : `https://${value}`;
    return new URL(withScheme).host;
  } catch {
    return null;
  }
}

/**
 * True when `origin` is absent (non-browser client — historical
 * behaviour, CSRF still safe because browsers always send Origin on
 * POST) or when its host equals one of `hostCandidates`.
 */
export function originAllowed(
  origin: string | null,
  hostCandidates: Array<string | null | undefined>,
): boolean {
  if (!origin) return true;

  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return false; // e.g. Origin: null or garbage
  }
  if (!originHost) return false;

  return hostCandidates.some((candidate) => {
    const host = firstHost(candidate);
    if (!host) return false;
    return normalizeHost(host) === originHost;
  });
}

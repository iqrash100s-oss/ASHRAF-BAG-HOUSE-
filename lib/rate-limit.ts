/* ============================================================
 * Minimal in-memory sliding-window rate limiter (Phase 4 baseline).
 * Per-instance only — a distributed store arrives with Phase 8
 * hardening. Good enough to blunt credential stuffing on one node.
 * ============================================================ */

const buckets = new Map<string, number[]>();

/** Returns true when the call is allowed, false when limited. */
export function rateLimit(key: string, limit = 10, windowMs = 60_000): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);

  // Opportunistic cleanup so the map can't grow unbounded.
  if (buckets.size > 5_000) {
    for (const [k, v] of buckets) {
      if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
    }
  }
  return true;
}

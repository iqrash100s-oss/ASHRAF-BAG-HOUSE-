"use cache";

/**
 * Build-time cached current year (Next16 Cache Components).
 * Prerender-safe: evaluated once during the build, reused per render.
 */
export async function getCurrentYear(): Promise<number> {
  return new Date().getFullYear();
}

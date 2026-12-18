"use client";

/**
 * Real reviews panel (Phase 7) — live list from the database plus the
 * access-aware submission form: guests are prompted to sign in, signed-in
 * users without a qualifying purchase see the verified-purchase rule, and
 * buyers get the write/update form (one review per product, upserted).
 */
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Rating } from "@/components/ui/Rating";
import { useSettings } from "@/context/SettingsProvider";
import type { ReviewView } from "@/lib/reviews";

export interface ReviewAccess {
  signedIn: boolean;
  canReview: boolean;
  existing: { rating: number; title: string | null; body: string } | null;
}

interface Props {
  productId: string;
  rating: number;
  count: number;
  reviews: ReviewView[];
  access: ReviewAccess;
}

export function ProductReviews({ productId, rating, count, reviews, access }: Props) {
  const { t, locale } = useSettings();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(access.existing?.rating ?? 5);
  const [title, setTitle] = useState(access.existing?.title ?? "");
  const [body, setBody] = useState(access.existing?.body ?? "");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating: stars, title, body }),
      });
      if (res.status === 201) {
        setDone(true);
        setOpen(false);
        router.refresh();
        return;
      }
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (data?.error === "not_purchased") setError(t.review.purchaseToReview);
      else if (data?.error === "rate_limited") setError(t.auth.errRateLimited);
      else if (res.status === 401) setError(t.review.signIn);
      else setError(t.review.errGeneric);
    } catch {
      setError(t.review.errGeneric);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div id="reviews" className="scroll-mt-28 space-y-8">
      {/* Summary */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <Rating value={rating} />
          <div className="text-sm text-ink-muted">
            {rating > 0 ? rating.toFixed(1) : "—"} · {count}{" "}
            {count === 1 ? "review" : "reviews"}
          </div>
        </div>
      </div>

      {/* The list — real, published reviews only */}
      {reviews.length === 0 ? (
        <p className="rounded-2xl border border-hairline bg-surface-2 px-5 py-6 text-sm text-ink-muted">
          {t.review.empty}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="rounded-2xl border border-hairline bg-surface p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <Rating value={review.rating} />
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                  ✓ {t.review.verified}
                </span>
              </div>
              {review.title ? (
                <p className="mt-3 font-semibold text-ink">{review.title}</p>
              ) : null}
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {review.body}
              </p>
              <p className="mt-3 text-xs text-ink-faint">
                {review.name} ·{" "}
                {new Date(review.createdAt).toLocaleDateString(locale, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </li>
          ))}
        </ul>
      )}

      {/* Access-aware submission */}
      <div className="rounded-2xl border border-hairline bg-surface-2 p-5">
        {done ? (
          <p className="text-sm font-medium text-emerald-700">{t.review.thanks}</p>
        ) : !access.signedIn ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-muted">{t.review.signIn}</p>
            <Button
              size="sm"
              onClick={() => {
                router.push(
                  `/auth/sign-in?next=${encodeURIComponent(window.location.pathname)}`,
                );
              }}
            >
              {t.auth.signIn}
            </Button>
          </div>
        ) : !access.canReview ? (
          <p className="text-sm text-ink-muted">{t.review.purchaseToReview}</p>
        ) : !open ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-muted">
              {access.existing ? t.review.edit : t.review.write}
            </p>
            <Button size="sm" onClick={() => setOpen(true)}>
              {access.existing ? t.review.edit : t.review.write}
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {/* star picker */}
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={t.review.stars.replace("{n}", String(n))}
                    onClick={() => setStars(n)}
                    className={`text-2xl leading-none transition ${
                      n <= stars ? "text-amber-500" : "text-hairline"
                    }`}
                  >
                    ★
                  </button>
                ))}
            </div>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              placeholder={t.review.titlePlaceholder}
              className="w-full rounded-xl border border-hairline bg-surface px-4 py-2.5 text-sm outline-none focus:border-gold"
            />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              minLength={5}
              maxLength={2000}
              rows={4}
              placeholder={t.review.bodyPlaceholder}
              className="w-full rounded-xl border border-hairline bg-surface px-4 py-2.5 text-sm outline-none focus:border-gold"
            />
            {error ? <p className="text-sm text-rose-600">{error}</p> : null}
            <div className="flex items-center gap-3">
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? t.review.submitting : t.review.submit}
              </Button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-sm text-ink-muted hover:text-ink"
              >
                {t.review.cancel}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

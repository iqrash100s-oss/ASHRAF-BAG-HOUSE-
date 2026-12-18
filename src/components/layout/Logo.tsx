import Link from "next/link";
import { cn } from "@/lib/utils";

/** Ashraf Bag House wordmark + journey-bag monogram. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Ashraf Bag House — home"
      className={cn("group flex items-center gap-2.5", className)}
    >
      <svg
        viewBox="0 0 64 64"
        className={cn("shrink-0", compact ? "h-8 w-8" : "h-9 w-9")}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" className="fill-foreground" />
        <path
          d="M20 27h24v21a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V27Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinejoin="round"
          className="text-gold"
        />
        <path
          d="M26 27v-4a6 6 0 0 1 12 0v4"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          className="text-gold"
        />
        <circle cx="32" cy="38" r="2.6" className="fill-gold" />
      </svg>
      <span className="flex flex-col">
        <span className="font-display text-[19px] leading-none font-semibold tracking-[0.18em] text-foreground">
          ASHRAF
        </span>
        <span className="mt-1 text-[9px] leading-none font-medium tracking-[0.34em] text-gold">
          BAG HOUSE
        </span>
      </span>
    </Link>
  );
}

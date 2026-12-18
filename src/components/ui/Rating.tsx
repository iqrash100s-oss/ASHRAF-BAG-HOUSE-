import { cn } from "@/lib/utils";

interface RatingProps {
  value: number;
  count?: number;
  size?: "sm" | "md";
  className?: string;
}

function Star({ fill, halfId }: { fill: "full" | "half" | "empty"; halfId: string }) {
  const id = halfId;
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="h-3.5 w-3.5 shrink-0">
      {fill === "half" && (
        <defs>
          <linearGradient id={id}>
            <stop offset="50%" stopColor="currentColor" />
            <stop offset="50%" stopColor="transparent" />
          </linearGradient>
        </defs>
      )}
      <path
        d="M10 1.6l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.2l-4.95 2.6.95-5.5-4-3.9 5.53-.8L10 1.6z"
        fill={fill === "full" ? "currentColor" : fill === "half" ? `url(#${id})` : "none"}
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
        opacity={fill === "empty" ? 0.35 : 1}
      />
    </svg>
  );
}

export function Rating({ value, count, size = "sm", className }: RatingProps) {
  const rounded = Math.round(value * 2) / 2;
  const stars = [1, 2, 3, 4, 5].map((i) => {
    if (value >= i) return "full" as const;
    if (rounded >= i) return "half" as const;
    return "empty" as const;
  });
  const halfId = `star-half-${String(value).replace(".", "-")}`;

  return (
    <div
      className={cn("flex items-center gap-1.5 text-gold", className)}
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      <div className="flex items-center gap-0.5">
        {stars.map((fill, i) => (
          <Star key={i} fill={fill} halfId={halfId} />
        ))}
      </div>
      <span className={cn("font-medium text-foreground/80", size === "sm" ? "text-xs" : "text-sm")}>
        {value.toFixed(1)}
      </span>
      {count !== undefined && (
        <span className={cn("text-muted-2", size === "sm" ? "text-xs" : "text-sm")}>({count})</span>
      )}
    </div>
  );
}

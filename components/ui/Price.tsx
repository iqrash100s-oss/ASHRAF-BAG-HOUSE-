import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import { useSettings } from "@/context/SettingsProvider";

interface PriceProps {
  /** SAR minor units. */
  price: number;
  discountPrice?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "text-sm",
  md: "text-[15px]",
  lg: "text-2xl",
};

export function Price({ price, discountPrice, size = "md", className }: PriceProps) {
  const { currency, locale } = useSettings();
  const onSale = discountPrice !== undefined && discountPrice < price;

  return (
    <span className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span
        className={cn(
          "font-semibold tracking-tight",
          sizeClasses[size],
          onSale ? "text-gold" : "text-foreground",
        )}
      >
        {formatPrice(onSale ? discountPrice! : price, currency, locale)}
      </span>
      {onSale && (
        <span className={cn("text-muted-2 line-through", size === "lg" ? "text-base" : "text-xs")}>
          {formatPrice(price, currency, locale)}
        </span>
      )}
    </span>
  );
}

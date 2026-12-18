import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  align?: "center" | "start";
  className?: string;
  id?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  align = "center",
  className,
  id,
}: SectionHeadingProps) {
  return (
    <div
      id={id}
      className={cn(
        "mb-8 flex flex-col gap-3 md:mb-11",
        align === "center" ? "items-center text-center" : "items-start text-start",
        className,
      )}
    >
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <div
        className={cn(
          "flex w-full flex-wrap items-end justify-between gap-4",
          align === "center" && "justify-center",
        )}
      >
        <h2 className="font-display text-3xl leading-[1.1] font-medium tracking-tight text-foreground md:text-4xl lg:text-[42px]">
          {title}
        </h2>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {subtitle && (
        <p className={cn("max-w-xl text-[15px] leading-relaxed text-muted", align === "center" && "mx-auto")}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

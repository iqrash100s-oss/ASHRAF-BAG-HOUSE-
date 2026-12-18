"use client";

/* Labeled text input with error state + optional trailing slot
 * (password show/hide toggle lives there). */
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  trailing?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, trailing, className, id, ...props },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          ref={ref}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-err` : undefined}
          className={cn(
            "h-11 w-full rounded-xl border border-line bg-background px-3.5 text-sm text-foreground",
            "placeholder:text-muted-2 transition focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20",
            "disabled:cursor-not-allowed disabled:opacity-60",
            trailing && "pe-11",
            error && "border-red-500/70",
            className,
          )}
          {...props}
        />
        {trailing && (
          <div className="absolute inset-y-0 end-1.5 flex items-center">
            {trailing}
          </div>
        )}
      </div>
      {error && (
        <p id={`${inputId}-err`} className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
});

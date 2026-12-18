"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettings } from "@/context/SettingsProvider";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Logical side: "end" = right in LTR, left in RTL. */
  side?: "start" | "end";
  className?: string;
}

/** Accessible side sheet used by cart, wishlist and mobile navigation. */
export function Drawer({ open, onClose, title, children, footer, side = "end", className }: DrawerProps) {
  const { t } = useSettings();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  return (
    <div
      className={cn("fixed inset-0 z-50", !open && "pointer-events-none")}
      aria-hidden={!open}
    >
      {/* Overlay */}
      <div
        onClick={onClose}
        className={cn(
          "absolute inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      {/* Panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "absolute inset-y-0 flex w-full max-w-md flex-col bg-background shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          side === "end" ? "end-0" : "start-0",
          side === "end"
            ? open
              ? "translate-x-0"
              : "translate-x-full rtl:-translate-x-full"
            : open
              ? "translate-x-0"
              : "-translate-x-full rtl:translate-x-full",
          className,
        )}
        style={{ visibility: open ? "visible" : "hidden", transitionProperty: "transform, visibility" }}
      >
        {title !== undefined && (
          <header className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
            <h2 className="font-display text-lg font-medium">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.a11y.closeDialog}
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-surface-2 hover:text-foreground"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </header>
        )}
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <div className="shrink-0 border-t border-line bg-background p-5">{footer}</div>}
      </div>
    </div>
  );
}

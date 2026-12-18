"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettings } from "@/context/SettingsProvider";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  ariaLabel: string;
  /** Max width of the dialog panel. */
  size?: "md" | "xl";
  className?: string;
}

/** Centered dialog used by Quick View. */
export function Modal({ open, onClose, children, ariaLabel, size = "xl", className }: ModalProps) {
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

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div onClick={onClose} className="absolute inset-0 animate-fade-in bg-black/50 backdrop-blur-[2px]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        className={cn(
          "relative max-h-[90vh] w-full overflow-y-auto overscroll-contain rounded-3xl bg-background shadow-2xl animate-fade-up",
          size === "xl" ? "max-w-4xl" : "max-w-md",
          className,
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.a11y.closeDialog}
          className="absolute end-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-background/85 text-muted shadow-sm backdrop-blur transition hover:text-foreground"
        >
          <X className="h-4.5 w-4.5" />
        </button>
        {children}
      </div>
    </div>
  );
}

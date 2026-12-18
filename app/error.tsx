"use client";

/* Global error boundary with retry. */
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useSettings();

  return (
    <div className="container-site flex min-h-[60vh] flex-col items-center justify-center gap-4 py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
        <AlertTriangle className="h-7 w-7 text-red-500" />
      </span>
      <h1 className="font-display text-3xl font-medium">{t.error.title}</h1>
      <p className="max-w-md text-sm leading-relaxed text-muted">{t.error.text}</p>
      {error.digest && (
        <p className="text-xs text-muted-2">Ref: {error.digest}</p>
      )}
      <button
        type="button"
        onClick={reset}
        className="mt-2 inline-flex h-11 items-center gap-2 rounded-full bg-gold px-7 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover"
      >
        <RotateCcw className="h-4 w-4" />
        {t.error.retry}
      </button>
    </div>
  );
}

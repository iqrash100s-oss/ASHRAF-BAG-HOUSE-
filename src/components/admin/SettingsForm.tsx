"use client";

/* Store settings — shipping rules + COD toggle (SAR major inputs →
 * minor units in the DB). */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useSettings } from "@/context/SettingsProvider";
import { settingsSchema } from "@/lib/validation";

export interface SettingsInitial {
  freeShippingThreshold: number; // minor
  flatShippingFee: number; // minor
  codEnabled: boolean;
}

const inputCls =
  "h-11 w-full rounded-xl border border-line bg-background px-3.5 text-sm focus:border-gold focus:outline-none";

function toSar(minor: number): string {
  return (minor / 100).toFixed(2);
}

function parseSar(value: string): number | null {
  const n = Number.parseFloat(value.replace(",", "."));
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

export function SettingsForm({ initial }: { initial: SettingsInitial }) {
  const { t } = useSettings();
  const s = t.admin.settings;
  const router = useRouter();

  const [threshold, setThreshold] = useState(toSar(initial.freeShippingThreshold));
  const [flatFee, setFlatFee] = useState(toSar(initial.flatShippingFee));
  const [cod, setCod] = useState(initial.codEnabled);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function save() {
    setError(null);
    setMessage(null);

    const thresholdMinor = parseSar(threshold);
    const feeMinor = parseSar(flatFee);
    if (thresholdMinor === null || feeMinor === null) {
      setError(s.errValidation);
      return;
    }

    const payload = {
      freeShippingThreshold: thresholdMinor,
      flatShippingFee: feeMinor,
      codEnabled: cod,
    };
    const parsed = settingsSchema.safeParse(payload);
    if (!parsed.success) {
      setError(s.errValidation);
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch("/api/admin/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        });
        if (!res.ok) {
          const data: { error?: string } = await res.json().catch(() => ({}));
          setError(data.error === "validation_error" ? s.errValidation : s.errGeneric);
          return;
        }
        setMessage(s.saved);
        router.refresh();
      } catch {
        setError(s.errGeneric);
      }
    });
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="font-display text-2xl font-medium">{s.title}</h1>
        <p className="mt-1 text-sm text-muted">{s.note}</p>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="rounded-2xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm font-medium text-green-700">
          {message}
        </div>
      )}

      <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="mb-4 font-display text-lg font-medium">{s.shipping}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted">{s.threshold}</span>
            <input
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              inputMode="decimal"
              className={inputCls}
            />
            <span className="mt-1 block text-[11px] text-muted">{s.thresholdHint}</span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-muted">{s.flatFee}</span>
            <input
              value={flatFee}
              onChange={(e) => setFlatFee(e.target.value)}
              inputMode="decimal"
              className={inputCls}
            />
            <span className="mt-1 block text-[11px] text-muted">{s.flatFeeHint}</span>
          </label>
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="mb-4 font-display text-lg font-medium">{s.payments}</h2>
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={cod}
            onChange={(e) => setCod(e.target.checked)}
            className="mt-1 size-4 accent-gold"
          />
          <span>
            <span className="block text-sm font-medium">{s.cod}</span>
            <span className="block text-xs text-muted">{s.codHint}</span>
          </span>
        </label>
      </section>

      <button
        type="button"
        disabled={isPending}
        onClick={save}
        className="rounded-full bg-gold px-7 py-3 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover disabled:opacity-60"
      >
        {isPending ? "…" : s.save}
      </button>
    </div>
  );
}

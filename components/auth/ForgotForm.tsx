"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Loader2, MailCheck } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { Input } from "@/components/ui/Input";
import { EMAIL_RE, authErrorText } from "./auth-utils";

export function ForgotForm() {
  const { t } = useSettings();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const mail = email.trim().toLowerCase();
    if (!mail) return setError(t.auth.errRequired);
    if (!EMAIL_RE.test(mail)) return setError(t.auth.errEmail);

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: mail }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(authErrorText(t, data.error));
        return;
      }
      setSentTo(mail);
    } catch {
      setError(t.auth.errGeneric);
    } finally {
      setLoading(false);
    }
  }

  if (sentTo) {
    return (
      <div className="rounded-3xl border border-line bg-surface p-6 text-center sm:p-8">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/10">
          <MailCheck className="h-6 w-6 text-gold" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-medium tracking-tight">
          {t.auth.sentTitle}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
          {t.auth.sentHint.replace("{email}", sentTo)}
        </p>
        <Link
          href="/auth/login"
          className="mt-6 inline-flex rounded-full border border-line px-6 py-2.5 text-sm font-semibold text-foreground transition hover:border-gold/60 hover:text-gold"
        >
          {t.auth.backToLogin}
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
      <h1 className="font-display text-2xl font-medium tracking-tight md:text-3xl">
        {t.auth.forgotTitle}
      </h1>
      <p className="mt-1.5 text-sm text-muted">{t.auth.forgotSubtitle}</p>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4" noValidate>
        <Input
          label={t.auth.email}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-500/10 px-3 py-2.5 text-sm text-red-500"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex h-11 items-center justify-center gap-2 rounded-full bg-gold text-sm font-semibold text-gold-ink transition hover:bg-gold-hover disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {t.auth.sendReset}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        <Link
          href="/auth/login"
          className="font-medium text-gold transition hover:underline"
        >
          {t.auth.backToLogin}
        </Link>
      </p>
    </div>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { Input } from "@/components/ui/Input";
import { authErrorText } from "./auth-utils";

export function ResetForm({ token }: { token?: string }) {
  const { t } = useSettings();
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) return setError(t.auth.errInvalidToken);
    if (password.length < 8) return setError(t.auth.errWeak);
    if (password !== confirm) return setError(t.auth.errMismatch);

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(authErrorText(t, data.error));
        return;
      }
      setDone(true);
      window.setTimeout(() => router.push("/auth/login"), 1600);
    } catch {
      setError(t.auth.errGeneric);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-3xl border border-line bg-surface p-6 text-center sm:p-8">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/10">
          <ShieldCheck className="h-6 w-6 text-gold" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-medium tracking-tight">
          {t.auth.resetDone}
        </h1>
        <Link
          href="/auth/login"
          className="mt-6 inline-flex rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover"
        >
          {t.auth.signIn}
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
      <h1 className="font-display text-2xl font-medium tracking-tight md:text-3xl">
        {t.auth.resetTitle}
      </h1>
      <p className="mt-1.5 text-sm text-muted">{t.auth.resetSubtitle}</p>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4" noValidate>
        <Input
          label={t.auth.newPassword}
          type={show ? "text" : "password"}
          autoComplete="new-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          trailing={
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? t.auth.hidePassword : t.auth.showPassword}
              className="grid h-8 w-8 place-items-center rounded-lg text-muted-2 transition hover:text-foreground"
            >
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
        />
        <Input
          label={t.auth.confirmPassword}
          type={show ? "text" : "password"}
          autoComplete="new-password"
          placeholder="••••••••"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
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
          {t.auth.updatePassword}
        </button>
      </form>
    </div>
  );
}

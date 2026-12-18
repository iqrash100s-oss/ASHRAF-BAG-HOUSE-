"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { useAuth } from "@/context/AuthProvider";
import { Input } from "@/components/ui/Input";
import { EMAIL_RE, authErrorText, safeNext } from "./auth-utils";

export function LoginForm({ next }: { next?: string }) {
  const { t } = useSettings();
  const { setUser } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const mail = email.trim().toLowerCase();
    if (!mail) return setError(t.auth.errRequired);
    if (!EMAIL_RE.test(mail)) return setError(t.auth.errEmail);
    if (!password) return setError(t.auth.errRequired);

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: mail, password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        user?: Parameters<typeof setUser>[0];
      };
      if (!res.ok) {
        setError(authErrorText(t, data.error));
        return;
      }
      setUser(data.user ?? null);
      router.push(safeNext(next));
      router.refresh();
    } catch {
      setError(t.auth.errGeneric);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
      <h1 className="font-display text-2xl font-medium tracking-tight md:text-3xl">
        {t.auth.loginTitle}
      </h1>
      <p className="mt-1.5 text-sm text-muted">{t.auth.loginSubtitle}</p>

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
        <div>
          <Input
            label={t.auth.password}
            type={show ? "text" : "password"}
            autoComplete="current-password"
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
          <div className="mt-1.5 flex justify-end">
            <Link
              href="/auth/forgot-password"
              className="text-xs font-medium text-gold transition hover:underline"
            >
              {t.auth.forgotLink}
            </Link>
          </div>
        </div>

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
          {t.auth.signIn}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        {t.auth.noAccount}{" "}
        <Link
          href={next ? `/auth/register?next=${encodeURIComponent(next)}` : "/auth/register"}
          className="font-medium text-gold transition hover:underline"
        >
          {t.auth.createOne}
        </Link>
      </p>
    </div>
  );
}

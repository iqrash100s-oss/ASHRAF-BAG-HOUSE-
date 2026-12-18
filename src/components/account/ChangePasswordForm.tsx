"use client";

/* Change password: verifies the current one, revokes other sessions. */
import { useState, type FormEvent } from "react";
import { Check, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { Input } from "@/components/ui/Input";
import { authErrorText } from "@/components/auth/auth-utils";

export function ChangePasswordForm() {
  const { t } = useSettings();

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [changed, setChanged] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setChanged(false);

    if (!current) return setError(t.auth.errRequired);
    if (next.length < 8) return setError(t.auth.errWeak);
    if (next !== confirm) return setError(t.auth.errMismatch);

    setLoading(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(authErrorText(t, data.error));
        return;
      }
      setCurrent("");
      setNext("");
      setConfirm("");
      setChanged(true);
    } catch {
      setError(t.auth.errGeneric);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-gold/10">
          <ShieldCheck className="h-5 w-5 text-gold" />
        </span>
        <div>
          <h2 className="font-display text-xl font-medium">{t.account.security.title}</h2>
          <p className="text-sm text-muted">{t.account.security.hint}</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-6 flex max-w-lg flex-col gap-4" noValidate>
        <Input
          label={t.account.security.currentPassword}
          type={show ? "text" : "password"}
          autoComplete="current-password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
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
          label={t.account.security.newPassword}
          type={show ? "text" : "password"}
          autoComplete="new-password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
        />
        <Input
          label={t.account.security.confirmPassword}
          type={show ? "text" : "password"}
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <p className="-mt-2 text-xs text-muted-2">{t.account.security.note}</p>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-500/10 px-3 py-2.5 text-sm text-red-500"
          >
            {error}
          </p>
        )}
        {changed && (
          <p
            role="status"
            className="flex items-center gap-2 rounded-xl bg-green-500/10 px-3 py-2.5 text-sm text-green-600"
          >
            <Check className="h-4 w-4" />
            {t.account.security.changed}
          </p>
        )}

        <div>
          <button
            type="submit"
            disabled={loading}
            className="flex h-11 items-center justify-center gap-2 rounded-full bg-gold px-7 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {t.account.security.update}
          </button>
        </div>
      </form>
    </section>
  );
}

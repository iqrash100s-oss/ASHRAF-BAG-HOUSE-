"use client";

/* Profile edit: name + phone (email is read-only — it's the login). */
import { useState, type FormEvent } from "react";
import { Check, Loader2 } from "lucide-react";
import type { SafeUser } from "@/types";
import { useSettings } from "@/context/SettingsProvider";
import { useAuth } from "@/context/AuthProvider";
import { Input } from "@/components/ui/Input";
import { authErrorText } from "@/components/auth/auth-utils";

export function ProfileSection({ user }: { user: SafeUser }) {
  const { t } = useSettings();
  const { setUser } = useAuth();

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    if (name.trim().length < 2) return setError(t.auth.errRequired);

    setLoading(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        user?: SafeUser;
      };
      if (!res.ok) {
        setError(authErrorText(t, data.error));
        return;
      }
      if (data.user) setUser(data.user);
      setSaved(true);
    } catch {
      setError(t.auth.errGeneric);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
      <h2 className="font-display text-xl font-medium">{t.account.profile.title}</h2>
      <p className="mt-1 text-sm text-muted">{t.account.profile.hint}</p>

      <form onSubmit={onSubmit} className="mt-6 flex max-w-lg flex-col gap-4" noValidate>
        <Input
          label={t.auth.name}
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          label={t.auth.email}
          value={user.email}
          readOnly
          disabled
          className="opacity-70"
        />
        <p className="-mt-2 text-xs text-muted-2">{t.account.profile.emailNote}</p>
        <Input
          label={t.auth.phone}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-500/10 px-3 py-2.5 text-sm text-red-500"
          >
            {error}
          </p>
        )}
        {saved && (
          <p
            role="status"
            className="flex items-center gap-2 rounded-xl bg-green-500/10 px-3 py-2.5 text-sm text-green-600"
          >
            <Check className="h-4 w-4" />
            {t.account.profile.saved}
          </p>
        )}

        <div>
          <button
            type="submit"
            disabled={loading}
            className="flex h-11 items-center justify-center gap-2 rounded-full bg-gold px-7 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {t.account.profile.save}
          </button>
        </div>
      </form>
    </section>
  );
}

"use client";

/* Address book: list + create/edit/delete, default toggle.
 * Server page re-fetches after each mutation via router.refresh(). */
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Home, Loader2, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { Input } from "@/components/ui/Input";
import { authErrorText } from "@/components/auth/auth-utils";

export interface AddressRow {
  id: string;
  label: string | null;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  region: string | null;
  postalCode: string | null;
  country: string;
  isDefault: boolean;
}

type Draft = {
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

const EMPTY: Draft = {
  label: "",
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  region: "",
  postalCode: "",
  country: "SA",
  isDefault: false,
};

export function AddressBook({ addresses }: { addresses: AddressRow[] }) {
  const { t } = useSettings();
  const router = useRouter();

  const [editing, setEditing] = useState<"new" | string | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function startNew() {
    setDraft(EMPTY);
    setError(null);
    setEditing("new");
  }

  function startEdit(a: AddressRow) {
    setDraft({
      label: a.label ?? "",
      fullName: a.fullName,
      phone: a.phone,
      line1: a.line1,
      line2: a.line2 ?? "",
      city: a.city,
      region: a.region ?? "",
      postalCode: a.postalCode ?? "",
      country: a.country,
      isDefault: a.isDefault,
    });
    setError(null);
    setEditing(a.id);
  }

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (editing === null) return;

    if (draft.fullName.trim().length < 2) return setError(t.auth.errRequired);
    if (draft.phone.trim().length < 5) return setError(t.auth.errRequired);
    if (draft.line1.trim().length < 3) return setError(t.auth.errRequired);
    if (draft.city.trim().length < 2) return setError(t.auth.errRequired);

    setSaving(true);
    try {
      const payload = {
        label: draft.label.trim(),
        fullName: draft.fullName.trim(),
        phone: draft.phone.trim(),
        line1: draft.line1.trim(),
        line2: draft.line2.trim(),
        city: draft.city.trim(),
        region: draft.region.trim(),
        postalCode: draft.postalCode.trim(),
        country: draft.country.trim() || "SA",
        isDefault: draft.isDefault,
      };
      const res =
        editing === "new"
          ? await fetch("/api/account/addresses", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify(payload),
            })
          : await fetch(`/api/account/addresses?id=${encodeURIComponent(editing)}`, {
              method: "PATCH",
              headers: { "content-type": "application/json" },
              body: JSON.stringify(payload),
            });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(authErrorText(t, data.error));
        return;
      }
      setEditing(null);
      router.refresh();
    } catch {
      setError(t.auth.errGeneric);
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(a: AddressRow) {
    if (!window.confirm(`${t.account.addresses.delete}?`)) return;
    try {
      await fetch(`/api/account/addresses?id=${encodeURIComponent(a.id)}`, {
        method: "DELETE",
      });
      router.refresh();
    } catch {
      /* keep list as-is; user can retry */
    }
  }

  async function onSetDefault(a: AddressRow) {
    try {
      await fetch(`/api/account/addresses?id=${encodeURIComponent(a.id)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          label: a.label ?? "",
          fullName: a.fullName,
          phone: a.phone,
          line1: a.line1,
          line2: a.line2 ?? "",
          city: a.city,
          region: a.region ?? "",
          postalCode: a.postalCode ?? "",
          country: a.country,
          isDefault: true,
        }),
      });
      router.refresh();
    } catch {
      /* ignore */
    }
  }

  return (
    <section className="rounded-3xl border border-line bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-5">
        <h2 className="font-display text-xl font-medium">{t.account.addresses.title}</h2>
        {editing === null && (
          <button
            type="button"
            onClick={startNew}
            className="flex items-center gap-1.5 rounded-full bg-gold px-4 py-2 text-xs font-semibold text-gold-ink transition hover:bg-gold-hover"
          >
            <Plus className="h-3.5 w-3.5" />
            {t.account.addresses.add}
          </button>
        )}
      </div>

      {editing !== null ? (
        <form onSubmit={onSubmit} className="grid max-w-xl gap-4 p-6 sm:grid-cols-2" noValidate>
          <Input
            label={t.account.addresses.label}
            value={draft.label}
            onChange={(e) => set("label", e.target.value)}
            placeholder="Home"
          />
          <Input
            label={t.account.addresses.fullName}
            value={draft.fullName}
            onChange={(e) => set("fullName", e.target.value)}
          />
          <Input
            label={t.account.addresses.phone}
            type="tel"
            inputMode="tel"
            value={draft.phone}
            onChange={(e) => set("phone", e.target.value)}
            className="sm:col-span-2"
          />
          <Input
            label={t.account.addresses.line1}
            value={draft.line1}
            onChange={(e) => set("line1", e.target.value)}
            className="sm:col-span-2"
          />
          <Input
            label={t.account.addresses.line2}
            value={draft.line2}
            onChange={(e) => set("line2", e.target.value)}
            className="sm:col-span-2"
          />
          <Input
            label={t.account.addresses.city}
            value={draft.city}
            onChange={(e) => set("city", e.target.value)}
          />
          <Input
            label={t.account.addresses.region}
            value={draft.region}
            onChange={(e) => set("region", e.target.value)}
          />
          <Input
            label={t.account.addresses.postalCode}
            value={draft.postalCode}
            onChange={(e) => set("postalCode", e.target.value)}
          />
          <Input
            label={t.account.addresses.country}
            value={draft.country}
            onChange={(e) => set("country", e.target.value)}
            maxLength={2}
          />

          <label className="flex items-center gap-2 text-sm text-foreground sm:col-span-2">
            <input
              type="checkbox"
              checked={draft.isDefault}
              onChange={(e) => set("isDefault", e.target.checked)}
              className="h-4 w-4 accent-[var(--color-gold,#a67c2e)]"
            />
            {t.account.addresses.setDefault}
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-500/10 px-3 py-2.5 text-sm text-red-500 sm:col-span-2"
            >
              {error}
            </p>
          )}

          <div className="flex gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="flex h-11 items-center justify-center gap-2 rounded-full bg-gold px-7 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {t.account.addresses.save}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-11 rounded-full border border-line px-6 text-sm font-semibold text-foreground transition hover:border-gold/50"
            >
              {t.account.addresses.cancel}
            </button>
          </div>
        </form>
      ) : addresses.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
          <Home className="h-7 w-7 text-muted-2" />
          <p className="font-display text-lg font-medium">{t.account.addresses.empty}</p>
          <p className="max-w-sm text-sm text-muted">{t.account.addresses.emptyHint}</p>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {addresses.map((a) => (
            <li key={a.id} className="flex flex-wrap items-start justify-between gap-3 px-6 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    {a.label || a.fullName}
                  </span>
                  {a.isDefault && (
                    <span className="flex items-center gap-1 rounded-full bg-gold/10 px-2 py-0.5 text-[11px] font-semibold text-gold">
                      <Star className="h-3 w-3 fill-current" />
                      {t.account.addresses.default}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted">
                  {a.fullName} · {a.phone}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  {[a.line1, a.line2, a.city, a.region, a.postalCode, a.country]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>

              <div className="flex items-center gap-1">
                {!a.isDefault && (
                  <button
                    type="button"
                    onClick={() => onSetDefault(a)}
                    title={t.account.addresses.setDefault}
                    className="grid h-9 w-9 place-items-center rounded-full text-muted-2 transition hover:bg-surface-2 hover:text-gold"
                  >
                    <Star className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startEdit(a)}
                  aria-label={t.account.addresses.edit}
                  className="grid h-9 w-9 place-items-center rounded-full text-muted-2 transition hover:bg-surface-2 hover:text-foreground"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(a)}
                  aria-label={t.account.addresses.delete}
                  className="grid h-9 w-9 place-items-center rounded-full text-muted-2 transition hover:bg-surface-2 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

"use client";

/* Banner CRUD — announcement bar + homepage offer (Phase 6 content). */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Pencil, Plus, Trash2 } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { bannerSchema } from "@/lib/validation";

export interface BannerRow {
  id: string;
  placement: "announcement" | "offer";
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  link: string;
  image: string;
  enabled: boolean;
  sortOrder: number;
}

interface Props {
  banners: BannerRow[];
}

const inputCls =
  "h-11 w-full rounded-xl border border-line bg-background px-3.5 text-sm focus:border-gold focus:outline-none";

function emptyBanner(): BannerRow {
  return {
    id: "",
    placement: "announcement",
    titleEn: "",
    titleAr: "",
    subtitleEn: "",
    subtitleAr: "",
    link: "",
    image: "",
    enabled: true,
    sortOrder: 0,
  };
}

function BannerFields({
  value,
  onChange,
}: {
  value: BannerRow;
  onChange: (v: BannerRow) => void;
}) {
  const { t } = useSettings();
  const b = t.admin.banners;
  const set = <K extends keyof BannerRow>(key: K, v: BannerRow[K]) =>
    onChange({ ...value, [key]: v });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-muted">{b.placement}</span>
        <select
          value={value.placement}
          onChange={(e) => set("placement", e.target.value as BannerRow["placement"])}
          className={inputCls}
        >
          <option value="announcement">{b.placementAnnouncement}</option>
          <option value="offer">{b.placementOffer}</option>
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-muted">{b.order}</span>
        <input
          type="number"
          min={0}
          value={value.sortOrder}
          onChange={(e) => set("sortOrder", Number(e.target.value) || 0)}
          className={inputCls}
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-muted">{b.titleEn}</span>
        <input
          value={value.titleEn}
          onChange={(e) => set("titleEn", e.target.value)}
          className={inputCls}
          required
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-muted">{b.titleAr}</span>
        <input
          value={value.titleAr}
          onChange={(e) => set("titleAr", e.target.value)}
          className={inputCls}
          dir="rtl"
          required
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-muted">{b.subtitleEn}</span>
        <input
          value={value.subtitleEn}
          onChange={(e) => set("subtitleEn", e.target.value)}
          className={inputCls}
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-muted">{b.subtitleAr}</span>
        <input
          value={value.subtitleAr}
          onChange={(e) => set("subtitleAr", e.target.value)}
          className={inputCls}
          dir="rtl"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-muted">{b.link}</span>
        <input
          value={value.link}
          onChange={(e) => set("link", e.target.value)}
          placeholder="/shop or https://…"
          className={inputCls}
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-muted">{b.image}</span>
        <input
          value={value.image}
          onChange={(e) => set("image", e.target.value)}
          placeholder="/images/…"
          className={inputCls}
        />
      </label>
      <label className="flex items-center gap-3 sm:col-span-2">
        <input
          type="checkbox"
          checked={value.enabled}
          onChange={(e) => set("enabled", e.target.checked)}
          className="size-4 accent-gold"
        />
        <span className="text-sm font-medium">{b.enabled}</span>
      </label>
    </div>
  );
}

export function BannerManager({ banners }: Props) {
  const { t } = useSettings();
  const b = t.admin.banners;
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [showCreate, setShowCreate] = useState(false);
  const [draft, setDraft] = useState<BannerRow>(emptyBanner);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, BannerRow>>({});
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function flash(text: string) {
    setMessage(text);
    setError(null);
    window.setTimeout(() => setMessage(null), 3000);
  }

  async function post(url: string, method: string, payload: BannerRow) {
    const parsed = bannerSchema.safeParse(payload);
    if (!parsed.success) {
      setError(b.errValidation);
      return false;
    }
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(parsed.data),
    });
    if (!res.ok) {
      setError(b.errGeneric);
      return false;
    }
    return true;
  }

  function create() {
    setError(null);
    startTransition(async () => {
      const ok = await post("/api/admin/banners", "POST", draft);
      if (!ok) return;
      setShowCreate(false);
      setDraft(emptyBanner());
      flash(b.created);
      router.refresh();
    });
  }

  function save(banner: BannerRow) {
    setError(null);
    startTransition(async () => {
      const ok = await post(`/api/admin/banners/${banner.id}`, "PATCH", banner);
      if (!ok) return;
      setEditingId(null);
      flash(b.saved);
      router.refresh();
    });
  }

  function remove(banner: BannerRow) {
    if (!window.confirm(b.confirmDelete)) return;
    setError(null);
    startTransition(async () => {
      const res = await fetch(`/api/admin/banners/${banner.id}`, { method: "DELETE" });
      if (!res.ok) {
        setError(b.errGeneric);
        return;
      }
      flash(b.deleted);
      router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-medium">{b.title}</h1>
          <p className="mt-1 max-w-xl text-sm text-muted">{b.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover"
        >
          <Plus className="h-4 w-4" />
          {b.newBanner}
        </button>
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

      {showCreate && (
        <section className="rounded-3xl border border-gold/40 bg-gold/5 p-5">
          <BannerFields value={draft} onChange={setDraft} />
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              disabled={isPending}
              onClick={create}
              className="rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover disabled:opacity-60"
            >
              {b.create}
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-full border border-line px-6 py-2.5 text-sm font-medium"
            >
              {t.admin.banners.back}
            </button>
          </div>
        </section>
      )}

      <ul className="space-y-3">
        {banners.map((banner) => {
          const editing = editingId === banner.id;
          const value = edits[banner.id] ?? banner;
          return (
            <li key={banner.id} className="rounded-3xl border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
                        banner.placement === "offer"
                          ? "bg-violet-500/10 text-violet-600"
                          : "bg-sky-500/10 text-sky-600"
                      }`}
                    >
                      {banner.placement === "offer"
                        ? b.placementOffer
                        : b.placementAnnouncement}
                    </span>
                    <span className="truncate">{banner.titleEn}</span>
                    {!banner.enabled && (
                      <span className="text-[11px] font-medium text-muted">
                        ({b.enabled}: ✕)
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted" dir="rtl">
                    {banner.titleAr}
                    {banner.subtitleEn ? ` · ${banner.subtitleEn}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(editing ? null : banner.id);
                      setEdits((m) => ({ ...m, [banner.id]: banner }));
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-xs font-semibold transition hover:border-gold hover:text-gold"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {b.edit}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition ${editing ? "rotate-180" : ""}`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(banner)}
                    className="rounded-full border border-line p-2 text-muted transition hover:border-red-400 hover:text-red-500"
                    aria-label={b.delete}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {editing && (
                <div className="mt-4 border-t border-line pt-4">
                  <BannerFields
                    value={value}
                    onChange={(v) => setEdits((m) => ({ ...m, [banner.id]: v }))}
                  />
                  <div className="mt-4 flex gap-3">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => save(value)}
                      className="rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover disabled:opacity-60"
                    >
                      {b.save}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-full border border-line px-6 py-2.5 text-sm font-medium"
                    >
                      {t.admin.banners.back}
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
        {banners.length === 0 && !showCreate && (
          <li className="rounded-3xl border border-dashed border-line px-5 py-10 text-center text-sm text-muted">
            {b.empty}
          </li>
        )}
      </ul>
    </div>
  );
}

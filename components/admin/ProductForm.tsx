"use client";

/* Product create/edit form (Phase 6 inventory).
 * Money inputs are in SAR major units → converted to minor units on
 * submit (DB never stores floats). Dynamic color/size/image rows. */
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { adminProductSchema, type AdminProductInput } from "@/lib/validation";

export interface CategoryOption {
  id: string;
  name: string;
}

export interface ProductInitial {
  id: string;
  name: string;
  nameAr: string;
  slug: string;
  description: string;
  descriptionAr: string;
  price: number; // minor
  discountPrice: number | null; // minor
  stock: number;
  sku: string;
  published: boolean;
  colors: { name: string; nameAr: string; hex: string }[];
  sizes: string[];
  images: string[];
  categoryIds: string[];
}

interface Props {
  mode: "create" | "edit";
  initial?: ProductInitial;
  categories: CategoryOption[];
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function toSar(minor: number | null | undefined): string {
  if (minor == null) return "";
  return (minor / 100).toFixed(2);
}

function parseSar(value: string): number | null {
  const n = Number.parseFloat(value.replace(",", "."));
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

export function ProductForm({ mode, initial, categories }: Props) {
  const { t } = useSettings();
  const f = t.admin.products;
  const router = useRouter();

  const [name, setName] = useState(initial?.name ?? "");
  const [nameAr, setNameAr] = useState(initial?.nameAr ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [descriptionAr, setDescriptionAr] = useState(initial?.descriptionAr ?? "");
  const [priceSar, setPriceSar] = useState(toSar(initial?.price));
  const [compareAtSar, setCompareAtSar] = useState(toSar(initial?.discountPrice));
  const [stock, setStock] = useState(String(initial?.stock ?? 0));
  const [sku, setSku] = useState(initial?.sku ?? "");
  const [published, setPublished] = useState(initial?.published ?? true);
  const [colors, setColors] = useState(initial?.colors ?? []);
  const [sizes, setSizes] = useState<string[]>(initial?.sizes ?? []);
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [categoryIds, setCategoryIds] = useState<string[]>(initial?.categoryIds ?? []);

  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const priceValid = useMemo(() => parseSar(priceSar) !== null, [priceSar]);
  const compareValid = useMemo(
    () => compareAtSar === "" || parseSar(compareAtSar) !== null,
    [compareAtSar],
  );

  function buildPayload(): AdminProductInput | null {
    const price = parseSar(priceSar);
    if (price === null) {
      setFieldError("price");
      setError(f.invalidPrice);
      return null;
    }
    const discountPrice = compareAtSar === "" ? null : parseSar(compareAtSar);
    if (compareAtSar !== "" && discountPrice === null) {
      setFieldError("price");
      setError(f.invalidPrice);
      return null;
    }

    const payload = {
      name: name.trim(),
      nameAr: nameAr.trim(),
      slug: slug.trim(),
      description: description.trim(),
      descriptionAr: descriptionAr.trim(),
      price,
      discountPrice,
      stock: Number(stock) || 0,
      sku: sku.trim(),
      published,
      colors,
      sizes: sizes.filter((s) => s.trim() !== ""),
      images: images.filter((s) => s.trim() !== ""),
      categoryIds,
    };

    const parsed = adminProductSchema.safeParse(payload);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setFieldError(String(issue?.path[0] ?? ""));
      setError(
        issue?.path[0] === "slug"
          ? f.invalidSlug
          : issue?.path[0] === "price" || issue?.path[0] === "discountPrice"
            ? f.invalidPrice
            : f.errValidation,
      );
      return null;
    }
    setFieldError(null);
    return parsed.data;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const payload = buildPayload();
    if (!payload) return;

    setSaving(true);
    try {
      const res = await fetch(
        mode === "create" ? "/api/admin/products" : `/api/admin/products/${initial!.id}`,
        {
          method: mode === "create" ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data: { error?: string; product?: { id: string } } = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.error === "conflict") setError(f.errConflict);
        else if (data.error === "validation_error") setError(f.errValidation);
        else setError(f.errGeneric);
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError(f.errGeneric);
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "h-11 w-full rounded-xl border border-line bg-background px-3.5 text-sm focus:border-gold focus:outline-none";
  const invalidCls = "border-red-500/70";

  function field(label: string, key: string, node: React.ReactNode, hint?: string) {
    return (
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
        {node}
        {hint && <span className="mt-1 block text-[11px] text-muted">{hint}</span>}
        {fieldError === key && (
          <span className="mt-1 block text-[11px] text-red-600">{f.errValidation}</span>
        )}
      </label>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-medium">
          {mode === "create" ? f.formCreate : initial?.name}
        </h1>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {f.back}
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600"
        >
          {error}
        </div>
      )}

      {/* General */}
      <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="mb-4 font-display text-lg font-medium">{f.general}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {field(f.nameEn, "name", (
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
              className={`${inputCls} ${fieldError === "name" ? invalidCls : ""}`}
              required
              minLength={2}
            />
          ))}
          {field(f.nameAr, "nameAr", (
            <input
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              className={`${inputCls} ${fieldError === "nameAr" ? invalidCls : ""}`}
              required
              minLength={2}
              dir="rtl"
            />
          ))}
          {field(f.slug, "slug", (
            <input
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase());
              }}
              className={`${inputCls} ${fieldError === "slug" ? invalidCls : ""}`}
              placeholder="heritage-tote"
              required
            />
          ), f.slugHint)}
          {field(f.category, "categoryIds", (
            <select
              value={categoryIds[0] ?? ""}
              onChange={(e) => setCategoryIds(e.target.value ? [e.target.value] : [])}
              className={inputCls}
            >
              <option value="">—</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          ))}
          <div className="sm:col-span-2">
            {field(f.descEn, "description", (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-line bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            ))}
          </div>
          <div className="sm:col-span-2">
            {field(f.descAr, "descriptionAr", (
              <textarea
                value={descriptionAr}
                onChange={(e) => setDescriptionAr(e.target.value)}
                rows={3}
                dir="rtl"
                className="w-full rounded-xl border border-line bg-background px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Pricing & inventory */}
      <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="mb-4 font-display text-lg font-medium">{f.pricing}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {field(f.priceSar, "price", (
            <input
              value={priceSar}
              onChange={(e) => {
                setPriceSar(e.target.value);
                setFieldError(null);
              }}
              inputMode="decimal"
              placeholder="899.00"
              className={`${inputCls} ${!priceValid ? invalidCls : ""}`}
              required
            />
          ), f.invalidPrice)}
          {field(f.compareAt, "discountPrice", (
            <input
              value={compareAtSar}
              onChange={(e) => setCompareAtSar(e.target.value)}
              inputMode="decimal"
              placeholder="1099.00"
              className={`${inputCls} ${!compareValid ? invalidCls : ""}`}
            />
          ))}
          {field(f.stockQty, "stock", (
            <input
              value={stock}
              onChange={(e) => setStock(e.target.value.replace(/[^0-9]/g, ""))}
              inputMode="numeric"
              className={inputCls}
              required
            />
          ))}
          {field(f.sku, "sku", (
            <input
              value={sku}
              onChange={(e) => setSku(e.target.value.toUpperCase())}
              className={`${inputCls} ${fieldError === "sku" ? invalidCls : ""}`}
              placeholder="ABH-TOTE-001"
              required
              minLength={3}
            />
          ))}
        </div>
      </section>

      {/* Options */}
      <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="mb-4 font-display text-lg font-medium">{f.options}</h2>

        {/* Colors */}
        <div className="mb-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-muted">{f.colors}</span>
            <button
              type="button"
              onClick={() =>
                setColors((c) => [...c, { name: "", nameAr: "", hex: "#1c1a17" }])
              }
              className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-semibold hover:border-gold hover:text-gold"
            >
              <Plus className="h-3.5 w-3.5" />
              {f.addColor}
            </button>
          </div>
          <div className="space-y-2">
            {colors.map((c, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2">
                <input
                  value={c.name}
                  onChange={(e) =>
                    setColors((arr) =>
                      arr.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)),
                    )
                  }
                  placeholder={f.colorName}
                  className="h-10 w-36 rounded-xl border border-line bg-background px-3 text-sm focus:border-gold focus:outline-none"
                />
                <input
                  value={c.nameAr}
                  onChange={(e) =>
                    setColors((arr) =>
                      arr.map((x, j) => (j === i ? { ...x, nameAr: e.target.value } : x)),
                    )
                  }
                  placeholder={f.colorNameAr}
                  dir="rtl"
                  className="h-10 w-36 rounded-xl border border-line bg-background px-3 text-sm focus:border-gold focus:outline-none"
                />
                <input
                  type="color"
                  value={c.hex}
                  onChange={(e) =>
                    setColors((arr) =>
                      arr.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)),
                    )
                  }
                  className="h-10 w-12 cursor-pointer rounded-lg border border-line bg-background p-1"
                  aria-label={f.hex}
                />
                <button
                  type="button"
                  onClick={() => setColors((arr) => arr.filter((_, j) => j !== i))}
                  className="rounded-full p-2 text-muted transition hover:text-red-500"
                  aria-label="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Sizes */}
        <div className="mb-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-muted">{f.sizes}</span>
            <button
              type="button"
              onClick={() => setSizes((s) => [...s, ""])}
              className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-semibold hover:border-gold hover:text-gold"
            >
              <Plus className="h-3.5 w-3.5" />
              {f.addSize}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s, i) => (
              <div key={i} className="flex items-center gap-1">
                <input
                  value={s}
                  onChange={(e) =>
                    setSizes((arr) => arr.map((x, j) => (j === i ? e.target.value : x)))
                  }
                  placeholder={f.sizePlaceholder}
                  className="h-10 w-28 rounded-xl border border-line bg-background px-3 text-sm focus:border-gold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSizes((arr) => arr.filter((_, j) => j !== i))}
                  className="rounded-full p-2 text-muted transition hover:text-red-500"
                  aria-label="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Images */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-muted">{f.images}</span>
            <button
              type="button"
              onClick={() => setImages((s) => [...s, ""])}
              className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-xs font-semibold hover:border-gold hover:text-gold"
            >
              <Plus className="h-3.5 w-3.5" />
              {f.addImage}
            </button>
          </div>
          <div className="space-y-2">
            {images.map((img, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  value={img}
                  onChange={(e) =>
                    setImages((arr) => arr.map((x, j) => (j === i ? e.target.value : x)))
                  }
                  placeholder={f.imagePlaceholder}
                  className="h-10 flex-1 rounded-xl border border-line bg-background px-3 text-sm focus:border-gold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setImages((arr) => arr.filter((_, j) => j !== i))}
                  className="rounded-full p-2 text-muted transition hover:text-red-500"
                  aria-label="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visibility + submit */}
      <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="mb-3 font-display text-lg font-medium">{f.visibility}</h2>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="size-4 accent-gold"
          />
          <span className="text-sm font-medium">{f.publishedLabel}</span>
        </label>

        <div className="mt-5 flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-gold px-7 py-3 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover disabled:opacity-60"
          >
            {saving ? f.saving : mode === "create" ? f.formCreate : f.formSave}
          </button>
          <Link
            href="/admin/products"
            className="rounded-full border border-line px-7 py-3 text-sm font-medium transition hover:bg-surface-2"
          >
            {f.back}
          </Link>
        </div>
      </section>
    </form>
  );
}

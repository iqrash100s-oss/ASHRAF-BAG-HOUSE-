"use client";

/* ============================================================
 * Checkout — Phase 5.
 *  • Totals come from the DATABASE: the client only sends item
 *    IDs + qty; the server re-prices everything
 *  • Card gateways are disabled until their API keys exist —
 *    a checkout NEVER fakes success
 *  • COD confirms instantly; card payments redirect to the
 *    hosted gateway page
 * ============================================================ */
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Banknote, CreditCard, Lock, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartProvider";
import { useSettings } from "@/context/SettingsProvider";
import { formatPrice } from "@/lib/format";
import { site } from "@/lib/site";
import { useStoreConfig } from "@/lib/store-config";
import { checkoutSchema } from "@/lib/validation";
import { Input } from "@/components/ui/Input";

interface AddressPrefill {
  id: string;
  label: string | null;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
}

interface Props {
  prefill: { name: string; email: string; phone: string } | null;
  addresses: AddressPrefill[];
  canceled: boolean;
}

type Method = "cod" | "tap" | "stripe";

function SectionCard({
  step,
  title,
  children,
}: {
  step: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-medium">
        <span className="flex size-6 items-center justify-center rounded-full bg-gold text-[11px] font-bold text-gold-ink">
          {step}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function CheckoutPageContent({ prefill, addresses, canceled }: Props) {
  const { t, locale, currency } = useSettings();
  const checkout = t.checkout;
  const { items, subtotal, clearCart } = useCart();
  const store = useStoreConfig();
  const config = useMemo(
    () => ({
      cod: store?.cod ?? true,
      tap: store?.tap ?? false,
      stripe: store?.stripe ?? false,
    }),
    [store?.cod, store?.tap, store?.stripe],
  );

  // Display-side shipping (server re-computes authoritatively in quoteOrder).
  const threshold = store?.freeShippingThreshold ?? site.freeShippingThreshold;
  const flatFee = store?.flatShippingFee ?? site.flatShippingFee;
  const shipping = subtotal >= threshold ? 0 : flatFee;
  const total = subtotal + shipping;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState("");
  const [postal, setPostal] = useState("");
  const [country, setCountry] = useState("SA");
  const [note, setNote] = useState("");
  const [method, setMethod] = useState<Method>("cod");
  const [addressPick, setAddressPick] = useState<string>(
    addresses[0]?.id ?? "new",
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Account prefill (first render only).
  useEffect(() => {
    if (prefill && !name) {
      setName(prefill.name);
      setEmail(prefill.email);
      setPhone(prefill.phone);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill]);

  // Apply the default saved address once.
  useEffect(() => {
    if (addresses.length > 0 && addressPick === addresses[0].id) {
      const a = addresses[0];
      setLine1(a.line1);
      setLine2(a.line2);
      setCity(a.city);
      setRegion(a.region);
      setPostal(a.postalCode);
      setCountry(a.country);
      if (!phone) setPhone(a.phone);
      if (!name) setName(a.fullName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addresses]);

  // Keep the selected method on an enabled option as config resolves.
  useEffect(() => {
    const enabled: Method[] = [];
    if (config.cod) enabled.push("cod");
    if (config.tap) enabled.push("tap");
    if (config.stripe) enabled.push("stripe");
    if (enabled.length === 0) return;
    if (!enabled.includes(method)) setMethod(enabled[0]);
  }, [config.cod, config.tap, config.stripe, method]);

  const methods: {
    id: Method;
    label: string;
    hint: string;
    enabled: boolean;
    icon: React.ReactNode;
  }[] = useMemo(
    () => [
      {
        id: "cod",
        label: checkout.payCod,
        hint: checkout.payCodHint,
        enabled: true,
        icon: <Banknote className="size-5" />,
      },
      {
        id: "tap",
        label: `${checkout.payCard} · ${checkout.payTap}`,
        hint: config.tap ? "secure.tap.company" : checkout.gatewayMissing,
        enabled: config.tap,
        icon: <CreditCard className="size-5" />,
      },
      {
        id: "stripe",
        label: `${checkout.payCard} · ${checkout.payStripe}`,
        hint: config.stripe ? "checkout.stripe.com" : checkout.gatewayMissing,
        enabled: config.stripe,
        icon: <CreditCard className="size-5" />,
      },
    ],
    [checkout, config],
  );

  async function placeOrder() {
    setError(null);

    const payload = {
      items: items.map((i) => ({
        productId: i.productId,
        qty: i.qty,
        color: i.color ?? "",
        size: i.size ?? "",
      })),
      customerName: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      note: note.trim(),
      address: {
        line1: line1.trim(),
        line2: line2.trim() || undefined,
        city: city.trim(),
        region: region.trim() || undefined,
        postal: postal.trim() || undefined,
        country: country.trim() || "SA",
      },
      paymentMethod: method,
    };

    const parsed = checkoutSchema.safeParse(payload);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      setError(
        first?.path.includes("email") ? checkout.errEmail : checkout.errRequired,
      );
      return;
    }
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data: {
        error?: string;
        item?: string;
        redirectUrl?: string;
      } = await res.json().catch(() => ({}));

      if (!res.ok || !data.redirectUrl) {
        if (data.error === "out_of_stock") {
          setError(checkout.errOutOfStock.replace("{item}", data.item ?? ""));
        } else if (data.error === "cod_disabled") {
          setError(checkout.errCodDisabled);
        } else if (data.error === "gateway_unavailable") {
          setError(checkout.errGateway);
        } else if (data.error === "rate_limited") {
          setError(t.auth.errRateLimited);
        } else if (data.error === "validation_error") {
          setError(checkout.errRequired);
        } else {
          setError(checkout.errGeneric);
        }
        return;
      }

      // Order is created (or the gateway session is live) — clear the
      // bag and go to the confirmation / hosted payment page.
      if (method === "cod") clearCart();
      window.location.href = data.redirectUrl;
    } catch {
      setError(checkout.errGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  // Empty bag — nothing to check out.
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-line bg-surface p-10 text-center">
        <h1 className="font-display text-xl font-medium">{checkout.empty}</h1>
        <p className="mt-2 text-sm text-muted">{checkout.emptyHint}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/cart"
            className="rounded-full border border-line px-5 py-2.5 text-sm font-medium transition hover:bg-surface-2"
          >
            {t.cart.title}
          </Link>
          <Link
            href="/shop"
            className="rounded-full bg-gold px-6 py-2.5 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover"
          >
            {t.cart.continue}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-medium">
        {checkout.title}
      </h1>

      {canceled && (
        <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600">
          {checkout.canceled}
        </div>
      )}

      {error && (
        <div
          className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <SectionCard step={1} title={checkout.contact}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label={checkout.name} value={name} onChange={(e) => setName(e.target.value)} required />
              <Input
                label={checkout.email}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label={checkout.phone}
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </SectionCard>

          <SectionCard step={2} title={checkout.shippingAddress}>
            {addresses.length > 0 && (
              <label className="mb-4 block">
                <span className="mb-1.5 block text-xs font-medium text-muted">
                  {t.account.addresses.title}
                </span>
                <select
                  value={addressPick}
                  onChange={(e) => {
                    const v = e.target.value;
                    setAddressPick(v);
                    const a = addresses.find((x) => x.id === v);
                    if (a) {
                      setLine1(a.line1);
                      setLine2(a.line2);
                      setCity(a.city);
                      setRegion(a.region);
                      setPostal(a.postalCode);
                      setCountry(a.country);
                      if (!phone) setPhone(a.phone);
                      if (!name) setName(a.fullName);
                    } else {
                      setLine1("");
                      setLine2("");
                      setCity("");
                      setRegion("");
                      setPostal("");
                    }
                  }}
                  className="h-11 w-full rounded-full border border-line bg-background px-4 text-sm focus:border-gold focus:outline-none"
                >
                  {addresses.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label || a.line1} — {a.city}
                    </option>
                  ))}
                  <option value="new">{checkout.line1}…</option>
                </select>
              </label>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input label={checkout.line1} value={line1} onChange={(e) => setLine1(e.target.value)} required />
              </div>
              <div className="sm:col-span-2">
                <Input label={checkout.line2} value={line2} onChange={(e) => setLine2(e.target.value)} />
              </div>
              <Input label={checkout.city} value={city} onChange={(e) => setCity(e.target.value)} required />
              <Input label={checkout.region} value={region} onChange={(e) => setRegion(e.target.value)} />
              <Input label={checkout.postalCode} value={postal} onChange={(e) => setPostal(e.target.value)} />
              <Input label={checkout.country} value={country} onChange={(e) => setCountry(e.target.value)} required />
              <div className="sm:col-span-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-muted">
                    {checkout.note}
                  </span>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={2}
                    placeholder={checkout.notePlaceholder}
                    className="w-full rounded-2xl border border-line bg-background px-4 py-2.5 text-sm placeholder:text-muted focus:border-gold focus:outline-none"
                  />
                </label>
              </div>
            </div>
          </SectionCard>

          <SectionCard step={3} title={checkout.payment}>
            <div className="space-y-3">
              {methods.map((m) => (
                <label
                  key={m.id}
                  className={[
                    "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition",
                    m.enabled
                      ? method === m.id
                        ? "border-gold bg-gold/5"
                        : "border-line hover:border-gold/50"
                      : "cursor-not-allowed border-line bg-surface-2 opacity-60",
                  ].join(" ")}
                >
                  <input
                    type="radio"
                    name="payment-method"
                    value={m.id}
                    checked={method === m.id}
                    disabled={!m.enabled}
                    onChange={() => setMethod(m.id)}
                    className="mt-1 size-4 accent-gold"
                  />
                  <span className="flex-1">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      {m.icon}
                      {m.label}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">{m.hint}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-muted">
              <Lock className="size-3.5" />
              {checkout.sarNote}
            </p>
          </SectionCard>
        </div>

        {/* ---- Summary ---- */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-line bg-surface p-5">
            <h2 className="mb-4 font-display text-lg font-medium">
              {checkout.summary}
            </h2>
            <ul className="mb-4 divide-y divide-line">
              {items.map((i) => (
                <li
                  key={`${i.productId}__${i.color ?? ""}__${i.size ?? ""}`}
                  className="flex gap-3 py-3"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-line bg-surface-2">
                    <Image
                      src={i.image || "/images/placeholder-bag.svg"}
                      alt={i.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {locale === "ar" ? i.nameAr : i.name}
                    </p>
                    <p className="text-xs text-muted">
                      {[i.color, i.size].filter(Boolean).join(" · ")}
                      {i.color || i.size ? " · " : ""}×{i.qty}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {formatPrice(i.price * i.qty, currency, locale)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex items-baseline justify-between">
                <dt className="text-muted">{checkout.subtotal}</dt>
                <dd className="font-medium">
                  {formatPrice(subtotal, currency, locale)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-muted">{checkout.shipping}</dt>
                <dd className={shipping === 0 ? "font-medium text-gold" : ""}>
                  {shipping === 0
                    ? checkout.free
                    : formatPrice(shipping, currency, locale)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <dt className="font-medium">{checkout.total}</dt>
                <dd className="font-display text-xl font-semibold">
                  {formatPrice(total, currency, locale)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={placeOrder}
              disabled={submitting || items.length === 0 || (!config.cod && !config.tap && !config.stripe)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover disabled:opacity-60"
            >
              <ShieldCheck className="size-4" />
              {submitting
                ? checkout.placing
                : method === "cod"
                  ? checkout.placeOrder
                  : checkout.payNow}
            </button>

            <p className="mt-3 text-center text-[11px] text-muted">
              {checkout.sarNote}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ============================================================
 * Tap Payments (MENA) — hosted checkout adapter.
 *  • Create:  POST /v2/charges  → transaction.url (hosted page)
 *  • Verify:  GET  /v2/charges/{id}  — the ONLY status we trust
 *  • Webhook: hashstring header (HMAC-SHA256) is logged as a
 *    diagnostic; the handler's trust boundary is the API re-fetch.
 * Docs: https://developers.tap.company
 * ============================================================ */
import type { CheckoutInput, CheckoutSession, PaymentGateway, VerifyResult } from "./index";

const API = "https://api.tap.company/v2";

function secretKey(): string | null {
  const key = process.env.TAP_SECRET_KEY?.trim();
  return key && key.length > 10 ? key : null;
}

/** "0551234567" / "+966 55 123 4567" → { country_code, number } (SA default). */
function splitPhone(raw: string): { country_code: string; number: string } | undefined {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 9) return undefined;
  if (digits.startsWith("966")) {
    return { country_code: "966", number: digits.slice(3) };
  }
  if (digits.startsWith("1") && digits.length === 10) {
    return { country_code: "1", number: digits }; // NANP fallback
  }
  return { country_code: "966", number: digits.replace(/^0+/, "") };
}

/** Tap amounts use ISO decimals — SAR has2. */
function toDecimal(minor: number): number {
  return Number((minor / 100).toFixed(2));
}

export const tapGateway: PaymentGateway = {
  id: "tap",

  isConfigured() {
    return secretKey() !== null;
  },

  async createCheckout(input: CheckoutInput): Promise<CheckoutSession> {
    const key = secretKey();
    if (!key) throw new Error("TAP_NOT_CONFIGURED");

    const phone = splitPhone(input.customer.phone);
    const body = {
      amount: toDecimal(input.amountMinor),
      currency: "SAR",
      description: `Ashraf Bag House order ${input.orderNumber}`,
      reference: { order: input.orderNumber, idempotent: input.orderNumber },
      customer: {
        first_name: input.customer.name.split(" ")[0] || input.customer.name,
        ...(input.customer.name.includes(" ")
          ? { last_name: input.customer.name.split(" ").slice(1).join(" ") }
          : {}),
        email: input.customer.email,
        ...(phone ? { phone } : {}),
      },
      source: { id: "src_all" }, // Tap-hosted page with all methods
      redirect: { url: `${input.origin}/order-confirmation/${input.orderNumber}?via=tap` },
      post: { url: `${input.origin}/api/payments/tap/webhook` },
    };

    const res = await fetch(`${API}/charges`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = (await res.json().catch(() => null)) as
      | { id?: string; transaction?: { url?: string }; error?: { code?: string; description?: string } }
      | null;

    if (!res.ok || !data?.transaction?.url || !data.id) {
      throw new Error(
        `TAP_CREATE_FAILED: ${res.status} ${data?.error?.description ?? data?.error?.code ?? ""}`,
      );
    }

    return { redirectUrl: data.transaction.url, transactionId: data.id };
  },

  async verify(transactionId: string): Promise<VerifyResult> {
    const key = secretKey();
    if (!key) throw new Error("TAP_NOT_CONFIGURED");

    const res = await fetch(`${API}/charges/${encodeURIComponent(transactionId)}`, {
      headers: { Authorization: `Bearer ${key}`, accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`TAP_VERIFY_FAILED: ${res.status}`);

    const data = (await res.json().catch(() => null)) as {
      id?: string;
      status?: string;
      amount?: number | string;
      currency?: string;
      source?: { last4?: string; brand?: string };
    } | null;
    if (!data) throw new Error("TAP_VERIFY_EMPTY");

    const status = (data.status ?? "").toUpperCase();
    const paid = status === "CAPTURED" || status === "AUTHORIZED";
    const amountMinor = Math.round(Number(data.amount ?? 0) * 100);
    const last4 = data.source?.last4;

    return {
      paid,
      amountMinor,
      currency: data.currency ?? "SAR",
      maskedCard: last4 ? `•••• ${last4}` : undefined,
      rawStatus: status,
    };
  },
};

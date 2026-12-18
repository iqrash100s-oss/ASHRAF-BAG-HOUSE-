/* ============================================================
 * Payment gateway adapter registry (Phase 5).
 *
 * Design rules (hard requirements):
 *  • Raw card data NEVER touches this codebase — only hosted
 *    gateway pages and gateway tokens/references.
 *  • Nothing from the browser or a webhook body is trusted;
 *    every result is re-fetched from the gateway API with the
 *    secret key before an order is marked paid.
 *  • Gateways without API keys are simply "not configured" and
 *    disabled in the UI — never a fake success path.
 * ============================================================ */
import { tapGateway } from "./tap";
import { stripeGateway } from "./stripe";

export interface CheckoutInput {
  orderNumber: string;
  /** SAR minor units — the order's exact total. */
  amountMinor: number;
  customer: { name: string; email: string; phone: string };
  /** Request origin (scheme://host) for return/webhook URLs. */
  origin: string;
}

export interface CheckoutSession {
  redirectUrl: string;
  /** Gateway reference stored on the Payment row (e.g. chg_…, cs_…). */
  transactionId: string;
}

export interface VerifyResult {
  paid: boolean;
  /** Amount the gateway reports, SAR minor units (for equality check). */
  amountMinor: number;
  currency: string;
  /** e.g. "•••• 4242" — last4 only, never full PAN. */
  maskedCard?: string;
  rawStatus: string;
}

export interface PaymentGateway {
  id: "tap" | "stripe";
  isConfigured(): boolean;
  createCheckout(input: CheckoutInput): Promise<CheckoutSession>;
  /** Authoritative server-to-server status re-fetch. */
  verify(transactionId: string): Promise<VerifyResult>;
}

export const tap = tapGateway;
export const stripe = stripeGateway;

export function getGateway(id: string): PaymentGateway | null {
  if (id === "tap") return tapGateway;
  if (id === "stripe") return stripeGateway;
  return null;
}

/** Public capability flags — drives which payment options the UI enables. */
export function paymentConfig(): { cod: boolean; tap: boolean; stripe: boolean } {
  return {
    cod: true,
    tap: tapGateway.isConfigured(),
    stripe: stripeGateway.isConfigured(),
  };
}

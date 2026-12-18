/* Shared order-status display maps (client-safe, no server deps).
 * Used by the account order history and the order-confirmation page. */

export const STATUS_LABEL: Record<string, { en: string; ar: string }> = {
  PENDING: { en: "Pending", ar: "قيد الانتظار" },
  CONFIRMED: { en: "Confirmed", ar: "مؤكد" },
  PROCESSING: { en: "Processing", ar: "قيد التجهيز" },
  SHIPPED: { en: "Shipped", ar: "تم الشحن" },
  DELIVERED: { en: "Delivered", ar: "تم التوصيل" },
  CANCELLED: { en: "Cancelled", ar: "ملغي" },
  REFUNDED: { en: "Refunded", ar: "مسترد" },
};

export const STATUS_BADGE: Record<string, string> = {
  PENDING: "bg-amber-500/10 text-amber-600",
  CONFIRMED: "bg-sky-500/10 text-sky-600",
  PROCESSING: "bg-sky-500/10 text-sky-600",
  SHIPPED: "bg-violet-500/10 text-violet-600",
  DELIVERED: "bg-green-500/10 text-green-600",
  CANCELLED: "bg-red-500/10 text-red-500",
  REFUNDED: "bg-neutral-500/10 text-neutral-500",
};

/** Server-enforced workflow: allowed next statuses per current status.
 * CANCELLED restores stock; REFUNDED does not (goods may have shipped). */
export const TRANSITIONS: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED", "REFUNDED"],
  PROCESSING: ["SHIPPED", "CANCELLED", "REFUNDED"],
  SHIPPED: ["DELIVERED", "REFUNDED"],
  DELIVERED: ["REFUNDED"],
  CANCELLED: [],
  REFUNDED: [],
};

export function canTransition(from: string, to: string): boolean {
  return (TRANSITIONS[from] ?? []).includes(to);
}

export const PAYMENT_LABEL: Record<string, { en: string; ar: string }> = {
  CASH_ON_DELIVERY: { en: "Cash on delivery", ar: "الدفع عند الاستلام" },
  CARD: { en: "Card", ar: "بطاقة" },
  WALLET: { en: "Wallet", ar: "محفظة" },
  BANK_TRANSFER: { en: "Bank transfer", ar: "تحويل بنكي" },
};

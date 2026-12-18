/* ============================================================
 * Notification templates + send helpers (Phase 7).
 * Fire-and-forget safe: every helper swallows its own errors so a
 * mail failure can never break checkout, webhooks or admin actions.
 * ============================================================ */
import { sendEmail } from "./email";
import { STATUS_LABEL } from "./orderStatus";
import { site } from "./site";

/** Admin notification recipient (env; brand inbox as fallback). */
function notifyAddress(): string {
  return process.env.NOTIFY_EMAIL?.trim() || "care@ashrafbaghouse.com";
}

function money(minor: number, currency = "SAR"): string {
  const symbol = currency === "SAR" ? "SAR " : `${currency} `;
  return `${symbol}${(minor / 100).toFixed(2)}`;
}

function shell(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f7f4ee;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px">
    <p style="font-size:18px;font-weight:bold;letter-spacing:2px;color:#a67c2e;margin:0 0 4px">ASHRAF BAG HOUSE</p>
    <div style="background:#fff;border:1px solid #e7e0d3;border-radius:16px;padding:24px">
      <h1 style="font-size:20px;margin:0 0 12px;color:#1c1a17">${title}</h1>
      ${bodyHtml}
      <p style="font-size:13px;color:#6b675f;margin-top:24px">— ${site.name} · ${site.url.replace("https://", "")}</p>
    </div>
  </div></body></html>`;
}

function line(label: string, value: string): string {
  return `<p style="margin:6px 0;font-size:14px;color:#3a3733"><strong>${label}:</strong> ${value}</p>`;
}

interface OrderNotice {
  orderNumber: string;
  total: number;
  currency: string;
  customerName: string;
  email: string;
}

/** New order → admin inbox always; customer confirmation when already paid/confirmed. */
export async function notifyNewOrder(
  order: OrderNotice & { confirmed: boolean; itemCount: number },
): Promise<void> {
  try {
    const adminSubject = `New order ${order.orderNumber} — ${money(order.total, order.currency)}${order.confirmed ? "" : " (awaiting payment)"}`;
    await sendEmail({
      to: notifyAddress(),
      subject: adminSubject,
      text: [
        `New order received.`,
        ``,
        `Order: ${order.orderNumber}`,
        `Customer: ${order.customerName} <${order.email}>`,
        `Items: ${order.itemCount}`,
        `Total: ${money(order.total, order.currency)}`,
        `Status: ${order.confirmed ? "CONFIRMED" : "PENDING (awaiting payment)"}`,
        ``,
        `Manage: ${site.url}/admin/orders/${order.orderNumber}`,
      ].join("\n"),
      html: shell(
        adminSubject,
        line("Order", order.orderNumber) +
          line("Customer", `${order.customerName} &lt;${order.email}&gt;`) +
          line("Items", String(order.itemCount)) +
          line("Total", money(order.total, order.currency)) +
          line("Status", order.confirmed ? "Confirmed" : "Awaiting payment"),
      ),
    });

    if (order.confirmed) {
      await sendEmail({
        to: order.email,
        subject: `Your order ${order.orderNumber} is confirmed`,
        text: [
          `Hi ${order.customerName},`,
          ``,
          `Thanks for your order — it's confirmed and we're on it.`,
          `Order ${order.orderNumber} · ${money(order.total, order.currency)} (${order.itemCount} item${order.itemCount === 1 ? "" : "s"})`,
          ``,
          `Track it anytime: ${site.url}/account/orders/${order.orderNumber}`,
        ].join("\n"),
        html: shell(
          `Order confirmed`,
          `<p style="font-size:14px;color:#3a3733">Hi ${order.customerName}, thanks for your order — it's confirmed and we're on it.</p>` +
            line("Order", order.orderNumber) +
            line("Total", money(order.total, order.currency)) +
            `<p style="font-size:14px"><a href="${site.url}/account/orders/${order.orderNumber}" style="color:#a67c2e;font-weight:bold">Track your order →</a></p>`,
        ),
      });
    }
  } catch (err) {
    console.error("[notifications] notifyNewOrder failed:", err);
  }
}

/** Payment captured (card orders) → customer confirmation + admin PAID note. */
export async function notifyOrderPaid(
  order: OrderNotice & { itemCount: number },
): Promise<void> {
  try {
    await notifyNewOrder({ ...order, confirmed: true, itemCount: order.itemCount });
  } catch (err) {
    console.error("[notifications] notifyOrderPaid failed:", err);
  }
}

/** Admin status transition → customer email with the new status. */
export async function notifyStatusChange(
  order: OrderNotice & { status: string },
): Promise<void> {
  try {
    const label = STATUS_LABEL[order.status]?.en ?? order.status;
    const subject = `Order ${order.orderNumber} — ${label}`;
    await sendEmail({
      to: order.email,
      subject,
      text: [
        `Hi ${order.customerName},`,
        ``,
        `Your order ${order.orderNumber} is now: ${label}.`,
        ``,
        `Track it: ${site.url}/account/orders/${order.orderNumber}`,
      ].join("\n"),
      html: shell(
        subject,
        line("Order", order.orderNumber) +
          line("Status", label) +
          `<p style="font-size:14px"><a href="${site.url}/account/orders/${order.orderNumber}" style="color:#a67c2e;font-weight:bold">Track your order →</a></p>`,
      ),
    });
  } catch (err) {
    console.error("[notifications] notifyStatusChange failed:", err);
  }
}

/** Password reset link (console delivery until EMAIL_* keys exist). */
export async function notifyPasswordReset(
  email: string,
  url: string,
): Promise<void> {
  try {
    await sendEmail({
      to: email,
      subject: "Reset your Ashraf Bag House password",
      text: [
        `Someone requested a password reset for this account.`,
        ``,
        `Open this link to choose a new password (valid for1 hour):`,
        url,
        ``,
        `If this wasn't you, ignore this email — the password stays unchanged.`,
      ].join("\n"),
      html: shell(
        "Reset your password",
        `<p style="font-size:14px;color:#3a3733">Someone requested a password reset for this account. The link is valid for1 hour.</p>` +
          `<p style="font-size:14px"><a href="${url}" style="color:#a67c2e;font-weight:bold">Choose a new password →</a></p>` +
          `<p style="font-size:13px;color:#6b675f">If this wasn't you, ignore this email.</p>`,
      ),
    });
  } catch (err) {
    console.error("[notifications] notifyPasswordReset failed:", err);
  }
}

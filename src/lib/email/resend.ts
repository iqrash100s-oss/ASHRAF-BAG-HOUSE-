/* Resend-compatible HTTP transport (works with Resend and any
 * API-speaking provider: Bearer key + JSON payload). */

import type { EmailMessage } from "./index";

export async function sendViaProvider(message: EmailMessage): Promise<boolean> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.EMAIL_API_KEY!.trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: Array.isArray(message.to) ? message.to : [message.to],
      subject: message.subject,
      text: message.text,
      ...(message.html ? { html: message.html } : {}),
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error(`[email] provider HTTP ${res.status}: ${body.slice(0, 300)}`);
    return false;
  }
  return true;
}

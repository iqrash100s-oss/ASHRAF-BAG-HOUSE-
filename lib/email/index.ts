/* ============================================================
 * Email delivery (Phase 7) — server-only.
 *
 * Contract: sendEmail() NEVER throws and NEVER silently drops a
 * message. With EMAIL_API_KEY + EMAIL_FROM it delivers via the
 * Resend-compatible HTTP API; otherwise (or on provider failure)
 * the full message is printed to the server console — the same
 * honest dev-delivery behaviour Phase 4 used for reset links.
 * ============================================================ */
import { sendViaProvider } from "./resend";

export interface EmailMessage {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
}

export function emailConfigured(): boolean {
  return Boolean(
    process.env.EMAIL_API_KEY?.trim() && process.env.EMAIL_FROM?.trim(),
  );
}

/** Deliver an email. Returns which channel actually carried it. */
export async function sendEmail(
  message: EmailMessage,
): Promise<"provider" | "console"> {
  if (emailConfigured()) {
    try {
      const ok = await sendViaProvider(message);
      if (ok) return "provider";
      console.error("[email] provider rejected the message — console fallback");
    } catch (err) {
      console.error("[email] provider error — console fallback:", err);
    }
  }

  const to = Array.isArray(message.to) ? message.to.join(", ") : message.to;
  const lines = message.text
    .split("\n")
    .map((line) => `[email] ${line}`)
    .join("\n");
  console.log(`[email] To: ${to}\n[email] Subject: ${message.subject}\n${lines}`);
  return "console";
}

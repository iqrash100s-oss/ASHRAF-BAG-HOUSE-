"use client";

/* Newsletter subscription with real client-side validation. */
import { useState, type FormEvent } from "react";
import { Check, Mail } from "lucide-react";
import { useSettings } from "@/context/SettingsProvider";
import { Reveal } from "@/components/ui/Reveal";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Newsletter() {
  const { t } = useSettings();
  const n = t.sections.newsletter;
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "success">("idle");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setState("error");
      return;
    }
    setState("idle");
    setSubmitting(true);
    // Simulated network round-trip; Phase 7 persists to DB via POST /api/newsletter.
    await new Promise((r) => setTimeout(r, 700));
    setSubmitting(false);
    setState("success");
    setEmail("");
  };

  return (
    <section id="newsletter" className="scroll-mt-28 py-16 lg:py-24">
      <div className="container-site">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-surface px-7 py-14 text-center lg:px-16">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold to-transparent"
            />
            <p className="eyebrow">{n.eyebrow}</p>
            <h2 className="mx-auto mt-3 max-w-xl font-display text-3xl leading-tight font-medium sm:text-4xl">
              {n.title}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted">{n.subtitle}</p>

            {state === "success" ? (
              <div className="mx-auto mt-8 flex max-w-md items-center justify-center gap-3 rounded-full border border-gold/40 bg-gold/10 px-6 py-4 text-sm font-semibold text-gold animate-fade-in">
                <Check className="h-4.5 w-4.5" />
                {n.success}
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="mx-auto mt-8 max-w-md">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <Mail className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" />
                    <input
                      type="email"
                      inputMode="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (state === "error") setState("idle");
                      }}
                      placeholder={n.placeholder}
                      aria-label={n.placeholder}
                      aria-invalid={state === "error"}
                      className={`h-12 w-full rounded-full border bg-background ps-11 pe-4 text-sm text-foreground placeholder:text-muted-2 focus:outline-none ${
                        state === "error" ? "border-red-500" : "border-line focus:border-gold"
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-12 shrink-0 rounded-full bg-gold px-7 text-sm font-semibold text-gold-ink transition hover:bg-gold-hover disabled:opacity-60 active:scale-[0.98]"
                  >
                    {submitting ? "…" : n.cta}
                  </button>
                </div>
                {state === "error" && (
                  <p role="alert" className="mt-3 text-start text-xs font-medium text-red-500">
                    {n.errorInvalid}
                  </p>
                )}
                <p className="mt-3 text-xs text-muted-2">{n.disclaimer}</p>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

"use client";

/* Root-layout error boundary (Phase 9). Runs when the ROOT layout
 * itself fails — providers, dictionaries and styles may all be gone,
 * so everything here is self-contained (no imports beyond React and
 * lucide) and hardcoded to English. */
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#faf8f4",
          color: "#1c1a17",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div style={{ maxWidth: 480, padding: 32, textAlign: "center" }}>
          <AlertTriangle
            size={56}
            color="#dc2626"
            style={{ margin: "0 auto 16px" }}
          />
          <h1 style={{ fontSize: 28, margin: "0 0 12px" }}>
            Something went wrong
          </h1>
          <p style={{ fontSize: 15, color: "#6b675f", margin: "0 0 8px" }}>
            The store hit an unexpected error. Your bag and session are safe —
            try again in a moment.
          </p>
          {error?.digest ? (
            <p style={{ fontSize: 12, color: "#9c968c" }}>
              Ref: {error.digest}
            </p>
          ) : null}
          <button
            onClick={() => reset()}
            style={{
              marginTop: 20,
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "#1c1a17",
              color: "#fff",
              border: 0,
              borderRadius: 12,
              padding: "12px 24px",
              fontSize: 15,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <RotateCcw size={16} /> Try again
          </button>
        </div>
      </body>
    </html>
  );
}

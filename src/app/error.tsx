"use client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap" style={{ paddingTop: 100, textAlign: "center" }}>
      <h1 style={{ fontSize: "1.6rem", marginBottom: 12 }}>Something went wrong.</h1>
      <p style={{ color: "var(--ink-soft)", marginBottom: 24 }}>
        {process.env.NODE_ENV === "development" ? error.message : "An unexpected error occurred."}
      </p>
      <button className="btn primary" onClick={reset}>
        Try again
      </button>
    </div>
  );
}

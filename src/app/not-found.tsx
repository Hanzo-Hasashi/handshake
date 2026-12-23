import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="container" style={{ padding: "88px 28px 112px" }}>
      <div
        style={{
          maxWidth: "500px",
          margin: "0 auto",
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--rule-medium)",
          borderTop: "3px solid var(--ink-primary)",
          borderRadius: "4px",
          padding: "32px 28px",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
        }}
      >
        <span className="meta-label">Error 404 · Page Not Found</span>
        <h1
          style={{
            fontSize: "1.6rem",
            fontWeight: 500,
            letterSpacing: "-0.025em",
            lineHeight: 1.2,
          }}
        >
          This page does not exist.
        </h1>
        <p style={{ fontSize: "0.9rem", color: "var(--ink-secondary)", lineHeight: 1.6 }}>
          If someone shared a Handshake agreement link with you, double-check
          the Deal Code (for example, <code className="font-mono">HSK-8F4A-29C1</code>)
          or look it up directly in the verifier.
        </p>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", paddingTop: "8px" }}>
          <Link href="/" className="btn btn-ink btn-sm">
            <ArrowLeft size={14} />
            Back to overview
          </Link>
          <Link href="/verify" className="btn btn-secondary btn-sm">
            Verify a Deal Code
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect } from "react";

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const t = window.setTimeout(onDismiss, 2600);
    return () => window.clearTimeout(t);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print"
      style={{
        position: "fixed",
        bottom: "22px",
        right: "22px",
        zIndex: 100,
        maxWidth: "360px",
        padding: "11px 16px",
        borderRadius: "4px",
        backgroundColor: "var(--ink-primary)",
        color: "var(--ink-inverse)",
        fontSize: "0.825rem",
        fontWeight: 500,
        boxShadow: "0 8px 24px -8px rgba(23, 22, 20, 0.28)",
        border: "1px solid rgba(255,253,249,0.12)",
      }}
    >
      {message}
    </div>
  );
}

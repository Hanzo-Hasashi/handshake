"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Plus, RotateCcw, Search } from "lucide-react";
import type { DealStatus, HandshakeDeal } from "@/types/handshake";
import { getStorageMode, listDeals, resetDemoDeals } from "@/lib/store";
import {
  CATEGORY_LABELS,
  formatDisplayDate,
  formatMoney,
} from "@/lib/templates";
import { Toast } from "@/components/Toast";
import styles from "./page.module.css";

type FilterOption = "all" | DealStatus;

const FILTERS: Array<{ id: FilterOption; label: string }> = [
  { id: "all", label: "All" },
  { id: "awaiting_counterparty", label: "Waiting" },
  { id: "sealed", label: "Sealed" },
  { id: "fulfilled", label: "Settled" },
  { id: "declined", label: "Revisions" },
];

export default function DealsVaultPage() {
  const [deals, setDeals] = useState<HandshakeDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterOption>("all");
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const storageMode = getStorageMode();

  useEffect(() => {
    let active = true;
    (async () => {
      const items = await listDeals();
      if (!active) return;
      setDeals(items);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Press "/" anywhere outside an input to focus search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleReset = async () => {
    const fresh = await resetDemoDeals();
    setDeals(fresh);
    setToast("Sample agreements restored.");
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deals.filter((deal) => {
      if (filter !== "all" && deal.status !== filter) return false;
      if (!q) return true;
      return (
        deal.title.toLowerCase().includes(q) ||
        deal.code.toLowerCase().includes(q) ||
        deal.creatorName.toLowerCase().includes(q) ||
        deal.counterpartyName.toLowerCase().includes(q)
      );
    });
  }, [deals, filter, query]);

  const counts = useMemo(
    () => ({
      all: deals.length,
      awaiting_counterparty: deals.filter((d) => d.status === "awaiting_counterparty").length,
      sealed: deals.filter((d) => d.status === "sealed").length,
      fulfilled: deals.filter((d) => d.status === "fulfilled").length,
      declined: deals.filter((d) => d.status === "declined").length,
    }),
    [deals]
  );

  return (
    <div className={`container ${styles.page}`}>
      <Toast message={toast} onDismiss={() => setToast(null)} />

      <div className={styles.headerRow}>
        <div className={styles.titleGroup}>
          <h1 className={styles.title}>My deals</h1>
          <span className={styles.storageTag}>
            {storageMode === "supabase" ? "Cloud synced" : "Saved on this device"}
          </span>
        </div>

        <div className={styles.headerActions}>
          {storageMode === "local" && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleReset}
            >
              <RotateCcw size={13} />
              Restore samples
            </button>
          )}
          <Link href="/create" className="btn btn-ink btn-sm">
            <Plus size={14} />
            Write an agreement
          </Link>
        </div>
      </div>

      {/* Inline Metric Strip */}
      <div className={styles.metricsStrip}>
        <div className={styles.metricItem}>
          <span className={`${styles.metricNum} tabular`}>{counts.all}</span>
          <span className={styles.metricLabel}>Deals</span>
        </div>
        <div className={styles.metricItem}>
          <span className={`${styles.metricNum} tabular`}>
            {counts.awaiting_counterparty}
          </span>
          <span className={styles.metricLabel}>Waiting on signature</span>
        </div>
        <div className={styles.metricItem}>
          <span className={`${styles.metricNum} tabular`}>{counts.sealed}</span>
          <span className={styles.metricLabel}>Sealed</span>
        </div>
        <div className={styles.metricItem}>
          <span className={`${styles.metricNum} tabular`}>{counts.fulfilled}</span>
          <span className={styles.metricLabel}>Settled</span>
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controlsRow}>
        <div className={styles.filterBar} role="tablist" aria-label="Filter deals">
          {FILTERS.map((f) => {
            const count = counts[f.id];
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                className={`${styles.filterTab} ${
                  filter === f.id ? styles.filterTabActive : ""
                }`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
                <span
                  className="font-mono"
                  style={{
                    marginLeft: "6px",
                    fontSize: "0.72rem",
                    opacity: filter === f.id ? 0.78 : 0.6,
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className={styles.searchWrap}>
          <Search size={14} className={styles.searchIcon} />
          <input
            ref={searchInputRef}
            type="search"
            className={`field-input ${styles.searchInput}`}
            placeholder="Filter by code, title, or name (press /)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search agreements"
          />
        </div>
      </div>

      {/* Ruled Ledger Table */}
      {loading ? (
        <div className={styles.ledgerTable} aria-busy="true">
          {[0, 1, 2].map((n) => (
            <div key={n} className={styles.ledgerRow}>
              <div className="skeleton-bar" style={{ width: "110px" }} />
              <div className="skeleton-bar" style={{ width: "78%" }} />
              <div className="skeleton-bar" style={{ width: "86px" }} />
              <div className="skeleton-bar" style={{ width: "92px" }} />
              <div className="skeleton-bar" style={{ width: "74px", marginLeft: "auto" }} />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <p style={{ fontWeight: 500 }}>No matching agreements</p>
          <p style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>
            Clear your filter or write a new agreement.
          </p>
          <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
            {(filter !== "all" || query) && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                }}
              >
                Clear filters
              </button>
            )}
            <Link href="/create" className="btn btn-ink btn-sm">
              Write an agreement
            </Link>
          </div>
        </div>
      ) : (
        <div className={styles.ledgerTable}>
          <div className={styles.ledgerHead} aria-hidden="true">
            <span>Code</span>
            <span>Agreement &amp; people</span>
            <span>Amount</span>
            <span>Progress</span>
            <span style={{ textAlign: "right" }}>Status</span>
          </div>

          {filtered.map((deal) => {
            const confirmed = deal.milestones.filter(
              (m) => m.status === "confirmed"
            ).length;
            const total = deal.milestones.length;
            const pct = total > 0 ? Math.round((confirmed / total) * 100) : 0;

            const badge =
              deal.status === "fulfilled"
                ? { label: "Settled", cls: "status-fulfilled" }
                : deal.status === "sealed"
                  ? { label: "Sealed", cls: "status-sealed" }
                  : deal.status === "declined"
                    ? { label: "Revisions", cls: "status-declined" }
                    : { label: "Waiting", cls: "status-awaiting" };

            return (
              <Link
                key={deal.id}
                href={`/deal/${deal.code}`}
                className={styles.ledgerRow}
              >
                <div className={styles.codeCell}>
                  <span className={styles.codeText}>{deal.code}</span>
                  <span className={styles.catText}>
                    {CATEGORY_LABELS[deal.category]}
                  </span>
                </div>

                <div className={styles.titleCell}>
                  <span className={styles.dealTitle}>{deal.title}</span>
                  <span className={styles.dealParties}>
                    {deal.creatorName} &amp; {deal.counterpartyName}
                  </span>
                </div>

                <div className={styles.valueCell}>
                  <span className={`${styles.amountText} tabular`}>
                    {deal.amount > 0
                      ? formatMoney(deal.amount, deal.currency)
                      : "Non-monetary"}
                  </span>
                  <span className={styles.dueText}>
                    {formatDisplayDate(deal.dueDate)}
                  </span>
                </div>

                <div className={styles.settlementCell}>
                  {total > 0 ? (
                    <>
                      <div className={styles.track}>
                        <div
                          className={styles.fill}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className={styles.settlementText}>
                        {confirmed}/{total} confirmed
                      </span>
                    </>
                  ) : (
                    <span className={styles.settlementText}>No milestones</span>
                  )}
                </div>

                <div className={styles.statusCell}>
                  <span className={`status-tag ${badge.cls}`}>
                    <span className="status-dot" aria-hidden="true" />
                    {badge.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

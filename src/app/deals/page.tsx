"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, RotateCcw, Search } from "lucide-react";
import type { DealStatus, HandshakeDeal } from "@/types/handshake";
import { getStorageMode, listDeals, resetDemoDeals } from "@/lib/store";
import {
  CATEGORY_LABELS,
  formatDisplayDate,
  formatMoney,
} from "@/lib/templates";
import styles from "./page.module.css";

type FilterOption = "all" | DealStatus;

const FILTERS: Array<{ id: FilterOption; label: string }> = [
  { id: "all", label: "All" },
  { id: "awaiting_counterparty", label: "Awaiting signature" },
  { id: "sealed", label: "Sealed" },
  { id: "fulfilled", label: "Fulfilled" },
  { id: "declined", label: "Changes requested" },
];

export default function DealsVaultPage() {
  const [deals, setDeals] = useState<HandshakeDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterOption>("all");
  const [query, setQuery] = useState("");
  const storageMode = getStorageMode();

  const load = useCallback(async () => {
    setLoading(true);
    const items = await listDeals();
    setDeals(items);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleReset = async () => {
    const fresh = await resetDemoDeals();
    setDeals(fresh);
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
      total: deals.length,
      awaiting: deals.filter((d) => d.status === "awaiting_counterparty").length,
      sealed: deals.filter((d) => d.status === "sealed").length,
      fulfilled: deals.filter((d) => d.status === "fulfilled").length,
    }),
    [deals]
  );

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.headerRow}>
        <div className={styles.titleGroup}>
          <h1 className={styles.title}>Agreement ledger</h1>
          <span className={styles.storageTag}>
            {storageMode === "supabase"
              ? "SUPABASE POSTGRES"
              : "LOCAL VAULT · SUPABASE READY"}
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
              Reset samples
            </button>
          )}
          <Link href="/create" className="btn btn-ink btn-sm">
            <Plus size={14} />
            New agreement
          </Link>
        </div>
      </div>

      {/* Inline Metric Strip */}
      <div className={styles.metricsStrip}>
        <div className={styles.metricItem}>
          <span className={`${styles.metricNum} tabular`}>{counts.total}</span>
          <span className={styles.metricLabel}>Total</span>
        </div>
        <div className={styles.metricItem}>
          <span className={`${styles.metricNum} tabular`}>{counts.awaiting}</span>
          <span className={styles.metricLabel}>Awaiting signature</span>
        </div>
        <div className={styles.metricItem}>
          <span className={`${styles.metricNum} tabular`}>{counts.sealed}</span>
          <span className={styles.metricLabel}>Sealed</span>
        </div>
        <div className={styles.metricItem}>
          <span className={`${styles.metricNum} tabular`}>{counts.fulfilled}</span>
          <span className={styles.metricLabel}>Fulfilled</span>
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controlsRow}>
        <div className={styles.filterBar} role="tablist" aria-label="Filter deals">
          {FILTERS.map((f) => (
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
            </button>
          ))}
        </div>

        <div className={styles.searchWrap}>
          <Search size={14} className={styles.searchIcon} />
          <input
            type="search"
            className={`field-input ${styles.searchInput}`}
            placeholder="Filter by code, title, or name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search agreements"
          />
        </div>
      </div>

      {/* Ruled Ledger Table */}
      {loading ? (
        <div style={{ padding: "40px 0", color: "var(--ink-muted)" }}>
          Loading ledger...
        </div>
      ) : filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <p style={{ fontWeight: 500 }}>No matching agreements</p>
          <p style={{ fontSize: "0.84rem", color: "var(--ink-muted)" }}>
            Clear your filter or draft a new agreement.
          </p>
          <Link href="/create" className="btn btn-ink btn-sm">
            New agreement
          </Link>
        </div>
      ) : (
        <div className={styles.ledgerTable}>
          <div className={styles.ledgerHead} aria-hidden="true">
            <span>Deed no.</span>
            <span>Agreement &amp; parties</span>
            <span>Value</span>
            <span>Settlement</span>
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
                ? { label: "Fulfilled", cls: "status-fulfilled" }
                : deal.status === "sealed"
                  ? { label: "Sealed", cls: "status-sealed" }
                  : deal.status === "declined"
                    ? { label: "Revisions", cls: "status-declined" }
                    : { label: "Awaiting", cls: "status-awaiting" };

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
                    {deal.creatorName} / {deal.counterpartyName}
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

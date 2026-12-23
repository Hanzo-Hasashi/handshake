"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Clock,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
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
  { id: "all", label: "All Deeds" },
  { id: "awaiting_counterparty", label: "Awaiting Signature" },
  { id: "sealed", label: "Sealed & Active" },
  { id: "fulfilled", label: "Fulfilled" },
  { id: "declined", label: "Changes Requested" },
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
        <div>
          <span className="eyebrow">Personal Ledger</span>
          <h1 className={styles.title}>My Handshakes</h1>
        </div>

        <div className={styles.headerRight}>
          <span className={styles.modeTag}>
            <span className={styles.modeDot} />
            {storageMode === "supabase"
              ? "Supabase Postgres Connected"
              : "Interactive Vault · Supabase Ready"}
          </span>

          {storageMode === "local" && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleReset}
            >
              <RotateCcw size={14} />
              Reset Samples
            </button>
          )}

          <Link href="/create" className="btn btn-primary btn-sm">
            <Plus size={15} />
            New Handshake
          </Link>
        </div>
      </div>

      {/* Summary Strip */}
      <div className={styles.summaryStrip}>
        <div className={styles.summaryCell}>
          <span className={styles.summaryLabel}>Total Deeds</span>
          <span className={`${styles.summaryValue} tabular`}>{counts.total}</span>
        </div>
        <div className={styles.summaryCell}>
          <span className={styles.summaryLabel}>Awaiting Signature</span>
          <span className={`${styles.summaryValue} tabular`}>{counts.awaiting}</span>
        </div>
        <div className={styles.summaryCell}>
          <span className={styles.summaryLabel}>Sealed &amp; In Progress</span>
          <span className={`${styles.summaryValue} tabular`}>{counts.sealed}</span>
        </div>
        <div className={styles.summaryCell}>
          <span className={styles.summaryLabel}>Fulfilled</span>
          <span className={`${styles.summaryValue} tabular`}>{counts.fulfilled}</span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className={styles.controlsRow}>
        <div className={styles.filterTabs} role="tablist" aria-label="Filter deals by status">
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
          <Search size={15} className={styles.searchIcon} />
          <input
            type="search"
            className={`field-input ${styles.searchInput}`}
            placeholder="Search by code, title, or person..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search Handshakes"
          />
        </div>
      </div>

      {/* Deal List */}
      {loading ? (
        <div style={{ padding: "48px 0", color: "var(--ink-muted)" }}>
          Loading Handshakes...
        </div>
      ) : filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <p style={{ fontSize: "1rem", fontWeight: 600 }}>No matching Handshakes</p>
          <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
            Try another filter or draft a new agreement in thirty seconds.
          </p>
          <Link href="/create" className="btn btn-primary btn-sm">
            <Plus size={14} />
            Create a Handshake
          </Link>
        </div>
      ) : (
        <div className={styles.dealsList}>
          {filtered.map((deal) => {
            const confirmed = deal.milestones.filter(
              (m) => m.status === "confirmed"
            ).length;
            const total = deal.milestones.length;
            const pct = total > 0 ? Math.round((confirmed / total) * 100) : 0;

            const badge =
              deal.status === "fulfilled"
                ? { label: "Fulfilled", cls: "status-fulfilled", Icon: Award }
                : deal.status === "sealed"
                  ? { label: "Sealed", cls: "status-sealed", Icon: ShieldCheck }
                  : deal.status === "declined"
                    ? { label: "Changes Requested", cls: "status-declined", Icon: XCircle }
                    : { label: "Awaiting Signature", cls: "status-awaiting", Icon: Clock };

            const BadgeIcon = badge.Icon;

            return (
              <Link
                key={deal.id}
                href={`/deal/${deal.code}`}
                className={styles.dealRow}
              >
                <div className={styles.dealMain}>
                  <div className={styles.dealCodeLine}>
                    <span className={styles.dealCode}>{deal.code}</span>
                    <span className={styles.dealCategory}>
                      · {CATEGORY_LABELS[deal.category]}
                    </span>
                  </div>
                  <h2 className={styles.dealTitle}>{deal.title}</h2>
                  <p className={styles.dealParties}>
                    {deal.creatorName} ({deal.creatorRole}) ↔{" "}
                    {deal.counterpartyName} ({deal.counterpartyRole})
                  </p>
                </div>

                <div className={styles.dealFigures}>
                  <span className={`${styles.dealAmount} tabular`}>
                    {deal.amount > 0
                      ? formatMoney(deal.amount, deal.currency)
                      : "Non-monetary"}
                  </span>
                  <span className={styles.dealDue}>
                    Target {formatDisplayDate(deal.dueDate)}
                  </span>
                </div>

                <div className={styles.dealProgressCol}>
                  <span className={`status-stamp ${badge.cls}`} style={{ alignSelf: "flex-start" }}>
                    <BadgeIcon size={12} />
                    {badge.label}
                  </span>
                  {total > 0 && (
                    <>
                      <div className={styles.miniTrack}>
                        <div
                          className={styles.miniFill}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className={styles.miniLabel}>
                        {confirmed}/{total} milestones confirmed
                      </span>
                    </>
                  )}
                </div>

                <span className="btn btn-ghost btn-sm" aria-hidden="true">
                  Open
                  <ArrowUpRight size={14} />
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Fingerprint,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { HandshakeDeal } from "@/types/handshake";
import { findDealByCodeOrHash } from "@/lib/store";
import { verifyDealIntegrity } from "@/lib/crypto";
import { DeedCard } from "@/components/DeedCard";
import styles from "./page.module.css";

interface VerificationResult {
  deal: HandshakeDeal;
  draftValid: boolean;
  sealValid: boolean;
  recomputedDraftHash: string;
  recomputedSealHash?: string;
}

function VerifyInner() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQ);
  const [searching, setSearching] = useState(false);
  const [searchedOnce, setSearchedOnce] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);

  const runVerification = useCallback(async (input: string) => {
    const trimmed = input.trim();
    if (!trimmed) return;

    setSearching(true);
    setSearchedOnce(true);
    const deal = await findDealByCodeOrHash(trimmed);
    if (!deal) {
      setResult(null);
      setSearching(false);
      return;
    }

    const integrity = await verifyDealIntegrity(deal);
    setResult({
      deal,
      ...integrity,
    });
    setSearching(false);
  }, []);

  useEffect(() => {
    if (initialQ) {
      runVerification(initialQ);
    }
  }, [initialQ, runVerification]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerification(query);
  };

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.header}>
        <span className="eyebrow">Public Cryptographic Audit</span>
        <h1 className={styles.title}>Verify a Handshake Deed</h1>
        <p className={styles.lead}>
          Enter any Deal Code or SHA-256 seal fingerprint to independently
          recompute its canonical hash and confirm that the agreed parties,
          amounts, and conditions have never been altered.
        </p>
      </div>

      <div className={styles.searchCard}>
        <form onSubmit={handleSubmit} className={styles.searchForm}>
          <input
            id="verify-query-input"
            type="text"
            className="field-input font-mono"
            placeholder="Enter Deal Code (e.g., HSK-3C9E-71B4) or SHA-256 hash..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            required
          />
          <button
            type="submit"
            id="verify-submit-btn"
            className="btn btn-primary"
            disabled={searching}
          >
            <Search size={16} />
            {searching ? "Verifying..." : "Verify Integrity"}
          </button>
        </form>

        <div className={styles.quickExamples}>
          <span>Try verifying a sample deed:</span>
          {["HSK-3C9E-71B4", "HSK-8F4A-29C1", "HSK-1A6F-88E2"].map((code) => (
            <button
              key={code}
              type="button"
              className={styles.exampleBtn}
              onClick={() => {
                setQuery(code);
                runVerification(code);
              }}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {searchedOnce && !searching && !result && (
        <div className={styles.notFoundBox}>
          <ShieldAlert size={24} color="var(--accent-crimson)" style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700, marginBottom: "4px" }}>
              No matching Handshake record found
            </div>
            <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", lineHeight: 1.55 }}>
              We could not locate a deed matching <code className="font-mono">{query}</code>.
              Double-check the Deal Code (format <code className="font-mono">HSK-XXXX-XXXX</code>)
              or ask the party who shared it to send their direct Handshake link.
            </p>
          </div>
        </div>
      )}

      {result && (
        <div className={`${styles.resultGrid} animate-fade-up`}>
          <section className={styles.verdictCard}>
            <div
              className={`${styles.verdictBanner} ${
                result.sealValid ? styles.verdictValid : styles.verdictPending
              }`}
            >
              {result.sealValid ? (
                <ShieldCheck size={24} style={{ flexShrink: 0, marginTop: "2px" }} />
              ) : (
                <Clock size={24} style={{ flexShrink: 0, marginTop: "2px" }} />
              )}
              <div>
                <div className={styles.verdictTitle}>
                  {result.sealValid
                    ? "Authentic & Cryptographically Sealed"
                    : result.draftValid
                      ? "Authentic Draft — Awaiting Counterparty Seal"
                      : "Integrity Mismatch Detected"}
                </div>
                <p className={styles.verdictDesc}>
                  {result.sealValid
                    ? "Live SHA-256 recomputation matches the stored mutual seal bit-for-bit. No terms have been modified since sealing."
                    : result.draftValid
                      ? "The draft terms are intact, but Party B has not yet completed verification and sealed this Handshake."
                      : "The recomputed digest does not match the original fingerprint."}
                </p>
              </div>
            </div>

            <ul className={styles.checkList}>
              <li className={styles.checkItem}>
                <CheckCircle2
                  size={17}
                  color={result.draftValid ? "var(--accent-seal)" : "var(--accent-crimson)"}
                  style={{ flexShrink: 0, marginTop: "2px" }}
                />
                <span>
                  <strong>Canonical Draft Terms:</strong>{" "}
                  {result.draftValid ? "Matches original SHA-256 digest" : "Mismatch"}
                </span>
              </li>

              <li className={styles.checkItem}>
                <Fingerprint
                  size={17}
                  color={result.sealValid ? "var(--accent-seal)" : "var(--accent-brass)"}
                  style={{ flexShrink: 0, marginTop: "2px" }}
                />
                <span>
                  <strong>Mutual Seal Envelope:</strong>{" "}
                  {result.sealValid
                    ? `Sealed by ${result.deal.counterpartySignatureName || result.deal.counterpartyName}`
                    : "Pending counterparty confirmation"}
                </span>
              </li>
            </ul>

            <div className={styles.hashBox}>
              <span className={styles.hashLabel}>Recomputed Draft SHA-256</span>
              <code className={styles.hashValue}>{result.recomputedDraftHash}</code>
            </div>

            {result.recomputedSealHash && (
              <div className={styles.hashBox}>
                <span className={styles.hashLabel}>Recomputed Sealed SHA-256</span>
                <code className={styles.hashValue}>{result.recomputedSealHash}</code>
              </div>
            )}

            <Link
              href={`/deal/${result.deal.code}`}
              className="btn btn-secondary btn-sm"
              style={{ alignSelf: "flex-start" }}
            >
              Open Full Accountability Room
              <ArrowUpRight size={14} />
            </Link>
          </section>

          <DeedCard
            deal={result.deal}
            integrityVerified={result.sealValid}
            showFullHash
          />
        </div>
      )}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="container" style={{ padding: "72px 24px", color: "var(--ink-muted)" }}>
          Loading Cryptographic Verifier...
        </div>
      }
    >
      <VerifyInner />
    </Suspense>
  );
}

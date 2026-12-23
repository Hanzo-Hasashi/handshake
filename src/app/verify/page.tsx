"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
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
    setResult({ deal, ...integrity });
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
        <h1 className={styles.title}>Verify an agreement</h1>
        <p className={styles.lead}>
          Enter a Deal Code or SHA-256 fingerprint to confirm that an agreement
          is genuine and that not a single Kwacha or word was altered after
          sealing.
        </p>
      </div>

      <div className={styles.lookupBox}>
        <form onSubmit={handleSubmit} className={styles.lookupForm}>
          <input
            id="verify-query-input"
            type="text"
            className="field-input font-mono"
            placeholder="Deal Code (e.g., HSK-3C9E-71B4) or SHA-256 hex digest..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            required
          />
          <button
            type="submit"
            id="verify-submit-btn"
            className="btn btn-ink"
            disabled={searching}
          >
            {searching ? "Verifying..." : "Verify integrity"}
          </button>
        </form>

        <div className={styles.quickRow}>
          <span>Specimens:</span>
          {["HSK-3C9E-71B4", "HSK-8F4A-29C1", "HSK-1A6F-88E2"].map((code) => (
            <button
              key={code}
              type="button"
              className={styles.quickBtn}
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
        <div className={styles.notFound}>
          No Handshake record matched <code className="font-mono">{query}</code>.
          Check the Deal Code format (<code className="font-mono">HSK-XXXX-XXXX</code>) or paste the full SHA-256 digest.
        </div>
      )}

      {result && (
        <div className={styles.resultGrid}>
          <section className={styles.reportPanel}>
            <div
              className={`${styles.verdictBar} ${
                result.sealValid ? styles.verdictOk : styles.verdictPending
              }`}
            >
              <div className={styles.verdictTitle}>
                {result.sealValid
                  ? "Authentic & Cryptographically Sealed"
                  : result.draftValid
                    ? "Authentic Draft — Unsealed"
                    : "Integrity Mismatch"}
              </div>
              <p className={styles.verdictSub}>
                {result.sealValid
                  ? "Recomputed SHA-256 digests match the stored mutual seal bit-for-bit."
                  : result.draftValid
                    ? "Draft terms match their original digest; Party B has not sealed yet."
                    : "Computed digest differs from stored record."}
              </p>
            </div>

            <div className={styles.hashTable}>
              <div className={styles.hashRow}>
                <div className={styles.hashRowTop}>
                  <span className="meta-label">Recomputed Draft SHA-256</span>
                  {result.draftValid && (
                    <span className={styles.matchBadge}>EXACT MATCH</span>
                  )}
                </div>
                <code className={styles.hashVal}>{result.recomputedDraftHash}</code>
              </div>

              {result.recomputedSealHash && (
                <div className={styles.hashRow}>
                  <div className={styles.hashRowTop}>
                    <span className="meta-label">Recomputed Sealed SHA-256</span>
                    {result.sealValid && (
                      <span className={styles.matchBadge}>EXACT MATCH</span>
                    )}
                  </div>
                  <code className={styles.hashVal}>{result.recomputedSealHash}</code>
                </div>
              )}

              <div className={styles.hashRow}>
                <span className="meta-label">Mutual Execution</span>
                <span style={{ fontSize: "0.83rem", color: "var(--ink-secondary)" }}>
                  {result.sealValid
                    ? `${result.deal.creatorName} & ${result.deal.counterpartySignatureName || result.deal.counterpartyName}`
                    : `${result.deal.creatorName} (drafted) — awaiting ${result.deal.counterpartyName}`}
                </span>
              </div>
            </div>

            <div className={styles.reportFoot}>
              <Link
                href={`/deal/${result.deal.code}`}
                className="btn btn-secondary btn-sm"
              >
                Open full deed room
                <ArrowUpRight size={13} />
              </Link>
            </div>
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
        <div className="container" style={{ padding: "56px 28px", color: "var(--ink-muted)" }}>
          Loading verifier...
        </div>
      }
    >
      <VerifyInner />
    </Suspense>
  );
}

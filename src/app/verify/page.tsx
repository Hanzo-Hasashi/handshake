"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, RotateCcw, ShieldAlert } from "lucide-react";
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
  const [tamperActive, setTamperActive] = useState(false);
  const [authenticDeal, setAuthenticDeal] = useState<HandshakeDeal | null>(null);
  const [result, setResult] = useState<VerificationResult | null>(null);

  const evaluateDeal = useCallback(async (deal: HandshakeDeal) => {
    const integrity = await verifyDealIntegrity(deal);
    setResult({ deal, ...integrity });
  }, []);

  const runVerification = useCallback(
    async (input: string) => {
      const trimmed = input.trim();
      if (!trimmed) return;

      setSearching(true);
      setSearchedOnce(true);
      setTamperActive(false);

      const deal = await findDealByCodeOrHash(trimmed);
      if (!deal) {
        setAuthenticDeal(null);
        setResult(null);
        setSearching(false);
        return;
      }

      setAuthenticDeal(deal);
      await evaluateDeal(deal);
      setSearching(false);
    },
    [evaluateDeal]
  );

  useEffect(() => {
    if (!initialQ.trim()) return;
    let active = true;
    (async () => {
      const deal = await findDealByCodeOrHash(initialQ.trim());
      if (!active) return;
      setSearchedOnce(true);
      if (!deal) {
        setAuthenticDeal(null);
        setResult(null);
        return;
      }
      setAuthenticDeal(deal);
      const integrity = await verifyDealIntegrity(deal);
      if (!active) return;
      setResult({ deal, ...integrity });
    })();
    return () => {
      active = false;
    };
  }, [initialQ]);

  const handleToggleTamper = async () => {
    if (!authenticDeal) return;
    if (!tamperActive) {
      const altered: HandshakeDeal = {
        ...authenticDeal,
        amount: authenticDeal.amount + 1,
      };
      setTamperActive(true);
      await evaluateDeal(altered);
    } else {
      setTamperActive(false);
      await evaluateDeal(authenticDeal);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runVerification(query);
  };

  const isMismatch = result && (!result.draftValid || (Boolean(result.deal.sealHash) && !result.sealValid));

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
            placeholder="Deal Code (e.g., HSK-3C9E-71B4) or SHA-256 fingerprint..."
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
          <span>Try an example:</span>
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
          No agreement matched <code className="font-mono">{query}</code>. Check
          the Deal Code format (<code className="font-mono">HSK-XXXX-XXXX</code>)
          or paste the full SHA-256 fingerprint.
        </div>
      )}

      {result && (
        <div className={styles.resultGrid}>
          <section className={styles.reportPanel}>
            <div
              className={`${styles.verdictBar} ${
                isMismatch
                  ? ""
                  : result.sealValid
                    ? styles.verdictOk
                    : styles.verdictPending
              }`}
              style={
                isMismatch
                  ? {
                      backgroundColor: "var(--alert-bg)",
                      color: "var(--alert)",
                      borderBottomColor: "var(--alert-rule)",
                    }
                  : undefined
              }
            >
              <div className={styles.verdictTitle}>
                {isMismatch
                  ? "Tampering detected — fingerprint mismatch"
                  : result.sealValid
                    ? "Genuine & untouched"
                    : "Authentic draft — not yet sealed"}
              </div>
              <p className={styles.verdictSub}>
                {isMismatch
                  ? `Changing the amount by +1 (${result.deal.currency} ${result.deal.amount.toLocaleString()}) broke the SHA-256 seal immediately.`
                  : result.sealValid
                    ? "Recomputed SHA-256 fingerprints match the stored mutual seal bit-for-bit."
                    : "Draft terms match their original fingerprint; waiting on the other person to confirm."}
              </p>
            </div>

            <div className={styles.hashTable}>
              <div className={styles.hashRow}>
                <div className={styles.hashRowTop}>
                  <span className="meta-label">Stored Draft SHA-256</span>
                  <span className="meta-label">Original</span>
                </div>
                <code className={styles.hashVal}>{result.deal.draftHash}</code>
              </div>

              <div className={styles.hashRow}>
                <div className={styles.hashRowTop}>
                  <span className="meta-label">Recomputed Draft SHA-256</span>
                  <span
                    className={styles.matchBadge}
                    style={!result.draftValid ? { color: "var(--alert)" } : undefined}
                  >
                    {result.draftValid ? "EXACT MATCH" : "MISMATCH"}
                  </span>
                </div>
                <code className={styles.hashVal}>{result.recomputedDraftHash}</code>
              </div>

              {result.recomputedSealHash && (
                <div className={styles.hashRow}>
                  <div className={styles.hashRowTop}>
                    <span className="meta-label">Recomputed Sealed SHA-256</span>
                    <span
                      className={styles.matchBadge}
                      style={!result.sealValid ? { color: "var(--alert)" } : undefined}
                    >
                      {result.sealValid ? "EXACT MATCH" : "BROKEN SEAL"}
                    </span>
                  </div>
                  <code className={styles.hashVal}>{result.recomputedSealHash}</code>
                </div>
              )}

              <div className={styles.hashRow}>
                <span className="meta-label">Between</span>
                <span style={{ fontSize: "0.83rem", color: "var(--ink-secondary)" }}>
                  {result.deal.creatorName} &amp;{" "}
                  {result.deal.counterpartySignatureName || result.deal.counterpartyName}
                </span>
              </div>
            </div>

            <div
              className={styles.reportFoot}
              style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between" }}
            >
              <button
                type="button"
                id="toggle-tamper-test"
                className={`btn btn-sm ${tamperActive ? "btn-ink" : "btn-danger-soft"}`}
                onClick={handleToggleTamper}
              >
                {tamperActive ? (
                  <>
                    <RotateCcw size={13} />
                    Restore authentic record
                  </>
                ) : (
                  <>
                    <ShieldAlert size={13} />
                    Test +1 tamper detection
                  </>
                )}
              </button>

              <Link
                href={`/deal/${result.deal.code}`}
                className="btn btn-secondary btn-sm"
              >
                Open full deal
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </section>

          <DeedCard
            deal={result.deal}
            integrityVerified={Boolean(!isMismatch && result.sealValid)}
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
        <div className="container" style={{ padding: "56px 28px" }}>
          <div className="skeleton-bar" style={{ width: "220px", height: "24px", marginBottom: "16px" }} />
          <div className="skeleton-bar" style={{ width: "100%", height: "120px" }} />
        </div>
      }
    >
      <VerifyInner />
    </Suspense>
  );
}

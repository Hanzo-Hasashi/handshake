"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  Printer,
  ShieldCheck,
  Send,
  AlertCircle,
  ExternalLink,
  Clock,
} from "lucide-react";
import type { HandshakeDeal } from "@/types/handshake";
import {
  confirmMilestonePayment,
  declineDeal,
  getDealByCode,
  reportMilestonePayment,
  sealDeal,
} from "@/lib/store";
import { verifyDealIntegrity } from "@/lib/crypto";
import {
  PAYMENT_METHODS,
  buildMilestoneReminderUrl,
  buildWhatsAppShareUrl,
  formatDisplayDate,
  formatMoney,
  formatTimestamp,
} from "@/lib/templates";
import { DeedCard } from "@/components/DeedCard";
import { SignaturePad } from "@/components/SignaturePad";
import { VoiceAffirmationRecorder } from "@/components/VoiceAffirmationRecorder";
import styles from "./page.module.css";

export default function DealRoomPage() {
  const params = useParams<{ code: string }>();
  const searchParams = useSearchParams();
  const code = params.code;
  const justCreated = searchParams.get("created") === "1";

  const [deal, setDeal] = useState<HandshakeDeal | null>(null);
  const [loading, setLoading] = useState(true);
  const [integrityOk, setIntegrityOk] = useState<boolean>(false);
  const [justSealed, setJustSealed] = useState(false);

  // Share UI
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);
  const [dealUrl, setDealUrl] = useState("");

  // Counterparty Signing Form
  const [otpSentCode, setOtpSentCode] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [signName, setSignName] = useState("");
  const [signatureSvg, setSignatureSvg] = useState<string | undefined>(undefined);
  const [voiceUrl, setVoiceUrl] = useState<string | undefined>(undefined);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [signError, setSignError] = useState<string | null>(null);
  const [sealing, setSealing] = useState(false);

  // Decline Form
  const [showDecline, setShowDecline] = useState(false);
  const [declineReason, setDeclineReason] = useState("");

  // Milestone Payment Reporting Form
  const [activePayMilestoneId, setActivePayMilestoneId] = useState<string | null>(null);
  const [payMethod, setPayMethod] = useState(PAYMENT_METHODS[0]);
  const [payRef, setPayRef] = useState("");
  const [payNote, setPayNote] = useState("");

  const loadDeal = useCallback(async () => {
    setLoading(true);
    const loaded = await getDealByCode(code);
    setDeal(loaded);
    if (loaded) {
      setSignName((prev) => prev || loaded.counterpartyName);
      const check = await verifyDealIntegrity(loaded);
      setIntegrityOk(loaded.sealHash ? check.sealValid : check.draftValid);
    }
    setLoading(false);
  }, [code]);

  useEffect(() => {
    loadDeal();
  }, [loadDeal]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setDealUrl(`${window.location.origin}/deal/${code}`);
    }
  }, [code]);

  const copyShareLink = async () => {
    if (!dealUrl) return;
    try {
      await navigator.clipboard.writeText(dealUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const copySealHash = async () => {
    const hash = deal?.sealHash || deal?.draftHash;
    if (!hash) return;
    try {
      await navigator.clipboard.writeText(hash);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleSendOtp = () => {
    const generated = String(Math.floor(100000 + Math.random() * 900000));
    setOtpSentCode(generated);
    setOtpVerified(false);
    setOtpInput("");
    setSignError(null);
  };

  const handleVerifyOtp = () => {
    if (!otpSentCode) return;
    if (otpInput.trim() === otpSentCode) {
      setOtpVerified(true);
      setSignError(null);
    } else {
      setSignError("Confirmation code did not match. Check the 6-digit code and try again.");
    }
  };

  const handleSealSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deal) return;
    setSignError(null);

    if (!otpVerified) {
      setSignError("Please complete the 6-digit confirmation code step first.");
      return;
    }
    if (!signName.trim()) {
      setSignError("Please type your full name to confirm your identity.");
      return;
    }
    if (!acceptedTerms) {
      setSignError("Please tick the box confirming you have read and agreed to all terms.");
      return;
    }

    setSealing(true);
    const updated = await sealDeal(deal.code, {
      signatureName: signName,
      signatureSvg,
      otpVerified: true,
      voiceAffirmationUrl: voiceUrl,
    });

    if (updated) {
      setDeal(updated);
      const check = await verifyDealIntegrity(updated);
      setIntegrityOk(check.sealValid);
      setJustSealed(true);
    }
    setSealing(false);
  };

  const handleDecline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deal) return;
    const updated = await declineDeal(
      deal.code,
      signName || deal.counterpartyName,
      declineReason
    );
    if (updated) {
      setDeal(updated);
      setShowDecline(false);
    }
  };

  const handleReportPayment = async (milestoneId: string) => {
    if (!deal) return;
    const updated = await reportMilestonePayment(deal.code, milestoneId, {
      actorName: deal.counterpartyName,
      paymentMethod: payMethod,
      paymentRef: payRef || `REF-${Date.now().toString().slice(-6)}`,
      paymentNote: payNote,
    });
    if (updated) {
      setDeal(updated);
      setActivePayMilestoneId(null);
      setPayRef("");
      setPayNote("");
    }
  };

  const handleConfirmMilestone = async (milestoneId: string) => {
    if (!deal) return;
    const updated = await confirmMilestonePayment(
      deal.code,
      milestoneId,
      deal.creatorName
    );
    if (updated) {
      setDeal(updated);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: "72px 24px", color: "var(--ink-muted)" }}>
        Loading Handshake deed {code}...
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="container">
        <div className={styles.notFound}>
          <AlertCircle size={32} color="var(--accent-brass)" />
          <h1 className="font-serif" style={{ fontSize: "1.8rem", fontWeight: 500 }}>
            Handshake not found
          </h1>
          <p style={{ color: "var(--ink-secondary)", fontSize: "0.94rem" }}>
            We couldn&apos;t find a deed with code <strong className="font-mono">{code}</strong>{" "}
            in this vault. Check the link or verify a hash directly.
          </p>
          <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
            <Link href="/deals" className="btn btn-primary btn-sm">
              View My Deals
            </Link>
            <Link href="/create" className="btn btn-secondary btn-sm">
              Draft New Handshake
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const confirmedCount = deal.milestones.filter((m) => m.status === "confirmed").length;
  const totalMilestones = deal.milestones.length;
  const confirmedAmount = deal.milestones
    .filter((m) => m.status === "confirmed")
    .reduce((acc, m) => acc + m.amount, 0);
  const progressPercent =
    totalMilestones > 0 ? Math.round((confirmedCount / totalMilestones) * 100) : 0;

  const whatsappUrl = buildWhatsAppShareUrl(deal, dealUrl || `https://handshake.app/deal/${deal.code}`);

  return (
    <div className={`container ${styles.page}`}>
      {/* Top Action Bar */}
      <div className={`${styles.topBar} no-print`}>
        <Link href="/deals" className={styles.backLink}>
          <ArrowLeft size={16} />
          Back to My Deals
        </Link>

        <div className={styles.topActions}>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            id="deal-share-whatsapp"
            className="btn btn-whatsapp btn-sm"
          >
            <MessageCircle size={15} />
            Share on WhatsApp
          </a>
          <button
            type="button"
            id="deal-copy-link"
            className="btn btn-secondary btn-sm"
            onClick={copyShareLink}
          >
            {copiedLink ? <Check size={14} /> : <Copy size={14} />}
            {copiedLink ? "Link Copied" : "Copy Link"}
          </button>
          <button
            type="button"
            id="deal-print-pdf"
            className="btn btn-secondary btn-sm"
            onClick={() => window.print()}
          >
            <Printer size={14} />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Created Banner */}
      {justCreated && deal.status === "awaiting_counterparty" && (
        <div className={`${styles.createdBanner} no-print animate-fade-up`}>
          <div className={styles.createdBannerText}>
            <span className={styles.createdBannerTitle}>
              Handshake draft {deal.code} is ready to share
            </span>
            <span className={styles.createdBannerSub}>
              Send this link to {deal.counterpartyName} on WhatsApp—or test sealing it right below.
            </span>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-sm"
          >
            <Send size={14} />
            Send Invite on WhatsApp
          </a>
        </div>
      )}

      {/* Main Split Room */}
      <div className={styles.roomGrid}>
        {/* Primary Column: Official Deed + Milestones */}
        <div className={styles.primaryCol}>
          <DeedCard
            deal={deal}
            integrityVerified={integrityOk}
            animateSeal={justSealed}
            showFullHash
          />

          {/* Milestones & Repayment Ledger */}
          {deal.milestones.length > 0 && (
            <section className={`${styles.panelCard} no-print`}>
              <div className={styles.panelHeader}>
                <h2 className={styles.panelTitle}>Milestones &amp; Payment Ledger</h2>
                <span className="eyebrow">
                  {confirmedCount} of {totalMilestones} Confirmed
                </span>
              </div>

              <div className={styles.progressWrap}>
                <div className={styles.progressTop}>
                  <span>Confirmed settlement progress</span>
                  <span className="font-mono">
                    {formatMoney(confirmedAmount, deal.currency)} /{" "}
                    {formatMoney(deal.amount, deal.currency)} ({progressPercent}%)
                  </span>
                </div>
                <div className={styles.progressTrack}>
                  <div
                    className={styles.progressFill}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <div className={styles.milestoneList}>
                {deal.milestones.map((ms) => {
                  const isConfirmed = ms.status === "confirmed";
                  const isReported = ms.status === "paid_reported";
                  const isFormOpen = activePayMilestoneId === ms.id;
                  const reminderHref = buildMilestoneReminderUrl(
                    deal,
                    ms,
                    dealUrl || `https://handshake.app/deal/${deal.code}`
                  );

                  return (
                    <div
                      key={ms.id}
                      className={`${styles.milestoneItem} ${
                        isConfirmed ? styles.milestoneConfirmed : ""
                      }`}
                    >
                      <div className={styles.milestoneTop}>
                        <div>
                          <div className={styles.milestoneTitle}>{ms.title}</div>
                          <div className={styles.milestoneMeta}>
                            Due {formatDisplayDate(ms.dueDate)} ·{" "}
                            {isConfirmed
                              ? `Confirmed ${formatTimestamp(ms.confirmedAt)}`
                              : isReported
                                ? "Payment logged — awaiting confirmation"
                                : "Pending"}
                          </div>
                        </div>
                        <span className={styles.milestoneAmount}>
                          {formatMoney(ms.amount, deal.currency)}
                        </span>
                      </div>

                      {(ms.paymentRef || ms.paymentMethod) && (
                        <div className={styles.paymentRefBox}>
                          <div>
                            <strong>{ms.paymentMethod}</strong> · Ref:{" "}
                            <span className="font-mono">{ms.paymentRef}</span>
                          </div>
                          {ms.paymentNote && <div>Note: {ms.paymentNote}</div>}
                        </div>
                      )}

                      {deal.status === "sealed" && !isConfirmed && (
                        <div className={styles.milestoneActions}>
                          {!isReported && !isFormOpen && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setActivePayMilestoneId(ms.id)}
                            >
                              Log Payment / MoMo Ref
                            </button>
                          )}

                          {isReported && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleConfirmMilestone(ms.id)}
                            >
                              <CheckCircle2 size={14} />
                              Confirm Receipt
                            </button>
                          )}

                          {!isReported && (
                            <a
                              href={reminderHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-ghost btn-sm"
                            >
                              <MessageCircle size={14} />
                              Polite WhatsApp Reminder
                            </a>
                          )}
                        </div>
                      )}

                      {deal.status === "awaiting_counterparty" && (
                        <div className="field-hint">
                          Seal this Handshake first to begin logging Mobile Money or bank payments.
                        </div>
                      )}

                      {isFormOpen && (
                        <div className={styles.paymentForm}>
                          <div className={styles.paymentFormRow}>
                            <div className="field-group">
                              <label className="field-label">Payment Method</label>
                              <select
                                className="field-select"
                                value={payMethod}
                                onChange={(e) => setPayMethod(e.target.value)}
                              >
                                {PAYMENT_METHODS.map((m) => (
                                  <option key={m} value={m}>
                                    {m}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="field-group">
                              <label className="field-label">Transaction / SMS Ref</label>
                              <input
                                type="text"
                                className="field-input font-mono"
                                placeholder="e.g., AM261223.1402.C91"
                                value={payRef}
                                onChange={(e) => setPayRef(e.target.value)}
                              />
                            </div>
                          </div>

                          <div className="field-group">
                            <label className="field-label">Short Note (optional)</label>
                            <input
                              type="text"
                              className="field-input"
                              placeholder="e.g., Sent via MTN MoMo"
                              value={payNote}
                              onChange={(e) => setPayNote(e.target.value)}
                            />
                          </div>

                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleReportPayment(ms.id)}
                            >
                              Save Payment Log
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setActivePayMilestoneId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right Side Column: Counterparty Signing / Integrity + Immutable Audit Trail */}
        <aside className={`${styles.sideCol} no-print`}>
          {/* Counterparty Signing Drawer */}
          {deal.status === "awaiting_counterparty" && (
            <section className={styles.signCard} aria-label="Counterparty Confirmation">
              <div className={styles.panelHeader}>
                <h2 className={styles.panelTitle}>Counterparty Confirmation</h2>
                <span className="eyebrow">Party B</span>
              </div>

              <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)", lineHeight: 1.55 }}>
                Review the deed beside you carefully. Confirming locks these exact
                terms with a tamper-evident SHA-256 seal for both{" "}
                <strong>{deal.creatorName}</strong> and{" "}
                <strong>{deal.counterpartyName}</strong>.
              </p>

              <form onSubmit={handleSealSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                {/* Step 1: Phone OTP Verification */}
                <div className="field-group">
                  <label className="field-label">
                    1. Confirm Phone Identity ({deal.counterpartyPhone || "Phone"})
                  </label>
                  {!otpVerified ? (
                    <>
                      {!otpSentCode ? (
                        <button
                          type="button"
                          id="send-otp-btn"
                          className="btn btn-secondary btn-sm"
                          onClick={handleSendOtp}
                          style={{ alignSelf: "flex-start" }}
                        >
                          Send 6-Digit Verification Code
                        </button>
                      ) : (
                        <>
                          <div className={styles.demoOtpToast}>
                            <strong>Verification code issued:</strong>{" "}
                            <span className="font-mono" style={{ fontWeight: 700 }}>
                              {otpSentCode}
                            </span>{" "}
                            (in production, sent via SMS/WhatsApp OTP).
                          </div>
                          <div className={styles.otpRow}>
                            <input
                              id="otp-code-input"
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              className="field-input font-mono"
                              placeholder="Enter 6-digit code"
                              value={otpInput}
                              onChange={(e) => setOtpInput(e.target.value)}
                            />
                            <button
                              type="button"
                              id="verify-otp-btn"
                              className="btn btn-ink btn-sm"
                              onClick={handleVerifyOtp}
                            >
                              Verify
                            </button>
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <span className={styles.otpVerifiedBadge}>
                      <CheckCircle2 size={15} />
                      Phone identity verified
                    </span>
                  )}
                </div>

                {/* Step 2: Typed Full Name */}
                <div className="field-group">
                  <label htmlFor="sign-full-name" className="field-label">
                    2. Type Your Full Name
                  </label>
                  <input
                    id="sign-full-name"
                    type="text"
                    className="field-input"
                    value={signName}
                    onChange={(e) => setSignName(e.target.value)}
                    placeholder={deal.counterpartyName}
                    required
                  />
                </div>

                {/* Step 3: Optional Handwritten Signature */}
                <SignaturePad onChange={setSignatureSvg} />

                {/* Step 4: Optional Spoken Voice Affirmation */}
                <VoiceAffirmationRecorder
                  speakerName={signName || deal.counterpartyName}
                  onChange={setVoiceUrl}
                />

                {/* Affirmation Checkbox */}
                <label className={styles.checkboxRow}>
                  <input
                    id="accept-terms-checkbox"
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                  />
                  <span>
                    I have read the amount, dates, and conditions above and
                    voluntarily seal this Handshake agreement.
                  </span>
                </label>

                {signError && (
                  <div
                    style={{
                      padding: "10px 12px",
                      borderRadius: "8px",
                      backgroundColor: "var(--accent-crimson-soft)",
                      color: "var(--accent-crimson)",
                      fontSize: "0.83rem",
                    }}
                  >
                    {signError}
                  </div>
                )}

                <button
                  type="submit"
                  id="seal-handshake-submit"
                  className="btn btn-primary btn-lg"
                  disabled={sealing}
                  style={{ width: "100%" }}
                >
                  <ShieldCheck size={17} />
                  {sealing ? "Sealing Agreement..." : "Seal This Handshake"}
                </button>
              </form>

              <hr className={styles.dividerRule} />

              {!showDecline ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ alignSelf: "flex-start" }}
                  onClick={() => setShowDecline(true)}
                >
                  Something looks wrong? Request changes
                </button>
              ) : (
                <form onSubmit={handleDecline} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <label htmlFor="decline-reason" className="field-label">
                    What should be changed before sealing?
                  </label>
                  <textarea
                    id="decline-reason"
                    className="field-textarea"
                    style={{ minHeight: "70px" }}
                    placeholder="e.g., Let's move the final delivery date to 25 Jan..."
                    value={declineReason}
                    onChange={(e) => setDeclineReason(e.target.value)}
                    required
                  />
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button type="submit" className="btn btn-danger-soft btn-sm">
                      Submit Change Request
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setShowDecline(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}

          {/* Sealed / Fulfilled Cryptographic Integrity Panel */}
          {(deal.status === "sealed" || deal.status === "fulfilled") && (
            <section className={styles.panelCard}>
              <div className={styles.panelHeader}>
                <h2 className={styles.panelTitle}>Cryptographic Seal</h2>
                <span className="status-stamp status-sealed">
                  <ShieldCheck size={12} />
                  {integrityOk ? "Verified" : "Checking"}
                </span>
              </div>

              <p style={{ fontSize: "0.86rem", color: "var(--ink-secondary)", lineHeight: 1.55 }}>
                Both parties have confirmed this record. Re-hashing the terms
                against the sealed fingerprint confirms zero tampering.
              </p>

              <div className={styles.hashBlock}>
                <span className={styles.hashBlockLabel}>SHA-256 Sealed Fingerprint</span>
                <code className={styles.hashBlockCode}>{deal.sealHash}</code>
              </div>

              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={copySealHash}
                >
                  {copiedHash ? <Check size={14} /> : <Copy size={14} />}
                  {copiedHash ? "Hash Copied" : "Copy Seal Hash"}
                </button>
                <Link
                  href={`/verify?q=${encodeURIComponent(deal.code)}`}
                  className="btn btn-ghost btn-sm"
                >
                  Open Public Verifier
                  <ExternalLink size={13} />
                </Link>
              </div>
            </section>
          )}

          {/* Immutable Audit Trail */}
          <section className={styles.panelCard}>
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Audit Trail</h2>
              <span className="eyebrow">{deal.events.length} Events</span>
            </div>

            <ol className={styles.timeline}>
              {deal.events.map((ev) => (
                <li key={ev.id} className={styles.timelineItem}>
                  <span className={styles.timelineDot} aria-hidden="true" />
                  <div className={styles.timelineActor}>{ev.actorName}</div>
                  <div className={styles.timelineSummary}>{ev.summary}</div>
                  <div className={styles.timelineMeta}>
                    <span>
                      <Clock
                        size={11}
                        style={{ display: "inline", verticalAlign: "-1px", marginRight: "4px" }}
                      />
                      {formatTimestamp(ev.createdAt)}
                    </span>
                    <span>#{ev.eventHash}</span>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}

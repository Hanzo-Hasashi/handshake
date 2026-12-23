"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Printer,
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

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);
  const [dealUrl, setDealUrl] = useState("");

  // Counterparty execution form
  const [otpSentCode, setOtpSentCode] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [signName, setSignName] = useState("");
  const [signatureSvg, setSignatureSvg] = useState<string | undefined>(undefined);
  const [voiceUrl, setVoiceUrl] = useState<string | undefined>(undefined);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [signError, setSignError] = useState<string | null>(null);
  const [sealing, setSealing] = useState(false);

  // Decline form
  const [showDecline, setShowDecline] = useState(false);
  const [declineReason, setDeclineReason] = useState("");

  // Milestone payment logging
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
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  const copySealHash = async () => {
    const hash = deal?.sealHash || deal?.draftHash;
    if (!hash) return;
    try {
      await navigator.clipboard.writeText(hash);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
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
      setSignError("Confirmation code did not match. Re-check the 6 digits.");
    }
  };

  const handleSealSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deal) return;
    setSignError(null);

    if (!otpVerified) {
      setSignError("Complete Step 01 (6-digit phone verification) first.");
      return;
    }
    if (!signName.trim()) {
      setSignError("Type your full name to confirm identity.");
      return;
    }
    if (!acceptedTerms) {
      setSignError("Tick the confirmation box before sealing.");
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
      <div className="container" style={{ padding: "56px 28px", color: "var(--ink-muted)" }}>
        Loading deed {code}...
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="container">
        <div className={styles.notFound}>
          <span className="meta-label">Record not found</span>
          <h1 style={{ fontSize: "1.4rem", fontWeight: 600 }}>
            No deed matched {code}
          </h1>
          <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
            Verify the Deal Code or return to the agreement ledger.
          </p>
          <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
            <Link href="/deals" className="btn btn-ink btn-sm">
              Open ledger
            </Link>
            <Link href="/create" className="btn btn-secondary btn-sm">
              New agreement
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

  const whatsappUrl = buildWhatsAppShareUrl(
    deal,
    dealUrl || `https://handshake.app/deal/${deal.code}`
  );

  return (
    <div className={`container ${styles.page}`}>
      {/* Breadcrumb & Utility Bar */}
      <div className={`${styles.topBar} no-print`}>
        <div className={styles.breadcrumb}>
          <Link href="/deals" className={styles.crumbLink}>
            My Deals
          </Link>
          <span>/</span>
          <span className={styles.crumbCode}>{deal.code}</span>
        </div>

        <div className={styles.topActions}>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            id="deal-share-whatsapp"
            className="btn btn-whatsapp btn-sm"
          >
            <MessageCircle size={14} />
            WhatsApp invite
          </a>
          <button
            type="button"
            id="deal-copy-link"
            className="btn btn-secondary btn-sm"
            onClick={copyShareLink}
          >
            {copiedLink ? <Check size={13} /> : <Copy size={13} />}
            {copiedLink ? "Copied" : "Copy link"}
          </button>
          <button
            type="button"
            id="deal-print-pdf"
            className="btn btn-secondary btn-sm"
            onClick={() => window.print()}
          >
            <Printer size={13} />
            Print / PDF
          </button>
        </div>
      </div>

      {/* Created Notice */}
      {justCreated && deal.status === "awaiting_counterparty" && (
        <div className={`${styles.createdBanner} no-print`}>
          <div>
            <div className={styles.createdTitle}>
              Draft {deal.code} locked and ready to share
            </div>
            <div className={styles.createdSub}>
              Send the link to {deal.counterpartyName} on WhatsApp, or execute
              the counterparty confirmation directly on the right.
            </div>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-sm"
          >
            Send on WhatsApp
          </a>
        </div>
      )}

      <div className={styles.roomGrid}>
        {/* Primary Column: Covenant Sheet + Ruled Settlement Schedule */}
        <div className={styles.primaryCol}>
          <DeedCard
            deal={deal}
            integrityVerified={integrityOk}
            animateSeal={justSealed}
            showFullHash
          />

          {deal.milestones.length > 0 && (
            <section className={`${styles.panel} no-print`}>
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>Settlement schedule</h2>
                <span className="meta-label">
                  {confirmedCount}/{totalMilestones} confirmed
                </span>
              </div>

              <div className={styles.progressBand}>
                <div className={styles.progressMeta}>
                  <span>Confirmed receipts</span>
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
                      className={`${styles.milestoneRow} ${
                        isConfirmed ? styles.milestoneConfirmed : ""
                      }`}
                    >
                      <div className={styles.milestoneTop}>
                        <div>
                          <div className={styles.milestoneTitle}>{ms.title}</div>
                          <div className={styles.milestoneMeta}>
                            DUE {formatDisplayDate(ms.dueDate).toUpperCase()} ·{" "}
                            {isConfirmed
                              ? `CONFIRMED ${formatTimestamp(ms.confirmedAt).toUpperCase()}`
                              : isReported
                                ? "PAYMENT LOGGED — AWAITING CONFIRMATION"
                                : "PENDING"}
                          </div>
                        </div>
                        <span className={`${styles.milestoneAmt} tabular`}>
                          {formatMoney(ms.amount, deal.currency)}
                        </span>
                      </div>

                      {(ms.paymentRef || ms.paymentMethod) && (
                        <div className={styles.refStrip}>
                          <span>
                            <strong>{ms.paymentMethod}</strong> · Ref{" "}
                            <span className="font-mono">{ms.paymentRef}</span>
                          </span>
                          {ms.paymentNote && <span>{ms.paymentNote}</span>}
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
                              Log payment / MoMo ref
                            </button>
                          )}

                          {isReported && (
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleConfirmMilestone(ms.id)}
                            >
                              Confirm receipt
                            </button>
                          )}

                          {!isReported && (
                            <a
                              href={reminderHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-ghost btn-sm"
                            >
                              WhatsApp reminder
                            </a>
                          )}
                        </div>
                      )}

                      {deal.status === "awaiting_counterparty" && (
                        <span className="field-hint">
                          Available once both parties seal the deed.
                        </span>
                      )}

                      {isFormOpen && (
                        <div className={styles.paymentForm}>
                          <div className={styles.paymentGrid}>
                            <div className="field-group">
                              <label className="field-label">Method</label>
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
                              <label className="field-label">SMS / Txn Ref</label>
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
                            <label className="field-label">Note (optional)</label>
                            <input
                              type="text"
                              className="field-input"
                              placeholder="e.g., Sent from MTN MoMo"
                              value={payNote}
                              onChange={(e) => setPayNote(e.target.value)}
                            />
                          </div>

                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              type="button"
                              className="btn btn-ink btn-sm"
                              onClick={() => handleReportPayment(ms.id)}
                            >
                              Save payment log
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

        {/* Right Column: Counterparty Execution / Cryptographic Seal + Audit Log */}
        <aside className={`${styles.sideCol} no-print`}>
          {deal.status === "awaiting_counterparty" && (
            <section
              className={`${styles.panel} ${styles.panelSealTop}`}
              aria-label="Counterparty Confirmation"
            >
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>Counterparty execution</h2>
                <span className="meta-label">Party B</span>
              </div>

              <form onSubmit={handleSealSubmit} className={styles.panelBody}>
                <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)", lineHeight: 1.55 }}>
                  Confirming locks these terms with a SHA-256 fingerprint for{" "}
                  <strong>{deal.creatorName}</strong> and{" "}
                  <strong>{deal.counterpartyName}</strong>.
                </p>

                {/* 01 Phone OTP */}
                <div className="field-group">
                  <label className="field-label">
                    01 · Verify phone ({deal.counterpartyPhone || "Phone"})
                  </label>
                  {!otpVerified ? (
                    !otpSentCode ? (
                      <button
                        type="button"
                        id="send-otp-btn"
                        className="btn btn-secondary btn-sm"
                        onClick={handleSendOtp}
                        style={{ alignSelf: "flex-start" }}
                      >
                        Send 6-digit code
                      </button>
                    ) : (
                      <>
                        <div className={styles.otpNotice}>
                          Issued code:{" "}
                          <strong className="font-mono">{otpSentCode}</strong>{" "}
                          (demo preview; production sends via SMS/WhatsApp OTP).
                        </div>
                        <div className={styles.otpRow}>
                          <input
                            id="otp-code-input"
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            className="field-input font-mono"
                            placeholder="6-digit code"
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
                    )
                  ) : (
                    <span className={styles.otpOk}>PHONE IDENTITY VERIFIED</span>
                  )}
                </div>

                {/* 02 Full Name */}
                <div className="field-group">
                  <label htmlFor="sign-full-name" className="field-label">
                    02 · Full name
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

                {/* 03 Signature */}
                <SignaturePad onChange={setSignatureSvg} />

                {/* 04 Voice */}
                <VoiceAffirmationRecorder
                  speakerName={signName || deal.counterpartyName}
                  onChange={setVoiceUrl}
                />

                <label className={styles.checkLabel}>
                  <input
                    id="accept-terms-checkbox"
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                  />
                  <span>
                    I have reviewed the amount, dates, and conditions and agree
                    to seal this Handshake record.
                  </span>
                </label>

                {signError && <div className={styles.errorBox}>{signError}</div>}

                <button
                  type="submit"
                  id="seal-handshake-submit"
                  className="btn btn-primary btn-lg"
                  disabled={sealing}
                  style={{ width: "100%" }}
                >
                  {sealing ? "Sealing..." : "Seal agreement"}
                </button>
              </form>

              <div className={styles.declineSection}>
                {!showDecline ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setShowDecline(true)}
                  >
                    Request revisions instead
                  </button>
                ) : (
                  <form
                    onSubmit={handleDecline}
                    style={{ display: "flex", flexDirection: "column", gap: "10px" }}
                  >
                    <label htmlFor="decline-reason" className="field-label">
                      What should be revised before sealing?
                    </label>
                    <textarea
                      id="decline-reason"
                      className="field-textarea"
                      style={{ minHeight: "64px" }}
                      placeholder="e.g., Move delivery date to 25 Jan..."
                      value={declineReason}
                      onChange={(e) => setDeclineReason(e.target.value)}
                      required
                    />
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button type="submit" className="btn btn-danger-soft btn-sm">
                        Submit revision note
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
              </div>
            </section>
          )}

          {(deal.status === "sealed" || deal.status === "fulfilled") && (
            <section className={`${styles.panel} ${styles.panelSealTop}`}>
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>Cryptographic seal</h2>
                <span className="status-tag status-sealed">
                  <span className="status-dot" aria-hidden="true" />
                  {integrityOk ? "Verified" : "Checking"}
                </span>
              </div>
              <div className={styles.panelBody}>
                <div className={styles.hashBox}>
                  <span className="meta-label">SHA-256 Sealed Fingerprint</span>
                  <code className={styles.hashCode}>{deal.sealHash}</code>
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={copySealHash}
                  >
                    {copiedHash ? <Check size={13} /> : <Copy size={13} />}
                    {copiedHash ? "Copied" : "Copy hash"}
                  </button>
                  <Link
                    href={`/verify?q=${encodeURIComponent(deal.code)}`}
                    className="btn btn-ghost btn-sm"
                  >
                    Verify publicly
                    <ExternalLink size={13} />
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* Append-only Audit Log */}
          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <h2 className={styles.panelTitle}>Audit trail</h2>
              <span className="meta-label">{deal.events.length} entries</span>
            </div>
            <ol className={styles.auditList}>
              {deal.events.map((ev) => (
                <li key={ev.id} className={styles.auditRow}>
                  <div className={styles.auditTop}>
                    <span className={styles.auditActor}>{ev.actorName}</span>
                    <span className={styles.auditHash}>#{ev.eventHash}</span>
                  </div>
                  <div className={styles.auditSummary}>{ev.summary}</div>
                  <div className={styles.auditTime}>
                    {formatTimestamp(ev.createdAt)}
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

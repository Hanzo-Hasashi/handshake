"use client";

import React, { useEffect, useState } from "react";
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
import { Toast } from "@/components/Toast";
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
  const [toast, setToast] = useState<string | null>(null);

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);
  const [dealUrl, setDealUrl] = useState("");

  // Counterparty confirmation form
  const [otpSentCode, setOtpSentCode] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [signName, setSignName] = useState("");
  const [signatureSvg, setSignatureSvg] = useState<string | undefined>(undefined);
  const [voiceUrl, setVoiceUrl] = useState<string | undefined>(undefined);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [signError, setSignError] = useState<string | null>(null);
  const [sealing, setSealing] = useState(false);

  // Revision note form
  const [showDecline, setShowDecline] = useState(false);
  const [declineReason, setDeclineReason] = useState("");

  // Milestone payment logging
  const [activePayMilestoneId, setActivePayMilestoneId] = useState<string | null>(null);
  const [payMethod, setPayMethod] = useState(PAYMENT_METHODS[0]);
  const [payRef, setPayRef] = useState("");
  const [payNote, setPayNote] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      const loaded = await getDealByCode(code);
      if (!active) return;
      if (typeof window !== "undefined") {
        setDealUrl(`${window.location.origin}/deal/${code}`);
      }
      setDeal(loaded);
      if (loaded) {
        setSignName((prev) => prev || loaded.counterpartyName);
        const check = await verifyDealIntegrity(loaded);
        if (!active) return;
        setIntegrityOk(loaded.sealHash ? check.sealValid : check.draftValid);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [code]);

  const copyShareLink = async () => {
    if (!dealUrl) return;
    try {
      await navigator.clipboard.writeText(dealUrl);
      setCopiedLink(true);
      setToast("Agreement link copied to clipboard.");
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  const copyDealCode = async () => {
    if (!deal) return;
    try {
      await navigator.clipboard.writeText(deal.code);
      setToast(`Copied ${deal.code}.`);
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
      setToast("SHA-256 fingerprint copied.");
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
    setToast("6-digit verification code issued.");
  };

  const handleVerifyOtp = () => {
    if (!otpSentCode) return;
    if (otpInput.trim() === otpSentCode) {
      setOtpVerified(true);
      setSignError(null);
      setToast("Phone identity verified.");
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
      setToast("Agreement confirmed and sealed in SHA-256.");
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
      setToast("Change request added to record history.");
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
      setToast("Payment logged — awaiting receipt confirmation.");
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
      setToast(
        updated.status === "fulfilled"
          ? "All milestones confirmed — agreement settled."
          : "Receipt confirmed."
      );
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: "40px 28px" }}>
        <div className="skeleton-bar" style={{ width: "200px", height: "20px", marginBottom: "24px" }} />
        <div className={styles.roomGrid}>
          <div className="skeleton-bar" style={{ width: "100%", height: "420px" }} />
          <div className="skeleton-bar" style={{ width: "100%", height: "340px" }} />
        </div>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="container">
        <div className={styles.notFound}>
          <span className="meta-label">Record not found</span>
          <h1 style={{ fontSize: "1.4rem", fontWeight: 600 }}>
            No agreement matched {code}
          </h1>
          <p style={{ fontSize: "0.88rem", color: "var(--ink-secondary)" }}>
            Check the Deal Code or return to your deals list.
          </p>
          <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
            <Link href="/deals" className="btn btn-ink btn-sm">
              My deals
            </Link>
            <Link href="/create" className="btn btn-secondary btn-sm">
              Write an agreement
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

  const readySteps = [
    { label: "Phone verified", done: otpVerified },
    { label: "Full name", done: signName.trim().length > 0 },
    { label: "Terms agreed", done: acceptedTerms },
  ];

  const whatsappUrl = buildWhatsAppShareUrl(
    deal,
    dealUrl || `https://handshake.app/deal/${deal.code}`
  );

  return (
    <div className={`container ${styles.page}`}>
      <Toast message={toast} onDismiss={() => setToast(null)} />

      {/* Breadcrumb & Utility Bar */}
      <div className={`${styles.topBar} no-print`}>
        <div className={styles.breadcrumb}>
          <Link href="/deals" className={styles.crumbLink}>
            My Deals
          </Link>
          <span>/</span>
          <button
            type="button"
            onClick={copyDealCode}
            title="Copy Deal Code"
            className={styles.crumbCode}
            style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}
          >
            {deal.code}
            <Copy size={12} style={{ opacity: 0.55 }} />
          </button>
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
              Draft {deal.code} is saved and ready to share
            </div>
            <div className={styles.createdSub}>
              Send this link to {deal.counterpartyName} on WhatsApp, or try
              confirming and sealing it on the right.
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
        {/* Primary Column */}
        <div className={styles.primaryCol}>
          <DeedCard
            deal={deal}
            integrityVerified={integrityOk}
            animateSeal={justSealed}
            showFullHash
          />

          {/* Archival Print-Only Milestone Summary & Verification Note */}
          <div
            className="print-only"
            style={{
              marginTop: "20px",
              paddingTop: "14px",
              borderTop: "1px solid #000000",
              fontSize: "12px",
            }}
          >
            {deal.milestones.length > 0 && (
              <div style={{ marginBottom: "14px" }}>
                <div style={{ fontWeight: 700, marginBottom: "6px", textTransform: "uppercase" }}>
                  Payment &amp; Delivery Milestones
                </div>
                {deal.milestones.map((ms) => (
                  <div
                    key={ms.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "4px 0",
                      borderBottom: "1px solid #dddddd",
                    }}
                  >
                    <span>
                      {ms.title} (Due {formatDisplayDate(ms.dueDate)})
                      {ms.paymentRef ? ` · ${ms.paymentMethod} ${ms.paymentRef}` : ""}
                    </span>
                    <span className="font-mono">
                      {formatMoney(ms.amount, deal.currency)} · {ms.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <div className="font-mono" style={{ fontSize: "11px" }}>
              Verify authenticity at /verify using Deal Code {deal.code}
            </div>
          </div>

          {deal.milestones.length > 0 && (
            <section className={`${styles.panel} no-print`}>
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>Payment &amp; delivery milestones</h2>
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
                                ? "PAYMENT LOGGED — WAITING ON CONFIRMATION"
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
                          Available once both people confirm and seal the agreement.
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
                              Save payment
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

        {/* Right Column */}
        <aside className={`${styles.sideCol} no-print`}>
          {deal.status === "awaiting_counterparty" && (
            <section
              className={`${styles.panel} ${styles.panelSealTop}`}
              aria-label="Counterparty Confirmation"
            >
              <div className={styles.panelHead}>
                <h2 className={styles.panelTitle}>Confirm &amp; seal</h2>
                <span className="meta-label">{deal.counterpartyRole}</span>
              </div>

              <form onSubmit={handleSealSubmit} className={styles.panelBody}>
                <p style={{ fontSize: "0.84rem", color: "var(--ink-secondary)", lineHeight: 1.55 }}>
                  Confirming locks these terms with a permanent SHA-256 record
                  for <strong>{deal.creatorName}</strong> and{" "}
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
                          (preview mode; live deployment sends via SMS/WhatsApp).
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
                    <span className={styles.otpOk}>PHONE VERIFIED</span>
                  )}
                </div>

                {/* 02 Full Name */}
                <div className="field-group">
                  <label htmlFor="sign-full-name" className="field-label">
                    02 · Type your full name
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
                    I have read the amount, dates, and conditions and agree to
                    seal this record.
                  </span>
                </label>

                {/* Readiness Checklist Strip */}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "12px",
                    paddingTop: "4px",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.7rem",
                    color: "var(--ink-muted)",
                  }}
                >
                  {readySteps.map((s) => (
                    <span
                      key={s.label}
                      style={{
                        color: s.done ? "var(--seal)" : "var(--ink-muted)",
                        fontWeight: s.done ? 600 : 400,
                      }}
                    >
                      {s.done ? "✓" : "○"} {s.label}
                    </span>
                  ))}
                </div>

                {signError && <div className={styles.errorBox}>{signError}</div>}

                <button
                  type="submit"
                  id="seal-handshake-submit"
                  className="btn btn-primary btn-lg"
                  disabled={sealing}
                  style={{ width: "100%" }}
                >
                  {sealing ? "Sealing..." : "Confirm & seal agreement"}
                </button>
              </form>

              <div className={styles.declineSection}>
                {!showDecline ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setShowDecline(true)}
                  >
                    Ask for a change instead
                  </button>
                ) : (
                  <form
                    onSubmit={handleDecline}
                    style={{ display: "flex", flexDirection: "column", gap: "10px" }}
                  >
                    <label htmlFor="decline-reason" className="field-label">
                      What should be changed before sealing?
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
                        Send change request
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
                <h2 className={styles.panelTitle}>Sealed fingerprint</h2>
                <span className="status-tag status-sealed">
                  <span className="status-dot" aria-hidden="true" />
                  {integrityOk ? "Untampered" : "Checking"}
                </span>
              </div>
              <div className={styles.panelBody}>
                <div className={styles.hashBox}>
                  <span className="meta-label">SHA-256</span>
                  <code className={styles.hashCode}>{deal.sealHash}</code>
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={copySealHash}
                  >
                    {copiedHash ? <Check size={13} /> : <Copy size={13} />}
                    {copiedHash ? "Copied" : "Copy fingerprint"}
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

          {/* Append-only Record History */}
          <section className={styles.panel}>
            <div className={styles.panelHead}>
              <h2 className={styles.panelTitle}>Record history</h2>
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

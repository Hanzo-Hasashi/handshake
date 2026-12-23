import React from "react";
import type { HandshakeDeal } from "@/types/handshake";
import {
  CATEGORY_LABELS,
  formatDisplayDate,
  formatMoney,
  formatTimestamp,
} from "@/lib/templates";
import { formatShortHash } from "@/lib/crypto";
import styles from "./DeedCard.module.css";

interface DeedCardProps {
  deal: Pick<
    HandshakeDeal,
    | "code"
    | "category"
    | "title"
    | "summary"
    | "currency"
    | "amount"
    | "dueDate"
    | "status"
    | "creatorName"
    | "creatorPhone"
    | "creatorRole"
    | "creatorSignedAt"
    | "counterpartyName"
    | "counterpartyPhone"
    | "counterpartyRole"
    | "counterpartySignedAt"
    | "counterpartySignatureName"
    | "counterpartySignatureSvg"
    | "counterpartyOtpVerified"
    | "voiceAffirmationUrl"
    | "conditions"
    | "attachmentUrl"
    | "declineReason"
    | "draftHash"
    | "sealHash"
  >;
  compact?: boolean;
  integrityVerified?: boolean;
  animateSeal?: boolean;
  showFullHash?: boolean;
}

export function DeedCard({
  deal,
  compact = false,
  integrityVerified,
  animateSeal = false,
  showFullHash = false,
}: DeedCardProps) {
  const isSealed = deal.status === "sealed" || deal.status === "fulfilled";
  const isFulfilled = deal.status === "fulfilled";
  const isDeclined = deal.status === "declined";

  const statusMeta = isFulfilled
    ? { label: "Fulfilled", cls: "status-fulfilled" }
    : isSealed
      ? { label: "Sealed", cls: "status-sealed" }
      : isDeclined
        ? { label: "Changes requested", cls: "status-declined" }
        : { label: "Awaiting signature", cls: "status-awaiting" };

  const activeHash = deal.sealHash || deal.draftHash;
  const cleanConditions = deal.conditions.filter((c) => c.trim());

  return (
    <article
      className={`${styles.sheet} ${compact ? styles.compact : ""} ${
        isSealed ? styles.sheetSealed : ""
      } ${isDeclined ? styles.sheetDeclined : ""} deed-print-target`}
      aria-label={`Handshake Deed ${deal.code}`}
    >
      {/* Registry Masthead */}
      <div className={styles.registryBar}>
        <div className={styles.registryLeft}>
          <span className={styles.deedNo}>{deal.code || "HSK-DRAFT"}</span>
          <span className={styles.deedCat}>
            {CATEGORY_LABELS[deal.category] || "Agreement"}
          </span>
        </div>

        <span
          className={`status-tag ${statusMeta.cls} ${
            animateSeal && isSealed ? "animate-seal" : ""
          }`}
        >
          <span className="status-dot" aria-hidden="true" />
          {statusMeta.label}
        </span>
      </div>

      {/* Formal Title & Plain-Language Covenant */}
      <div className={styles.covenant}>
        <h2 className={styles.title}>
          {deal.title.trim() || "Untitled Handshake Agreement"}
        </h2>
        <p className={styles.summary}>
          {deal.summary.trim() ||
            "Plain-language summary of what both parties are agreeing to."}
        </p>
      </div>

      {/* Value & Completion Ruled Row */}
      <div className={styles.ruledRow}>
        <div className={styles.cell}>
          <span className={styles.cellLabel}>Agreed Value</span>
          <span className={`${styles.amountValue} tabular`}>
            {deal.amount > 0
              ? formatMoney(deal.amount, deal.currency)
              : "Non-monetary"}
          </span>
        </div>
        <div className={styles.cell}>
          <span className={styles.cellLabel}>Target Date</span>
          <span className={styles.dateValue}>
            {formatDisplayDate(deal.dueDate)}
          </span>
        </div>
      </div>

      {/* Two Parties Ruled Row */}
      <div className={styles.ruledRow}>
        <div className={styles.cell}>
          <span className={styles.cellLabel}>
            Party A · {deal.creatorRole || "Creator"}
          </span>
          <span className={styles.partyName}>
            {deal.creatorName.trim() || "Party A full name"}
          </span>
          <span className={styles.partyPhone}>
            {deal.creatorPhone.trim() || "+260 ···"}
          </span>
          <span className={styles.signMetaOk}>
            SIGNED ·{" "}
            {deal.creatorSignedAt ? formatTimestamp(deal.creatorSignedAt) : "Now"}
          </span>
        </div>

        <div className={styles.cell}>
          <span className={styles.cellLabel}>
            Party B · {deal.counterpartyRole || "Counterparty"}
          </span>
          <span className={styles.partyName}>
            {deal.counterpartyName.trim() || "Party B full name"}
          </span>
          <span className={styles.partyPhone}>
            {deal.counterpartyPhone.trim() || "+260 ···"}
          </span>

          {isSealed ? (
            <>
              <span className={styles.signMetaOk}>
                CONFIRMED ·{" "}
                {deal.counterpartySignedAt
                  ? formatTimestamp(deal.counterpartySignedAt)
                  : ""}
              </span>
              {deal.counterpartySignatureSvg && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={deal.counterpartySignatureSvg}
                  alt={`Signature of ${deal.counterpartySignatureName || deal.counterpartyName}`}
                  className={styles.signatureImg}
                />
              )}
              {deal.voiceAffirmationUrl && !compact && (
                <audio
                  controls
                  src={deal.voiceAffirmationUrl}
                  className={styles.voiceAudio}
                />
              )}
            </>
          ) : isDeclined ? (
            <span className={styles.signMetaDeclined}>CHANGES REQUESTED</span>
          ) : (
            <span className={styles.signMetaPending}>AWAITING SIGNATURE</span>
          )}
        </div>
      </div>

      {/* Conditions */}
      {cleanConditions.length > 0 && (
        <div className={styles.conditionsBlock}>
          <span className={styles.cellLabel}>Conditions</span>
          <ol className={styles.conditionsList}>
            {cleanConditions.slice(0, compact ? 3 : 12).map((cond, idx) => (
              <li key={idx} className={styles.conditionRow}>
                <span className={styles.conditionIdx}>
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{cond}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Optional Reference Image */}
      {deal.attachmentUrl && !compact && (
        <div className={styles.attachmentBlock}>
          <span className={styles.cellLabel}>Reference Attachment</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={deal.attachmentUrl}
            alt="Agreement reference attachment"
            className={styles.attachmentImg}
          />
        </div>
      )}

      {/* Decline Note */}
      {isDeclined && deal.declineReason && (
        <div className={styles.declineBox}>
          <strong>Revision note:</strong> {deal.declineReason}
        </div>
      )}

      {/* Cryptographic Registry Strip */}
      <div className={styles.digestBar}>
        <div className={styles.digestLeft}>
          <span className={styles.digestLabel}>
            {isSealed ? "SHA-256 Sealed Fingerprint" : "SHA-256 Draft Digest"}
          </span>
          <span className={styles.digestHash}>
            {showFullHash ? activeHash : formatShortHash(activeHash)}
          </span>
        </div>

        {integrityVerified !== undefined && (
          <span
            className={
              integrityVerified ? styles.verifyBadgeOk : styles.verifyBadgeDraft
            }
          >
            {integrityVerified ? "INTEGRITY VERIFIED" : "UNSEALED DRAFT"}
          </span>
        )}
      </div>
    </article>
  );
}

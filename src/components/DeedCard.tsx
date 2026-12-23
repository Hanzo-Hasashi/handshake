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
    ? { label: "Settled", cls: "status-fulfilled" }
    : isSealed
      ? { label: "Sealed", cls: "status-sealed" }
      : isDeclined
        ? { label: "Revisions requested", cls: "status-declined" }
        : { label: "Waiting on signature", cls: "status-awaiting" };

  const activeHash = deal.sealHash || deal.draftHash;
  const cleanConditions = deal.conditions.filter((c) => c.trim());

  return (
    <article
      className={`${styles.sheet} ${compact ? styles.compact : ""} ${
        isSealed ? styles.sheetSealed : ""
      } ${isDeclined ? styles.sheetDeclined : ""} deed-print-target`}
      aria-label={`Handshake Agreement ${deal.code}`}
    >
      {/* Registry Masthead */}
      <div className={styles.registryBar}>
        <div className={styles.registryLeft}>
          <span className={styles.deedNo}>{deal.code || "DRAFT"}</span>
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

      {/* Title & Plain-Language Summary */}
      <div className={styles.covenant}>
        <h2 className={styles.title}>
          {deal.title.trim() || "Untitled Agreement"}
        </h2>
        <p className={styles.summary}>
          {deal.summary.trim() ||
            "A clear, plain-language summary of what both people are agreeing to."}
        </p>
      </div>

      {/* Value & Completion Date */}
      <div className={styles.ruledRow}>
        <div className={styles.cell}>
          <span className={styles.cellLabel}>Amount agreed</span>
          <span className={`${styles.amountValue} tabular`}>
            {deal.amount > 0
              ? formatMoney(deal.amount, deal.currency)
              : "Non-monetary"}
          </span>
        </div>
        <div className={styles.cell}>
          <span className={styles.cellLabel}>By date</span>
          <span className={styles.dateValue}>
            {formatDisplayDate(deal.dueDate)}
          </span>
        </div>
      </div>

      {/* Both People */}
      <div className={styles.ruledRow}>
        <div className={styles.cell}>
          <span className={styles.cellLabel}>
            From · {deal.creatorRole || "Initiator"}
          </span>
          <span className={styles.partyName}>
            {deal.creatorName.trim() || "Your full name"}
          </span>
          <span className={styles.partyPhone}>
            {deal.creatorPhone.trim() || "+260 ···"}
          </span>
          <span className={styles.signMetaOk}>
            Written ·{" "}
            {deal.creatorSignedAt ? formatTimestamp(deal.creatorSignedAt) : "Now"}
          </span>
        </div>

        <div className={styles.cell}>
          <span className={styles.cellLabel}>
            With · {deal.counterpartyRole || "Counterparty"}
          </span>
          <span className={styles.partyName}>
            {deal.counterpartyName.trim() || "Their full name"}
          </span>
          <span className={styles.partyPhone}>
            {deal.counterpartyPhone.trim() || "+260 ···"}
          </span>

          {isSealed ? (
            <>
              <span className={styles.signMetaOk}>
                Confirmed ·{" "}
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
            <span className={styles.signMetaDeclined}>Revisions requested</span>
          ) : (
            <span className={styles.signMetaPending}>Waiting to confirm</span>
          )}
        </div>
      </div>

      {/* Conditions */}
      {cleanConditions.length > 0 && (
        <div className={styles.conditionsBlock}>
          <span className={styles.cellLabel}>What we agreed</span>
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
          <span className={styles.cellLabel}>Attached photo</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={deal.attachmentUrl}
            alt="Agreement reference photo"
            className={styles.attachmentImg}
          />
        </div>
      )}

      {/* Revision Note */}
      {isDeclined && deal.declineReason && (
        <div className={styles.declineBox}>
          <strong>Requested change:</strong> {deal.declineReason}
        </div>
      )}

      {/* Fingerprint Footer */}
      <div className={styles.digestBar}>
        <div className={styles.digestLeft}>
          <span className={styles.digestLabel}>
            {isSealed ? "Sealed fingerprint (SHA-256)" : "Draft fingerprint (SHA-256)"}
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
            {integrityVerified ? "Untampered" : "Not yet sealed"}
          </span>
        )}
      </div>
    </article>
  );
}

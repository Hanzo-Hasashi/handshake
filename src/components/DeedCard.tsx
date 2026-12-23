import React from "react";
import {
  CheckCircle2,
  Clock,
  ShieldCheck,
  XCircle,
  Award,
  Mic,
} from "lucide-react";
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
    ? { label: "Fulfilled", className: "status-fulfilled", icon: Award }
    : isSealed
      ? { label: "Sealed", className: "status-sealed", icon: ShieldCheck }
      : isDeclined
        ? { label: "Changes Requested", className: "status-declined", icon: XCircle }
        : { label: "Awaiting Signature", className: "status-awaiting", icon: Clock };

  const StatusIcon = statusMeta.icon;
  const activeHash = deal.sealHash || deal.draftHash;

  return (
    <article
      className={`${styles.deed} ${compact ? styles.compact : ""} deed-print-target`}
      aria-label={`Handshake Deed ${deal.code}`}
    >
      <div className={styles.innerFrame}>
        {/* Top Metadata & Stamp */}
        <div className={styles.topBar}>
          <div className={styles.metaCluster}>
            <div className={styles.deedCodeRow}>
              <span className={styles.deedCode}>{deal.code || "HSK-DRAFT"}</span>
            </div>
            <span className={styles.categoryLabel}>
              {CATEGORY_LABELS[deal.category] || "Agreement"}
            </span>
          </div>

          <span
            className={`status-stamp ${statusMeta.className} ${
              animateSeal && isSealed ? "animate-seal" : ""
            }`}
          >
            <StatusIcon size={13} strokeWidth={2.3} />
            {statusMeta.label}
          </span>
        </div>

        {/* Title & Plain-Language Promise */}
        <div className={styles.body}>
          <h2 className={styles.title}>
            {deal.title.trim() || "Untitled Handshake Agreement"}
          </h2>
          <p className={styles.summary}>
            {deal.summary.trim() ||
              "Plain-language description of what both parties are promising will appear here."}
          </p>
        </div>

        {/* Value & Target Date */}
        <div className={styles.figuresBand}>
          <div className={styles.figureBlock}>
            <span className={styles.figureLabel}>Agreed Value</span>
            <span className={`${styles.figureValue} tabular`}>
              {deal.amount > 0
                ? formatMoney(deal.amount, deal.currency)
                : "Non-Monetary Promise"}
            </span>
          </div>
          <div className={styles.figureBlock}>
            <span className={styles.figureLabel}>Target Completion</span>
            <span className={styles.figureDate}>
              {formatDisplayDate(deal.dueDate)}
            </span>
          </div>
        </div>

        {/* Two Parties */}
        <div className={styles.partiesGrid}>
          <div className={styles.partyBlock}>
            <span className={styles.partyRole}>
              Party A · {deal.creatorRole || "Creator"}
            </span>
            <span className={styles.partyName}>
              {deal.creatorName.trim() || "Your full name"}
            </span>
            <span className={styles.partyPhone}>
              {deal.creatorPhone.trim() || "+260 ···"}
            </span>
            <span className={styles.partySignedBadge}>
              <CheckCircle2 size={14} />
              Initiated {deal.creatorSignedAt ? formatTimestamp(deal.creatorSignedAt) : "Now"}
            </span>
          </div>

          <div className={styles.partyBlock}>
            <span className={styles.partyRole}>
              Party B · {deal.counterpartyRole || "Counterparty"}
            </span>
            <span className={styles.partyName}>
              {deal.counterpartyName.trim() || "Counterparty name"}
            </span>
            <span className={styles.partyPhone}>
              {deal.counterpartyPhone.trim() || "+260 ···"}
            </span>

            {isSealed ? (
              <>
                <span className={styles.partySignedBadge}>
                  <CheckCircle2 size={14} />
                  Confirmed{" "}
                  {deal.counterpartySignedAt
                    ? formatTimestamp(deal.counterpartySignedAt)
                    : ""}
                </span>
                {deal.counterpartySignatureSvg && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={deal.counterpartySignatureSvg}
                    alt={`Signature of ${deal.counterpartySignatureName || deal.counterpartyName}`}
                    className={styles.signaturePreview}
                  />
                )}
                {deal.voiceAffirmationUrl && !compact && (
                  <div className={styles.voicePill}>
                    <Mic size={13} />
                    <span>Voice affirmation attached</span>
                  </div>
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
              <span className={styles.partyDeclinedBadge}>
                <XCircle size={14} />
                Requested revisions
              </span>
            ) : (
              <span className={styles.partyPendingBadge}>
                <Clock size={14} />
                Pending confirmation
              </span>
            )}
          </div>
        </div>

        {/* Conditions */}
        {deal.conditions.filter((c) => c.trim()).length > 0 && (
          <div className={styles.conditionsSection}>
            <div className={styles.sectionHeading}>Agreed Conditions</div>
            <ol className={styles.conditionsList}>
              {deal.conditions
                .filter((c) => c.trim())
                .slice(0, compact ? 3 : 12)
                .map((condition, idx) => (
                  <li key={idx} className={styles.conditionItem}>
                    <span className={styles.conditionNum}>
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{condition}</span>
                  </li>
                ))}
            </ol>
          </div>
        )}

        {/* Optional Evidence Image */}
        {deal.attachmentUrl && !compact && (
          <div className={styles.attachmentSection}>
            <div className={styles.sectionHeading}>Attached Proof / Reference Photo</div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={deal.attachmentUrl}
              alt="Attached agreement proof"
              className={styles.attachmentImage}
            />
          </div>
        )}

        {/* Decline Note */}
        {isDeclined && deal.declineReason && (
          <div className={styles.declineNotice}>
            <strong>Counterparty note:</strong> {deal.declineReason}
          </div>
        )}

        {/* Cryptographic Fingerprint Footer */}
        <div className={styles.sealFooter}>
          <div className={styles.sealIdentity}>
            <div
              className={`${styles.waxBadge} ${
                !isSealed
                  ? isDeclined
                    ? styles.waxBadgeDeclined
                    : styles.waxBadgePending
                  : ""
              } ${animateSeal && isSealed ? "animate-seal" : ""}`}
            >
              {isSealed ? (
                <ShieldCheck size={18} strokeWidth={2.2} />
              ) : isDeclined ? (
                <XCircle size={18} />
              ) : (
                <Clock size={17} />
              )}
            </div>
            <div className={styles.hashMeta}>
              <span className={styles.hashTitle}>
                {isSealed ? "SHA-256 Sealed Fingerprint" : "Draft Integrity Digest"}
              </span>
              <span className={styles.hashValue}>
                {showFullHash ? activeHash : formatShortHash(activeHash)}
              </span>
            </div>
          </div>

          {integrityVerified !== undefined && (
            <span className={styles.integrityTag}>
              {integrityVerified ? "Integrity Verified" : "Draft Unsealed"}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, RotateCcw, ArrowUpRight } from "lucide-react";
import { DeedCard } from "./DeedCard";
import styles from "./HeroDeedShowcase.module.css";

const DEMO_DRAFT = {
  code: "HSK-8F4A-29C1",
  category: "artisan-deposit" as const,
  title: "Custom 6-Seater Mukwa Dining Table",
  summary:
    "Deposit toward seasoned Mukwa hardwood timber, matte finish, and workshop labor for delivery to Ibex Hill, Lusaka.",
  currency: "ZMW" as const,
  amount: 6500,
  dueDate: "2027-01-18",
  creatorName: "Mutale Banda",
  creatorPhone: "+260 97 742 1890",
  creatorRole: "Client",
  creatorSignedAt: "2026-12-22T09:15:00.000Z",
  counterpartyName: "Chanda Mwale",
  counterpartyPhone: "+260 96 631 0442",
  counterpartyRole: "Carpenter",
  conditions: [
    "50% deposit (ZMW 3,250) covers Mukwa timber and workshop start.",
    "Progress photos shared before final varnish.",
    "Balance payable upon inspection and delivery in Ibex Hill.",
  ],
  draftHash: "9f4b2c71e80a34d2c19b77a5410e6d8812f3a90c4e1b88a7d20c451e9a3b6c10",
  counterpartyOtpVerified: false,
};

export function HeroDeedShowcase() {
  const [sealed, setSealed] = useState(false);

  const previewDeal = sealed
    ? {
        ...DEMO_DRAFT,
        status: "sealed" as const,
        counterpartyOtpVerified: true,
        counterpartySignatureName: "Chanda Mwale",
        counterpartySignedAt: "2026-12-22T09:18:00.000Z",
        sealHash:
          "3e81d7a940c2b5e6f19a8042c7d31e5b9a6f2048e1c3b7a95d02f8c4a6b1e904",
      }
    : {
        ...DEMO_DRAFT,
        status: "awaiting_counterparty" as const,
      };

  return (
    <div className={styles.wrapper}>
      <DeedCard
        deal={previewDeal}
        compact
        animateSeal={sealed}
        integrityVerified={sealed}
      />

      <div className={styles.controlStrip}>
        <span className={styles.controlHint}>
          {sealed
            ? "Both parties confirmed — terms cryptographically locked."
            : "Interactive preview — try sealing as the counterparty."}
        </span>
        <div className={styles.controlActions}>
          {!sealed ? (
            <button
              type="button"
              id="hero-simulate-seal"
              className="btn btn-primary btn-sm"
              onClick={() => setSealed(true)}
            >
              <ShieldCheck size={15} />
              Seal Agreement
            </button>
          ) : (
            <button
              type="button"
              id="hero-reset-preview"
              className="btn btn-secondary btn-sm"
              onClick={() => setSealed(false)}
            >
              <RotateCcw size={14} />
              Reset
            </button>
          )}
          <Link
            href="/deal/HSK-8F4A-29C1"
            className="btn btn-ghost btn-sm"
          >
            Open Full Room
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}

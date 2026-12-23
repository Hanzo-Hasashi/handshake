import React from "react";
import Link from "next/link";
import { BrandMark } from "./BrandMark";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={`${styles.footer} no-print`}>
      <div className="container">
        <div className={styles.top}>
          <div className={styles.brandCol}>
            <Link href="/" className={styles.brandRow}>
              <BrandMark size={18} />
              <span>Handshake</span>
            </Link>
            <p className={styles.brandNote}>
              Written, mutually verified proof for informal agreements—built for
              WhatsApp and Mobile Money workflows across Zambia and Africa.
            </p>
          </div>

          <div>
            <h3 className={styles.colHeading}>Workspace</h3>
            <ul className={styles.links}>
              <li>
                <Link href="/create" className={styles.link}>
                  Draft an agreement
                </Link>
              </li>
              <li>
                <Link href="/deals" className={styles.link}>
                  Personal ledger
                </Link>
              </li>
              <li>
                <Link href="/verify" className={styles.link}>
                  Verify a deed hash
                </Link>
              </li>
              <li>
                <Link href="/deal/HSK-8F4A-29C1" className={styles.link}>
                  Sample signing room
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={styles.colHeading}>Templates</h3>
            <ul className={styles.links}>
              <li>
                <Link href="/create?template=friendly-loan" className={styles.link}>
                  Friendly loan
                </Link>
              </li>
              <li>
                <Link href="/create?template=artisan-deposit" className={styles.link}>
                  Artisan &amp; builder deposit
                </Link>
              </li>
              <li>
                <Link href="/create?template=installment-sale" className={styles.link}>
                  Installment sale
                </Link>
              </li>
              <li>
                <Link href="/create?template=rental-deposit" className={styles.link}>
                  Rental security deposit
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={styles.colHeading}>Integrity</h3>
            <ul className={styles.links}>
              <li>
                <Link href="/verify" className={styles.link}>
                  SHA-256 verification
                </Link>
              </li>
              <li>
                <Link href="/#architecture" className={styles.link}>
                  Immutable ledger design
                </Link>
              </li>
              <li>
                <Link href="/#process" className={styles.link}>
                  Zero-custody model
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p className={styles.legal}>
            Handshake records mutual consent with cryptographic timestamps and
            payment references. It is not a law firm, court, or escrow custodian.
          </p>
          <span className="font-mono">
            Handshake · Lusaka / Pan-African Utility
          </span>
        </div>
      </div>
    </footer>
  );
}

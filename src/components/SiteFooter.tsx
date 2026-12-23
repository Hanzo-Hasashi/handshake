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
              <BrandMark size={20} />
              <span>Handshake</span>
            </Link>
            <p className={styles.brandNote}>
              Clear written records for everyday promises—built around WhatsApp
              and Mobile Money across Zambia and Africa.
            </p>
          </div>

          <div>
            <h3 className={styles.colHeading}>Start</h3>
            <ul className={styles.links}>
              <li>
                <Link href="/create" className={styles.link}>
                  Write an agreement
                </Link>
              </li>
              <li>
                <Link href="/deals" className={styles.link}>
                  My deals
                </Link>
              </li>
              <li>
                <Link href="/verify" className={styles.link}>
                  Verify an agreement
                </Link>
              </li>
              <li>
                <Link href="/deal/HSK-8F4A-29C1" className={styles.link}>
                  Inspect a sample deal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={styles.colHeading}>Common Deals</h3>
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
            <h3 className={styles.colHeading}>How It Protects You</h3>
            <ul className={styles.links}>
              <li>
                <Link href="/verify" className={styles.link}>
                  SHA-256 tamper check
                </Link>
              </li>
              <li>
                <Link href="/#architecture" className={styles.link}>
                  Locked terms &amp; history
                </Link>
              </li>
              <li>
                <Link href="/#process" className={styles.link}>
                  Zero-custody record
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p className={styles.legal}>
            Handshake records mutual consent, timestamps, and payment
            references between two people. It is not a law firm or escrow
            account—for land transfers or major commercial contracts, consult a
            qualified advocate.
          </p>
          <span className="font-mono">Handshake · Built in &amp; for Africa</span>
        </div>
      </div>
    </footer>
  );
}

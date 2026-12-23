import React from "react";
import Link from "next/link";
import { BrandMark } from "./BrandMark";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={`${styles.footer} no-print`}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <Link href="/" className={styles.brandRow}>
              <BrandMark size={28} />
              <span className={styles.brandTitle}>Handshake</span>
            </Link>
            <p className={styles.brandDesc}>
              Thirty-second, tamper-evident proof of agreement for everyday
              deals. Built for WhatsApp-first trust across Zambia and Africa.
            </p>
          </div>

          <div>
            <h3 className={styles.colTitle}>Product</h3>
            <ul className={styles.linkList}>
              <li>
                <Link href="/create" className={styles.link}>
                  Create a Handshake
                </Link>
              </li>
              <li>
                <Link href="/deals" className={styles.link}>
                  My Deals Ledger
                </Link>
              </li>
              <li>
                <Link href="/verify" className={styles.link}>
                  Verify a Deed Hash
                </Link>
              </li>
              <li>
                <Link href="/deal/HSK-8F4A-29C1" className={styles.link}>
                  Live Signing Demo
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={styles.colTitle}>Common Deals</h3>
            <ul className={styles.linkList}>
              <li>
                <Link href="/create?template=friendly-loan" className={styles.link}>
                  Friendly Loan
                </Link>
              </li>
              <li>
                <Link href="/create?template=artisan-deposit" className={styles.link}>
                  Artisan &amp; Builder Deposit
                </Link>
              </li>
              <li>
                <Link href="/create?template=installment-sale" className={styles.link}>
                  Installment Sale
                </Link>
              </li>
              <li>
                <Link href="/create?template=freelance-project" className={styles.link}>
                  Freelance Deliverable
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className={styles.colTitle}>Trust &amp; Architecture</h3>
            <ul className={styles.linkList}>
              <li>
                <Link href="/verify" className={styles.link}>
                  SHA-256 Seal Verification
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className={styles.link}>
                  How Mutual Locking Works
                </Link>
              </li>
              <li>
                <Link href="/#trust" className={styles.link}>
                  Supabase &amp; Zero-Custody Design
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p className={styles.disclaimer}>
            Handshake creates a verifiable, timestamped mutual record of
            informal promises. It is not a law firm or escrow custodian—for
            high-value property or corporate transactions, consult a qualified
            advocate.
          </p>
          <span className="font-mono">© {new Date().getFullYear()} Handshake</span>
        </div>
      </div>
    </footer>
  );
}

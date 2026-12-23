import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Fingerprint,
  MessageSquareShare,
  Mic,
  FileCheck2,
} from "lucide-react";
import { HeroDeedShowcase } from "@/components/HeroDeedShowcase";
import { DEAL_TEMPLATES } from "@/lib/templates";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <span className={styles.heroEyebrow}>
              Zambia &amp; Africa · Informal Trust Infrastructure
            </span>
            <h1 className={styles.heroTitle}>
              Put everyday deals in writing in <em>thirty seconds.</em>
            </h1>
            <p className={styles.heroLead}>
              Friendly loans, carpenter deposits, freelance projects, or
              installment sales—most promises live in buried WhatsApp chats until
              memories disagree. Handshake turns them into a clean, mutually
              sealed record both sides can trust.
            </p>

            <div className={styles.heroActions}>
              <Link
                href="/create"
                id="hero-create-cta"
                className="btn btn-primary btn-lg"
              >
                Draft a Handshake
                <ArrowRight size={17} />
              </Link>
              <Link
                href="/deal/HSK-8F4A-29C1"
                id="hero-demo-cta"
                className="btn btn-secondary btn-lg"
              >
                Try Live Signing Room
              </Link>
            </div>

            <div className={styles.heroProofRow}>
              <div className={styles.proofStat}>
                <span className={styles.proofValue}>SHA-256</span>
                <span className={styles.proofLabel}>Tamper-evident seal</span>
              </div>
              <div className={styles.proofStat}>
                <span className={styles.proofValue}>WhatsApp-First</span>
                <span className={styles.proofLabel}>No app install required</span>
              </div>
              <div className={styles.proofStat}>
                <span className={styles.proofValue}>8 Currencies</span>
                <span className={styles.proofLabel}>ZMW, USD, KES, NGN &amp; more</span>
              </div>
            </div>
          </div>

          <HeroDeedShowcase />
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className={styles.section}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className="eyebrow">How It Works</span>
            <h2 className={styles.sectionTitle}>
              Dignified clarity without lawyers or awkwardness.
            </h2>
            <p className={styles.sectionSubtitle}>
              Putting terms in writing protects the relationship as much as the
              money. Three calm steps from verbal agreement to sealed record.
            </p>
          </div>

          <div className={styles.stepsGrid}>
            <div className={styles.stepCard}>
              <span className={styles.stepNum}>STEP 01</span>
              <h3 className={styles.stepHeading}>Write the promise in plain words</h3>
              <p className={styles.stepBody}>
                Pick a template or start blank. Enter the two names, Kwacha or
                USD amount, target date, and repayment or delivery milestones in
                under thirty seconds.
              </p>
            </div>

            <div className={styles.stepCard}>
              <span className={styles.stepNum}>STEP 02</span>
              <h3 className={styles.stepHeading}>Send one link on WhatsApp</h3>
              <p className={styles.stepBody}>
                Your counterparty opens the Handshake link directly in their
                mobile browser. No downloads, no passwords—just the exact terms
                formatted cleanly for small screens.
              </p>
            </div>

            <div className={styles.stepCard}>
              <span className={styles.stepNum}>STEP 03</span>
              <h3 className={styles.stepHeading}>Seal &amp; log every Mobile Money ref</h3>
              <p className={styles.stepBody}>
                They confirm with a 6-digit code, signature, or 5-second voice
                affirmation. Terms lock with a SHA-256 fingerprint, and every
                MTN MoMo, Airtel Money, or bank payment gets ticked off together.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Craft & Trust Architecture */}
      <section id="trust" className={styles.section}>
        <div className="container">
          <div className={styles.craftGrid}>
            <div className={styles.craftPhotoFrame}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/editorial-seal.jpg"
                alt="Deep forest green embossed wax seal resting beside archival cream stationery and a matte black pen"
                className={styles.craftPhoto}
              />
            </div>

            <div>
              <span className="eyebrow">Built to Last</span>
              <h2 className={styles.sectionTitle}>
                A permanent witness that neither party can quietly edit.
              </h2>
              <p className={styles.sectionSubtitle}>
                Screenshots get lost and chat histories get deleted. Every sealed
                Handshake computes a cryptographic digest of both parties, the
                exact terms, and the signing timestamp—verifiable anytime.
              </p>

              <ul className={styles.craftPoints}>
                <li className={styles.craftPoint}>
                  <span className={styles.craftIcon}>
                    <Fingerprint size={18} />
                  </span>
                  <div>
                    <h3 className={styles.craftPointTitle}>
                      Cryptographic SHA-256 Seal &amp; Public Verifier
                    </h3>
                    <p className={styles.craftPointDesc}>
                      Once counter-signed, Postgres immutability triggers and
                      SHA-256 hashing guarantee that not a single Kwacha or word
                      can be altered silently.
                    </p>
                  </div>
                </li>

                <li className={styles.craftPoint}>
                  <span className={styles.craftIcon}>
                    <Mic size={18} />
                  </span>
                  <div>
                    <h3 className={styles.craftPointTitle}>
                      Optional 5-Second Spoken Affirmation
                    </h3>
                    <p className={styles.craftPointDesc}>
                      Prefer spoken trust? Counterparties can record a brief
                      voice confirmation right in the browser, attached straight
                      to the sealed deed.
                    </p>
                  </div>
                </li>

                <li className={styles.craftPoint}>
                  <span className={styles.craftIcon}>
                    <MessageSquareShare size={18} />
                  </span>
                  <div>
                    <h3 className={styles.craftPointTitle}>
                      Polite WhatsApp Reminders &amp; MoMo Tracking
                    </h3>
                    <p className={styles.craftPointDesc}>
                      Log MTN MoMo, Airtel Money, or bank transfer references per
                      installment and send respectful, pre-written WhatsApp
                      reminders with one tap.
                    </p>
                  </div>
                </li>

                <li className={styles.craftPoint}>
                  <span className={styles.craftIcon}>
                    <FileCheck2 size={18} />
                  </span>
                  <div>
                    <h3 className={styles.craftPointTitle}>
                      Print-Ready Archival Certificate PDF
                    </h3>
                    <p className={styles.craftPointDesc}>
                      Export any sealed Handshake as a crisp, notary-grade PDF
                      for your personal archive, landlord records, or small-claims
                      documentation.
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Templates */}
      <section id="templates" className={styles.section}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <span className="eyebrow">Ready-Made Templates</span>
            <h2 className={styles.sectionTitle}>
              Start from the deals people actually make every week.
            </h2>
            <p className={styles.sectionSubtitle}>
              Every template comes pre-written in clear, human language—customizable
              for Zambia, Kenya, Nigeria, South Africa, Zimbabwe, and beyond.
            </p>
          </div>

          <div className={styles.templatesGrid}>
            {DEAL_TEMPLATES.map((tpl) => (
              <Link
                key={tpl.id}
                href={`/create?template=${tpl.id}`}
                className={styles.templateCard}
              >
                <div className={styles.templateTop}>
                  <span className={styles.templateRoles}>
                    {tpl.creatorRole} ↔ {tpl.counterpartyRole}
                  </span>
                  <h3 className={styles.templateTitle}>{tpl.name}</h3>
                  <p className={styles.templateDesc}>{tpl.tagline}</p>
                </div>

                <div className={styles.templateFooter}>
                  <span>Use this template</span>
                  <ArrowRight size={15} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className={styles.closingSection}>
        <div className="container">
          <div className={styles.closingCard}>
            <div className={styles.closingBody}>
              <span className={styles.closingEyebrow}>
                Zero Custody · Free to Draft
              </span>
              <h2 className={styles.closingTitle}>
                Good friendships stay good when the terms are crystal clear.
              </h2>
              <p className={styles.closingDesc}>
                Draft your first Handshake in thirty seconds, explore the live
                signing demo, or verify an existing agreement hash right now.
              </p>
              <div className={styles.closingActions}>
                <Link
                  href="/create"
                  className={`btn btn-lg ${styles.closingBtnLight}`}
                >
                  Create a Handshake
                  <ArrowRight size={17} />
                </Link>
                <Link
                  href="/deals"
                  className={`btn btn-lg ${styles.closingBtnOutline}`}
                >
                  Explore Sample Vault
                </Link>
              </div>
            </div>

            <div className={styles.closingImageWrap}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/trust-stationery.jpg"
                alt="Archival stationery cards with brass ruler and deep forest green wax seal"
                className={styles.closingImage}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

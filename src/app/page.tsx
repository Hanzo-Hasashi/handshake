import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroDeedShowcase } from "@/components/HeroDeedShowcase";
import { DEAL_TEMPLATES } from "@/lib/templates";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <>
      {/* Hero Spread */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <h1 className={styles.heroTitle}>
              Put the agreement in writing before money changes hands.
            </h1>
            <p className={styles.heroLead}>
              Most personal loans, carpenter deposits, and freelance deals live
              in WhatsApp threads until two memories disagree. Draft clear terms
              in thirty seconds, send one link, and lock both signatures with a
              verifiable SHA-256 record.
            </p>

            <div className={styles.heroActions}>
              <Link
                href="/create"
                id="hero-create-cta"
                className="btn btn-ink btn-lg"
              >
                Draft an agreement
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/deal/HSK-8F4A-29C1"
                id="hero-demo-cta"
                className="btn btn-secondary btn-lg"
              >
                Open live room
              </Link>
            </div>

            <div className={styles.specStrip}>
              <div className={styles.specItem}>
                <span className={styles.specKey}>Currencies</span>
                <span className={styles.specVal}>ZMW, USD, KES, NGN, ZAR, GHS</span>
              </div>
              <div className={styles.specItem}>
                <span className={styles.specKey}>Integrity</span>
                <span className={styles.specVal}>Client-verifiable SHA-256 seal</span>
              </div>
              <div className={styles.specItem}>
                <span className={styles.specKey}>Delivery</span>
                <span className={styles.specVal}>Single link over WhatsApp · no app</span>
              </div>
              <div className={styles.specItem}>
                <span className={styles.specKey}>Custody</span>
                <span className={styles.specVal}>Zero funds held · pure record</span>
              </div>
            </div>
          </div>

          <HeroDeedShowcase />
        </div>
      </section>

      {/* Agreement Directory (Ruled Ledger Table) */}
      <section id="templates" className={styles.band}>
        <div className="container">
          <div className={styles.bandHead}>
            <h2 className={styles.bandTitle}>
              Six everyday agreements, ready to draft.
            </h2>
            <p className={styles.bandNote}>
              Each template starts with plain-language conditions and realistic
              payment milestones. Select any row to open the composer pre-filled.
            </p>
          </div>

          <div className={styles.indexTable}>
            <div className={styles.indexHeader} aria-hidden="true">
              <span>No.</span>
              <span>Agreement</span>
              <span>Parties</span>
              <span>Typical use</span>
              <span style={{ textAlign: "right" }}>Action</span>
            </div>

            {DEAL_TEMPLATES.map((tpl, idx) => (
              <Link
                key={tpl.id}
                href={`/create?template=${tpl.id}`}
                className={styles.indexRow}
              >
                <span className={styles.indexNum}>
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className={styles.indexName}>{tpl.name}</span>
                <span className={styles.indexParties}>
                  {tpl.creatorRole} / {tpl.counterpartyRole}
                </span>
                <span className={styles.indexDesc}>{tpl.tagline}</span>
                <span className={styles.indexAction}>
                  Draft
                  <ArrowRight size={13} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Process Strip */}
      <section id="process" className={styles.band}>
        <div className="container">
          <div className={styles.bandHead}>
            <h2 className={styles.bandTitle}>
              From verbal promise to settled ledger.
            </h2>
            <p className={styles.bandNote}>
              Designed around how people actually transact in Lusaka, Kitwe,
              Nairobi, and Lagos—without forcing either party into legal jargon.
            </p>
          </div>

          <div className={styles.processStrip}>
            <div className={styles.processCol}>
              <div className={styles.processTop}>
                <span className={styles.processStepNo}>01 / DRAFT</span>
                <h3 className={styles.processTitle}>Write plain terms</h3>
                <p className={styles.processText}>
                  Set the amount, target date, ground rules, and installment
                  schedule. Handshake computes an immediate SHA-256 digest of
                  the canonical payload.
                </p>
              </div>
              <div className={styles.processSpecimen}>
                DEED HSK-8F4A-29C1
                <br />
                VALUE ZMW 6,500 · 2 MILESTONES
              </div>
            </div>

            <div className={styles.processCol}>
              <div className={styles.processTop}>
                <span className={styles.processStepNo}>02 / COUNTER-SIGN</span>
                <h3 className={styles.processTitle}>Confirm via WhatsApp link</h3>
                <p className={styles.processText}>
                  Party B opens the link on their phone, verifies via 6-digit
                  code, signs or attaches a brief voice affirmation, and locks
                  the mutual seal.
                </p>
              </div>
              <div className={styles.processSpecimen}>
                OTP VERIFIED · SIGNATURE ATTACHED
                <br />
                <span className={styles.specimenAccent}>
                  STATUS SEALED · SHA-256 LOCKED
                </span>
              </div>
            </div>

            <div className={styles.processCol}>
              <div className={styles.processTop}>
                <span className={styles.processStepNo}>03 / SETTLE</span>
                <h3 className={styles.processTitle}>Log Mobile Money refs</h3>
                <p className={styles.processText}>
                  Record MTN MoMo, Airtel Money, Zamtel, or bank transfer codes
                  per milestone. Both sides confirm receipt until the deed closes
                  as Fulfilled.
                </p>
              </div>
              <div className={styles.processSpecimen}>
                AIRTEL MONEY · AM261221.C8190
                <br />
                <span className={styles.specimenAccent}>
                  ZMW 2,250 · RECEIPT CONFIRMED
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Integrity Plate & Technical Specification */}
      <section id="architecture" className={styles.bandLast}>
        <div className="container">
          <div className={styles.plateGrid}>
            <figure className={styles.plateFigure}>
              <div className={styles.plateFrame}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/editorial-seal.jpg"
                  alt="Deep forest green embossed wax seal resting on cream archival envelope beside matte black pen"
                  className={styles.plateImg}
                />
              </div>
              <figcaption className={styles.plateCaption}>
                FIG. 01 — Immutable covenant architecture. Sealed records are
                protected by Postgres update triggers and client-side SHA-256
                verification.
              </figcaption>
            </figure>

            <div>
              <h2 className={styles.bandTitle} style={{ marginBottom: "22px" }}>
                Built like a registry, not a chat thread.
              </h2>

              <div className={styles.specList}>
                <div className={styles.specRow}>
                  <span className={styles.specNum}>01</span>
                  <div>
                    <h3 className={styles.specRowTitle}>
                      Independent SHA-256 verification
                    </h3>
                    <p className={styles.specRowDesc}>
                      Anyone with a Deal Code or printed PDF can recompute the
                      canonical digest in the public verifier to confirm not a
                      single figure or clause was altered after sealing.
                    </p>
                  </div>
                </div>

                <div className={styles.specRow}>
                  <span className={styles.specNum}>02</span>
                  <div>
                    <h3 className={styles.specRowTitle}>
                      Database-enforced term immutability
                    </h3>
                    <p className={styles.specRowDesc}>
                      In Supabase Postgres, row-level triggers reject any update
                      to sealed amounts, parties, or conditions, while the audit
                      trail remains strictly append-only.
                    </p>
                  </div>
                </div>

                <div className={styles.specRow}>
                  <span className={styles.specNum}>03</span>
                  <div>
                    <h3 className={styles.specRowTitle}>
                      Handwritten signature &amp; spoken proof
                    </h3>
                    <p className={styles.specRowDesc}>
                      Counterparties can draw a signature on touchscreens and
                      optionally record a 5–10 second voice affirmation right in
                      the browser—no external apps required.
                    </p>
                  </div>
                </div>

                <div className={styles.specRow}>
                  <span className={styles.specNum}>04</span>
                  <div>
                    <h3 className={styles.specRowTitle}>
                      Archival print &amp; PDF certificate
                    </h3>
                    <p className={styles.specRowDesc}>
                      Every deed ships with a dedicated print stylesheet so
                      either party can save a clean, one-page PDF record for
                      personal files or small-claims documentation.
                    </p>
                  </div>
                </div>
              </div>

              <div className={styles.bottomActionRow}>
                <Link href="/create" className="btn btn-ink">
                  Draft an agreement
                  <ArrowRight size={15} />
                </Link>
                <Link href="/verify" className="btn btn-secondary">
                  Verify a deed hash
                </Link>
                <Link href="/deals" className="btn btn-ghost">
                  Browse sample ledger
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

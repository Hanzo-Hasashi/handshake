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
              Keep the friendship. Put the terms in writing.
            </h1>
            <p className={styles.heroLead}>
              Lending a friend K4,500, paying a carpenter for Mukwa timber, or
              splitting a side project—most promises stay buried in WhatsApp
              until memories drift. Write the terms clearly in thirty seconds,
              share one link, and seal a record neither person can quietly
              alter.
            </p>

            <div className={styles.heroActions}>
              <Link
                href="/create"
                id="hero-create-cta"
                className="btn btn-ink btn-lg"
              >
                Write an agreement
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/deal/HSK-8F4A-29C1"
                id="hero-demo-cta"
                className="btn btn-secondary btn-lg"
              >
                Inspect a live deal
              </Link>
            </div>

            <div className={styles.specStrip}>
              <div className={styles.specItem}>
                <span className={styles.specKey}>Currencies</span>
                <span className={styles.specVal}>ZMW, USD, KES, NGN, ZAR &amp; more</span>
              </div>
              <div className={styles.specItem}>
                <span className={styles.specKey}>Shared via</span>
                <span className={styles.specVal}>One WhatsApp link · no app needed</span>
              </div>
              <div className={styles.specItem}>
                <span className={styles.specKey}>Tamper proof</span>
                <span className={styles.specVal}>Verified with SHA-256 hashing</span>
              </div>
              <div className={styles.specItem}>
                <span className={styles.specKey}>Your money</span>
                <span className={styles.specVal}>You pay directly · we hold zero funds</span>
              </div>
            </div>
          </div>

          <HeroDeedShowcase />
        </div>
      </section>

      {/* Agreement Directory */}
      <section id="templates" className={styles.band}>
        <div className="container">
          <div className={styles.bandHead}>
            <h2 className={styles.bandTitle}>
              Start with a promise people make every week.
            </h2>
            <p className={styles.bandNote}>
              Every template is written in plain language—no legal intimidation.
              Choose one to pre-fill roles, ground rules, and payment dates.
            </p>
          </div>

          <div className={styles.indexTable}>
            <div className={styles.indexHeader} aria-hidden="true">
              <span>No.</span>
              <span>Agreement</span>
              <span>Between</span>
              <span>When to use it</span>
              <span style={{ textAlign: "right" }}>Start</span>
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
                  {tpl.creatorRole} &amp; {tpl.counterpartyRole}
                </span>
                <span className={styles.indexDesc}>{tpl.tagline}</span>
                <span className={styles.indexAction}>
                  Start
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
              Three quiet steps from handshake to settled.
            </h2>
            <p className={styles.bandNote}>
              Built around how trust and money actually move across Lusaka,
              Kitwe, Nairobi, and Lagos—on WhatsApp, Mobile Money, and word of
              mouth.
            </p>
          </div>

          <div className={styles.processStrip}>
            <div className={styles.processCol}>
              <div className={styles.processTop}>
                <span className={styles.processStepNo}>01 / WRITE IT DOWN</span>
                <h3 className={styles.processTitle}>State the terms plainly</h3>
                <p className={styles.processText}>
                  Put the amount, target date, ground rules, and installments on
                  one clean page. Handshake generates an immediate SHA-256
                  fingerprint of the draft.
                </p>
              </div>
              <div className={styles.processSpecimen}>
                AGREEMENT HSK-8F4A-29C1
                <br />
                ZMW 6,500 · 2 INSTALLMENTS
              </div>
            </div>

            <div className={styles.processCol}>
              <div className={styles.processTop}>
                <span className={styles.processStepNo}>02 / CONFIRM TOGETHER</span>
                <h3 className={styles.processTitle}>Seal over WhatsApp</h3>
                <p className={styles.processText}>
                  The other person opens the link on their phone, confirms via a
                  6-digit code, signs or records a short voice note, and locks
                  the agreement for both sides.
                </p>
              </div>
              <div className={styles.processSpecimen}>
                PHONE VERIFIED · SIGNATURE SAVED
                <br />
                <span className={styles.specimenAccent}>
                  SEALED · SHA-256 LOCKED
                </span>
              </div>
            </div>

            <div className={styles.processCol}>
              <div className={styles.processTop}>
                <span className={styles.processStepNo}>03 / TICK OFF PAYMENTS</span>
                <h3 className={styles.processTitle}>Keep every Mobile Money ref</h3>
                <p className={styles.processText}>
                  Log MTN MoMo, Airtel Money, Zamtel, or bank transfer codes as
                  each installment clears. Both people confirm receipt until the
                  balance reaches zero.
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

      {/* Integrity Plate */}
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
                Permanent record design. Once both sides confirm, database rules
                and SHA-256 fingerprints prevent silent edits.
              </figcaption>
            </figure>

            <div>
              <h2 className={styles.bandTitle} style={{ marginBottom: "22px" }}>
                Clear enough for family. Solid enough for business.
              </h2>

              <div className={styles.specList}>
                <div className={styles.specRow}>
                  <span className={styles.specNum}>01</span>
                  <div>
                    <h3 className={styles.specRowTitle}>
                      Any edit breaks the seal
                    </h3>
                    <p className={styles.specRowDesc}>
                      Anyone with the Deal Code or printed PDF can recompute its
                      SHA-256 fingerprint in seconds to prove not a single
                      Kwacha or sentence was changed after confirmation.
                    </p>
                  </div>
                </div>

                <div className={styles.specRow}>
                  <span className={styles.specNum}>02</span>
                  <div>
                    <h3 className={styles.specRowTitle}>
                      Locked at the database level
                    </h3>
                    <p className={styles.specRowDesc}>
                      Once sealed in Supabase Postgres, database triggers reject
                      updates to amounts, names, or conditions, while the event
                      history remains strictly append-only.
                    </p>
                  </div>
                </div>

                <div className={styles.specRow}>
                  <span className={styles.specNum}>03</span>
                  <div>
                    <h3 className={styles.specRowTitle}>
                      Handwritten &amp; spoken confirmation
                    </h3>
                    <p className={styles.specRowDesc}>
                      Sign with a finger on any phone screen and optionally
                      attach a 5-second voice confirmation right in the browser
                      without installing anything.
                    </p>
                  </div>
                </div>

                <div className={styles.specRow}>
                  <span className={styles.specNum}>04</span>
                  <div>
                    <h3 className={styles.specRowTitle}>
                      One-page printable PDF record
                    </h3>
                    <p className={styles.specRowDesc}>
                      Save any agreement as a crisp archival PDF for your
                      personal folder, landlord handover, or small-claims
                      paperwork.
                    </p>
                  </div>
                </div>
              </div>

              <div className={styles.bottomActionRow}>
                <Link href="/create" className="btn btn-ink">
                  Write an agreement
                  <ArrowRight size={15} />
                </Link>
                <Link href="/verify" className="btn btn-secondary">
                  Verify an agreement
                </Link>
                <Link href="/deals" className="btn btn-ghost">
                  Browse my deals
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

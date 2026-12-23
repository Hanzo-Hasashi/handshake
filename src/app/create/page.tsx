"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Plus,
  Trash2,
  Upload,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import type { CurrencyCode, DealCategory } from "@/types/handshake";
import {
  CURRENCIES,
  DEAL_TEMPLATES,
  addDaysIso,
  formatMoney,
} from "@/lib/templates";
import { createDeal } from "@/lib/store";
import { DeedCard } from "@/components/DeedCard";
import styles from "./page.module.css";

interface MilestoneDraft {
  id: string;
  title: string;
  amount: string;
  dueDate: string;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 920;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function ComposerInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTemplateParam = searchParams.get("template");

  const [category, setCategory] = useState<DealCategory>("artisan-deposit");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("ZMW");
  const [amount, setAmount] = useState("6500");
  const [dueDate, setDueDate] = useState(() => addDaysIso(21));

  const [creatorName, setCreatorName] = useState("");
  const [creatorPhone, setCreatorPhone] = useState("+260 ");
  const [creatorRole, setCreatorRole] = useState("Client");

  const [counterpartyName, setCounterpartyName] = useState("");
  const [counterpartyPhone, setCounterpartyPhone] = useState("+260 ");
  const [counterpartyRole, setCounterpartyRole] = useState("Craftsperson");

  const [conditions, setConditions] = useState<string[]>([
    "50% deposit covers initial materials and commencement.",
    "Balance is payable upon inspection and completion in agreed condition.",
  ]);

  const [milestones, setMilestones] = useState<MilestoneDraft[]>([
    { id: "m1", title: "Initial Deposit", amount: "3250", dueDate: addDaysIso(1) },
    { id: "m2", title: "Completion & Handover Balance", amount: "3250", dueDate: addDaysIso(21) },
  ]);

  const [attachmentUrl, setAttachmentUrl] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyTemplate = (templateId: DealCategory) => {
    setCategory(templateId);
    const tpl = DEAL_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) {
      setTitle("");
      setSummary("");
      setCreatorRole("Party A");
      setCounterpartyRole("Party B");
      setConditions([""]);
      setMilestones([{ id: `m-${Date.now()}`, title: "Final Settlement", amount: amount || "0", dueDate: addDaysIso(14) }]);
      return;
    }

    setTitle(tpl.defaultTitle);
    setSummary(tpl.defaultSummary);
    setCurrency(tpl.defaultCurrency);
    setAmount(String(tpl.defaultAmount));
    setCreatorRole(tpl.creatorRole);
    setCounterpartyRole(tpl.counterpartyRole);
    setConditions([...tpl.defaultConditions]);

    const maxDays = Math.max(...tpl.defaultMilestones.map((m) => m.daysFromNow), 14);
    setDueDate(addDaysIso(maxDays));
    setMilestones(
      tpl.defaultMilestones.map((m, idx) => ({
        id: `m-${templateId}-${idx}`,
        title: m.title,
        amount: String(Math.round(tpl.defaultAmount * m.amountRatio)),
        dueDate: addDaysIso(m.daysFromNow),
      }))
    );
  };

  useEffect(() => {
    const matched = DEAL_TEMPLATES.find((t) => t.id === initialTemplateParam);
    if (matched) {
      applyTemplate(matched.id);
    } else {
      applyTemplate("friendly-loan");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTemplateParam]);

  const numericAmount = Number(amount) || 0;

  const milestonesTotal = useMemo(
    () => milestones.reduce((sum, m) => sum + (Number(m.amount) || 0), 0),
    [milestones]
  );

  const splitMilestonesEvenly = () => {
    if (milestones.length === 0 || numericAmount <= 0) return;
    const base = Math.floor(numericAmount / milestones.length);
    const remainder = numericAmount - base * milestones.length;
    setMilestones((prev) =>
      prev.map((m, idx) => ({
        ...m,
        amount: String(idx === prev.length - 1 ? base + remainder : base),
      }))
    );
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setAttachmentUrl(dataUrl);
    } catch {
      setError("Could not process that image. Please try a JPG or PNG photo.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Please give this agreement a clear title.");
      return;
    }
    if (!summary.trim()) {
      setError("Please add a brief plain-language summary of the promise.");
      return;
    }
    if (!creatorName.trim() || !counterpartyName.trim()) {
      setError("Please enter full names for both Party A and Party B.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createDeal({
        category,
        title,
        summary,
        currency,
        amount: numericAmount,
        dueDate,
        creatorName,
        creatorPhone,
        creatorRole,
        counterpartyName,
        counterpartyPhone,
        counterpartyRole,
        conditions,
        attachmentUrl,
        milestones: milestones
          .filter((m) => m.title.trim())
          .map((m) => ({
            title: m.title,
            amount: Number(m.amount) || 0,
            dueDate: m.dueDate,
          })),
      });

      router.push(`/deal/${created.code}?created=1`);
    } catch {
      setError("Something went wrong creating your Handshake. Please try again.");
      setSubmitting(false);
    }
  };

  const previewDeal = {
    code: "HSK-PREVIEW",
    category,
    title,
    summary,
    currency,
    amount: numericAmount,
    dueDate,
    status: "awaiting_counterparty" as const,
    creatorName,
    creatorPhone,
    creatorRole,
    creatorSignedAt: new Date().toISOString(),
    counterpartyName,
    counterpartyPhone,
    counterpartyRole,
    counterpartyOtpVerified: false,
    conditions,
    attachmentUrl,
    draftHash: "Computed with SHA-256 when you lock this draft",
  };

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.pageHeader}>
        <span className="eyebrow">30-Second Composer</span>
        <h1 className={styles.pageTitle}>Draft a new Handshake</h1>
        <p className={styles.pageLead}>
          Pick a template or write in your own words. As soon as you lock the
          draft, you&apos;ll get a single link to share on WhatsApp for mutual
          confirmation.
        </p>
      </div>

      {/* Template Chips */}
      <div className={styles.templateStrip} role="group" aria-label="Agreement Templates">
        {DEAL_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            className={`${styles.templateChip} ${
              category === tpl.id ? styles.templateChipActive : ""
            }`}
            onClick={() => applyTemplate(tpl.id)}
          >
            {tpl.shortLabel}
          </button>
        ))}
        <button
          type="button"
          className={`${styles.templateChip} ${
            category === "custom" ? styles.templateChipActive : ""
          }`}
          onClick={() => applyTemplate("custom")}
        >
          Blank Custom
        </button>
      </div>

      <form onSubmit={handleSubmit} className={styles.composerGrid} noValidate>
        {/* Left Form Column */}
        <div className={styles.formCol}>
          {/* 1. Deal Details */}
          <section className={styles.sectionCard}>
            <div className={styles.sectionCardHeader}>
              <h2 className={styles.sectionCardTitle}>What are you agreeing on?</h2>
              <span className={styles.sectionStep}>01 · Terms</span>
            </div>

            <div className="field-group">
              <label htmlFor="deal-title" className="field-label">
                Agreement Title
              </label>
              <input
                id="deal-title"
                type="text"
                className="field-input"
                placeholder="e.g., Personal Loan — Car Service or Custom Dining Table Deposit"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="deal-summary" className="field-label">
                Plain-Language Promise
              </label>
              <textarea
                id="deal-summary"
                className="field-textarea"
                placeholder="Describe clearly what is being paid, built, delivered, or lent."
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                required
              />
            </div>

            <div className={styles.row3}>
              <div className="field-group">
                <label htmlFor="deal-currency" className="field-label">
                  Currency
                </label>
                <select
                  id="deal-currency"
                  className="field-select"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label htmlFor="deal-amount" className="field-label">
                  Total Amount (0 if non-monetary)
                </label>
                <input
                  id="deal-amount"
                  type="number"
                  min="0"
                  step="any"
                  className="field-input font-mono"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="deal-due-date" className="field-label">
                  Target Completion Date
                </label>
                <input
                  id="deal-due-date"
                  type="date"
                  className="field-input font-mono"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* 2. Both Parties */}
          <section className={styles.sectionCard}>
            <div className={styles.sectionCardHeader}>
              <h2 className={styles.sectionCardTitle}>Who is making this Handshake?</h2>
              <span className={styles.sectionStep}>02 · Parties</span>
            </div>

            <div className={styles.partySubgrid}>
              <div className={styles.partyBox}>
                <span className={styles.partyBoxHeading}>Party A · You</span>
                <div className="field-group">
                  <label htmlFor="creator-name" className="field-label">
                    Full Name
                  </label>
                  <input
                    id="creator-name"
                    type="text"
                    className="field-input"
                    placeholder="e.g., Mutale Banda"
                    value={creatorName}
                    onChange={(e) => setCreatorName(e.target.value)}
                    required
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="creator-phone" className="field-label">
                    Phone / WhatsApp
                  </label>
                  <input
                    id="creator-phone"
                    type="tel"
                    className="field-input font-mono"
                    placeholder="+260 97 ..."
                    value={creatorPhone}
                    onChange={(e) => setCreatorPhone(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="creator-role" className="field-label">
                    Your Role
                  </label>
                  <input
                    id="creator-role"
                    type="text"
                    className="field-input"
                    placeholder="Lender, Client, Seller..."
                    value={creatorRole}
                    onChange={(e) => setCreatorRole(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.partyBox}>
                <span className={styles.partyBoxHeading}>Party B · Counterparty</span>
                <div className="field-group">
                  <label htmlFor="counterparty-name" className="field-label">
                    Full Name
                  </label>
                  <input
                    id="counterparty-name"
                    type="text"
                    className="field-input"
                    placeholder="e.g., Chanda Mwale"
                    value={counterpartyName}
                    onChange={(e) => setCounterpartyName(e.target.value)}
                    required
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="counterparty-phone" className="field-label">
                    Phone / WhatsApp
                  </label>
                  <input
                    id="counterparty-phone"
                    type="tel"
                    className="field-input font-mono"
                    placeholder="+260 96 ..."
                    value={counterpartyPhone}
                    onChange={(e) => setCounterpartyPhone(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="counterparty-role" className="field-label">
                    Their Role
                  </label>
                  <input
                    id="counterparty-role"
                    type="text"
                    className="field-input"
                    placeholder="Borrower, Carpenter, Buyer..."
                    value={counterpartyRole}
                    onChange={(e) => setCounterpartyRole(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 3. Conditions */}
          <section className={styles.sectionCard}>
            <div className={styles.sectionCardHeader}>
              <h2 className={styles.sectionCardTitle}>Clear ground rules</h2>
              <span className={styles.sectionStep}>03 · Conditions</span>
            </div>

            <div className={styles.listStack}>
              {conditions.map((cond, idx) => (
                <div key={idx} className={styles.inlineItemRow}>
                  <input
                    type="text"
                    className="field-input"
                    placeholder={`Condition ${idx + 1}...`}
                    value={cond}
                    onChange={(e) =>
                      setConditions((prev) =>
                        prev.map((item, i) => (i === idx ? e.target.value : item))
                      )
                    }
                  />
                  <button
                    type="button"
                    className={styles.iconBtn}
                    aria-label={`Remove condition ${idx + 1}`}
                    onClick={() =>
                      setConditions((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div className={styles.listFooter}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConditions((prev) => [...prev, ""])}
              >
                <Plus size={14} />
                Add Condition
              </button>
            </div>
          </section>

          {/* 4. Payment & Delivery Milestones */}
          <section className={styles.sectionCard}>
            <div className={styles.sectionCardHeader}>
              <h2 className={styles.sectionCardTitle}>Milestones &amp; Installments</h2>
              <span className={styles.sectionStep}>04 · Schedule</span>
            </div>

            <div className={styles.listStack}>
              {milestones.map((ms, idx) => (
                <div key={ms.id} className={styles.milestoneRow}>
                  <input
                    type="text"
                    className="field-input"
                    placeholder="Milestone name"
                    value={ms.title}
                    onChange={(e) =>
                      setMilestones((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, title: e.target.value } : item
                        )
                      )
                    }
                  />
                  <input
                    type="number"
                    min="0"
                    step="any"
                    className="field-input font-mono"
                    placeholder="Amount"
                    value={ms.amount}
                    onChange={(e) =>
                      setMilestones((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, amount: e.target.value } : item
                        )
                      )
                    }
                  />
                  <input
                    type="date"
                    className="field-input font-mono"
                    value={ms.dueDate}
                    onChange={(e) =>
                      setMilestones((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, dueDate: e.target.value } : item
                        )
                      )
                    }
                  />
                  <button
                    type="button"
                    className={styles.iconBtn}
                    aria-label={`Remove milestone ${idx + 1}`}
                    onClick={() =>
                      setMilestones((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div className={styles.listFooter}>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setMilestones((prev) => [
                      ...prev,
                      {
                        id: `m-${Date.now()}`,
                        title: `Installment ${prev.length + 1}`,
                        amount: "0",
                        dueDate: dueDate || addDaysIso(30),
                      },
                    ])
                  }
                >
                  <Plus size={14} />
                  Add Milestone
                </button>
                {numericAmount > 0 && milestones.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={splitMilestonesEvenly}
                  >
                    <Sparkles size={14} />
                    Split {formatMoney(numericAmount, currency)} evenly
                  </button>
                )}
              </div>

              {numericAmount > 0 && (
                <span
                  className={`${styles.sumHint} ${
                    milestonesTotal === numericAmount ? styles.sumHintMatch : ""
                  }`}
                >
                  Scheduled: {formatMoney(milestonesTotal, currency)} /{" "}
                  {formatMoney(numericAmount, currency)}
                </span>
              )}
            </div>
          </section>

          {/* 5. Optional Reference Photo */}
          <section className={styles.sectionCard}>
            <div className={styles.sectionCardHeader}>
              <h2 className={styles.sectionCardTitle}>Optional Photo Evidence</h2>
              <span className={styles.sectionStep}>05 · Attachment</span>
            </div>

            <div className={styles.uploadBox}>
              {attachmentUrl ? (
                <div className={styles.uploadPreviewRow}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={attachmentUrl}
                    alt="Uploaded reference preview"
                    className={styles.uploadThumb}
                  />
                  <div>
                    <div className="field-label">Reference photo attached</div>
                    <div className="field-hint">
                      Included directly on the printed deed certificate.
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="field-label">Attach an item, sketch, or receipt photo</div>
                  <div className="field-hint">
                    Optional — great for phone/laptop serial numbers, timber
                    samples, or rental move-in condition.
                  </div>
                </div>
              )}

              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <label className="btn btn-secondary btn-sm" style={{ cursor: "pointer" }}>
                  <Upload size={14} />
                  {attachmentUrl ? "Replace" : "Upload Photo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handlePhotoUpload}
                  />
                </label>
                {attachmentUrl && (
                  <button
                    type="button"
                    className={styles.iconBtn}
                    aria-label="Remove attached photo"
                    onClick={() => setAttachmentUrl(undefined)}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          </section>

          {error && <div className={styles.errorBox}>{error}</div>}

          {/* Submit Bar */}
          <div className={styles.submitBar}>
            <div className={styles.submitNote}>
              <span className={styles.submitNoteTitle}>
                <ShieldCheck
                  size={16}
                  style={{ display: "inline", verticalAlign: "-3px", marginRight: "6px" }}
                />
                Lock draft &amp; generate WhatsApp invite link
              </span>
              <span className={styles.submitNoteDesc}>
                Nothing becomes binding until {counterpartyName.trim() || "Party B"} confirms.
              </span>
            </div>
            <button
              type="submit"
              id="create-handshake-submit"
              className={`btn btn-lg ${styles.submitBtn}`}
              disabled={submitting}
            >
              {submitting ? "Generating Deed..." : "Create Handshake"}
              <ArrowRight size={17} />
            </button>
          </div>
        </div>

        {/* Sticky Live Preview Column */}
        <aside className={styles.previewCol} aria-label="Live Deed Preview">
          <div className={styles.previewLabel}>
            <span>Live Certificate Preview</span>
            <span>Updates as you type</span>
          </div>
          <DeedCard deal={previewDeal} compact />
        </aside>
      </form>
    </div>
  );
}

export default function CreateHandshakePage() {
  return (
    <Suspense
      fallback={
        <div className="container" style={{ padding: "72px 24px", color: "var(--ink-muted)" }}>
          Loading Handshake Composer...
        </div>
      }
    >
      <ComposerInner />
    </Suspense>
  );
}

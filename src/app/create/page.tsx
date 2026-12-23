"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Trash2, Upload, ArrowRight } from "lucide-react";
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

  const [category, setCategory] = useState<DealCategory>("friendly-loan");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("ZMW");
  const [amount, setAmount] = useState("4500");
  const [dueDate, setDueDate] = useState(() => addDaysIso(30));

  const [creatorName, setCreatorName] = useState("");
  const [creatorPhone, setCreatorPhone] = useState("+260 ");
  const [creatorRole, setCreatorRole] = useState("Lender");

  const [counterpartyName, setCounterpartyName] = useState("");
  const [counterpartyPhone, setCounterpartyPhone] = useState("+260 ");
  const [counterpartyRole, setCounterpartyRole] = useState("Borrower");

  const [conditions, setConditions] = useState<string[]>([]);
  const [milestones, setMilestones] = useState<MilestoneDraft[]>([]);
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
      setMilestones([
        {
          id: `m-${Date.now()}`,
          title: "Final Settlement",
          amount: amount || "0",
          dueDate: addDaysIso(14),
        },
      ]);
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
    applyTemplate(matched ? matched.id : "friendly-loan");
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
      setError("Could not process that image. Please upload a JPG or PNG file.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Enter a clear agreement title.");
      return;
    }
    if (!summary.trim()) {
      setError("Enter a plain-language summary of what is agreed.");
      return;
    }
    if (!creatorName.trim() || !counterpartyName.trim()) {
      setError("Enter full names for both Party A and Party B.");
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
      setError("Could not create your Handshake draft. Please try again.");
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
    draftHash: "Computed with SHA-256 when draft is locked",
  };

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.headRow}>
        <h1 className={styles.pageTitle}>Write an agreement</h1>
        <p className={styles.pageLead}>
          Nothing locks until the other person reads it and confirms.
        </p>
      </div>

      {/* Underline Template Bar */}
      <div className={styles.templateBar} role="tablist" aria-label="Templates">
        {DEAL_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            role="tab"
            aria-selected={category === tpl.id}
            className={`${styles.templateTab} ${
              category === tpl.id ? styles.templateTabActive : ""
            }`}
            onClick={() => applyTemplate(tpl.id)}
          >
            {tpl.shortLabel}
          </button>
        ))}
        <button
          type="button"
          role="tab"
          aria-selected={category === "custom"}
          className={`${styles.templateTab} ${
            category === "custom" ? styles.templateTabActive : ""
          }`}
          onClick={() => applyTemplate("custom")}
        >
          Blank
        </button>
      </div>

      <form onSubmit={handleSubmit} className={styles.composerGrid} noValidate>
        {/* Unified White Document Form */}
        <div className={styles.formSheet}>
          <section className={styles.formSection}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Terms &amp; value</h2>
              <span className={styles.sectionNum}>01</span>
            </div>

            <div className="field-group">
              <label htmlFor="deal-title" className="field-label">
                Title
              </label>
              <input
                id="deal-title"
                type="text"
                className="field-input"
                placeholder="e.g., Personal Loan — Car Repair"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label htmlFor="deal-summary" className="field-label">
                Plain-language promise
              </label>
              <textarea
                id="deal-summary"
                className="field-textarea"
                placeholder="State clearly what is being lent, built, sold, or delivered."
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
                  className="field-select font-mono"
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
                  Total amount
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
                  Target completion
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

          <section className={styles.formSection}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Parties</h2>
              <span className={styles.sectionNum}>02</span>
            </div>

            <div className={styles.partySplit}>
              <div className={styles.partyCol}>
                <span className={styles.partyTag}>Party A · Initiator</span>
                <div className="field-group">
                  <label htmlFor="creator-name" className="field-label">
                    Full name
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
                    value={creatorPhone}
                    onChange={(e) => setCreatorPhone(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="creator-role" className="field-label">
                    Role
                  </label>
                  <input
                    id="creator-role"
                    type="text"
                    className="field-input"
                    value={creatorRole}
                    onChange={(e) => setCreatorRole(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.partyCol}>
                <span className={styles.partyTag}>Party B · Counterparty</span>
                <div className="field-group">
                  <label htmlFor="counterparty-name" className="field-label">
                    Full name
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
                    value={counterpartyPhone}
                    onChange={(e) => setCounterpartyPhone(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="counterparty-role" className="field-label">
                    Role
                  </label>
                  <input
                    id="counterparty-role"
                    type="text"
                    className="field-input"
                    value={counterpartyRole}
                    onChange={(e) => setCounterpartyRole(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </section>

          <section className={styles.formSection}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Conditions</h2>
              <span className={styles.sectionNum}>03</span>
            </div>

            <div className={styles.listStack}>
              {conditions.map((cond, idx) => (
                <div key={idx} className={styles.inlineRow}>
                  <input
                    type="text"
                    className="field-input"
                    placeholder={`Condition ${idx + 1}`}
                    value={cond}
                    onChange={(e) =>
                      setConditions((prev) =>
                        prev.map((item, i) => (i === idx ? e.target.value : item))
                      )
                    }
                  />
                  <button
                    type="button"
                    className={styles.removeBtn}
                    aria-label={`Remove condition ${idx + 1}`}
                    onClick={() =>
                      setConditions((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConditions((prev) => [...prev, ""])}
              >
                <Plus size={13} />
                Add condition
              </button>
            </div>
          </section>

          <section className={styles.formSection}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Payment &amp; delivery schedule</h2>
              <span className={styles.sectionNum}>04</span>
            </div>

            <div className={styles.listStack}>
              {milestones.map((ms, idx) => (
                <div key={ms.id} className={styles.milestoneRow}>
                  <input
                    type="text"
                    className="field-input"
                    placeholder="Milestone description"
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
                    className={styles.removeBtn}
                    aria-label={`Remove milestone ${idx + 1}`}
                    onClick={() =>
                      setMilestones((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className={styles.listFoot}>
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
                  <Plus size={13} />
                  Add milestone
                </button>
                {numericAmount > 0 && milestones.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={splitMilestonesEvenly}
                  >
                    Split evenly
                  </button>
                )}
              </div>

              {numericAmount > 0 && (
                <span
                  className={`${styles.sumText} ${
                    milestonesTotal === numericAmount ? styles.sumTextMatch : ""
                  }`}
                >
                  {formatMoney(milestonesTotal, currency)} /{" "}
                  {formatMoney(numericAmount, currency)}
                </span>
              )}
            </div>
          </section>

          <section className={styles.formSection}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Reference attachment (optional)</h2>
              <span className={styles.sectionNum}>05</span>
            </div>

            <div className={styles.uploadRow}>
              {attachmentUrl ? (
                <div className={styles.uploadPreview}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={attachmentUrl}
                    alt="Attached preview"
                    className={styles.uploadThumb}
                  />
                  <div>
                    <div className="field-label">Photo attached</div>
                    <div className="field-hint">Embedded on the deed certificate.</div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="field-label">Item serial, sketch, or receipt photo</div>
                  <div className="field-hint">Compressed automatically for low-bandwidth sharing.</div>
                </div>
              )}

              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <label className="btn btn-secondary btn-sm" style={{ cursor: "pointer" }}>
                  <Upload size={13} />
                  {attachmentUrl ? "Replace" : "Attach photo"}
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
                    className={styles.removeBtn}
                    aria-label="Remove attachment"
                    onClick={() => setAttachmentUrl(undefined)}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          </section>

          {error && <div className={styles.errorBanner}>{error}</div>}

          <div className={styles.submitFooter}>
            <span className={styles.submitHint}>
              Generates a unique Deal Code &amp; SHA-256 draft digest.
            </span>
            <button
              type="submit"
              id="create-handshake-submit"
              className="btn btn-ink"
              disabled={submitting}
            >
              {submitting ? "Generating deed..." : "Lock draft & continue"}
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* Sticky Live Covenant Preview */}
        <aside className={styles.previewCol} aria-label="Live Deed Preview">
          <div className={styles.previewBar}>
            <span>Specimen preview</span>
            <span>Live</span>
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
        <div className="container" style={{ padding: "56px 28px", color: "var(--ink-muted)" }}>
          Loading composer...
        </div>
      }
    >
      <ComposerInner />
    </Suspense>
  );
}

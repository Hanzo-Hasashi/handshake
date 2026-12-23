"use client";

import React, { Suspense, useMemo, useState } from "react";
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

interface FieldErrors {
  title?: string;
  summary?: string;
  creatorName?: string;
  counterpartyName?: string;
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

  const initialTemplate = useMemo(
    () =>
      DEAL_TEMPLATES.find((t) => t.id === initialTemplateParam) ||
      DEAL_TEMPLATES[0],
    [initialTemplateParam]
  );

  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const [category, setCategory] = useState<DealCategory>(initialTemplate.id);
  const [title, setTitle] = useState(initialTemplate.defaultTitle);
  const [summary, setSummary] = useState(initialTemplate.defaultSummary);
  const [currency, setCurrency] = useState<CurrencyCode>(
    initialTemplate.defaultCurrency
  );
  const [amount, setAmount] = useState(String(initialTemplate.defaultAmount));
  const [dueDate, setDueDate] = useState(() =>
    addDaysIso(
      Math.max(...initialTemplate.defaultMilestones.map((m) => m.daysFromNow), 14)
    )
  );

  const [creatorName, setCreatorName] = useState("");
  const [creatorPhone, setCreatorPhone] = useState("+260 ");
  const [creatorRole, setCreatorRole] = useState(initialTemplate.creatorRole);

  const [counterpartyName, setCounterpartyName] = useState("");
  const [counterpartyPhone, setCounterpartyPhone] = useState("+260 ");
  const [counterpartyRole, setCounterpartyRole] = useState(
    initialTemplate.counterpartyRole
  );

  const [conditions, setConditions] = useState<string[]>([
    ...initialTemplate.defaultConditions,
  ]);
  const [milestones, setMilestones] = useState<MilestoneDraft[]>(() =>
    initialTemplate.defaultMilestones.map((m, idx) => ({
      id: `m-${initialTemplate.id}-${idx}`,
      title: m.title,
      amount: String(Math.round(initialTemplate.defaultAmount * m.amountRatio)),
      dueDate: addDaysIso(m.daysFromNow),
    }))
  );
  const [attachmentUrl, setAttachmentUrl] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const applyTemplate = (templateId: DealCategory) => {
    setCategory(templateId);
    setFieldErrors({});
    setFormError(null);
    const tpl = DEAL_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) {
      setTitle("");
      setSummary("");
      setCreatorRole("Party A");
      setCounterpartyRole("Party B");
      setConditions([""]);
      setMilestones([
        {
          id: "m-custom-0",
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

  const numericAmount = Number(amount) || 0;
  const milestonesTotal = useMemo(
    () => milestones.reduce((sum, m) => sum + (Number(m.amount) || 0), 0),
    [milestones]
  );
  const milestoneMismatch =
    numericAmount > 0 && milestones.length > 0 && milestonesTotal !== numericAmount;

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
      setFormError("Could not process that image. Please upload a JPG or PNG file.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const nextErrors: FieldErrors = {};
    if (!title.trim()) nextErrors.title = "Enter a short, clear title for this agreement.";
    if (!summary.trim()) nextErrors.summary = "Describe in plain words what both sides are promising.";
    if (!creatorName.trim()) nextErrors.creatorName = "Enter your full name.";
    if (!counterpartyName.trim()) nextErrors.counterpartyName = "Enter the other person's full name.";

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setMobilePane("edit");
      const firstId = nextErrors.title
        ? "deal-title"
        : nextErrors.summary
          ? "deal-summary"
          : nextErrors.creatorName
            ? "creator-name"
            : "counterparty-name";
      window.setTimeout(() => {
        const el = document.getElementById(firstId);
        el?.focus();
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 40);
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
      setFormError("Could not save your Handshake draft. Please try again.");
      setSubmitting(false);
    }
  };

  const previewDeal = {
    code: "DRAFT",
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
    draftHash: "Computed with SHA-256 when draft is saved",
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
      <div className={styles.templateBar} role="tablist" aria-label="Agreement templates">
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

      {/* Mobile Write / Preview Switcher */}
      <div className={styles.mobileModeSwitch} role="tablist" aria-label="Editor view">
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "edit"}
          className={`${styles.mobileModeBtn} ${
            mobilePane === "edit" ? styles.mobileModeBtnActive : ""
          }`}
          onClick={() => setMobilePane("edit")}
        >
          Write terms
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "preview"}
          className={`${styles.mobileModeBtn} ${
            mobilePane === "preview" ? styles.mobileModeBtnActive : ""
          }`}
          onClick={() => setMobilePane("preview")}
        >
          Live preview
        </button>
      </div>

      <form onSubmit={handleSubmit} className={styles.composerGrid} noValidate>
        {/* Unified Document Form */}
        <div
          className={`${styles.formSheet} ${
            mobilePane === "preview" ? styles.hideOnMobile : ""
          }`}
        >
          <section className={styles.formSection}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Terms &amp; amount</h2>
              <span className={styles.sectionNum}>01</span>
            </div>

            <div className="field-group">
              <label htmlFor="deal-title" className="field-label">
                Title
              </label>
              <input
                id="deal-title"
                type="text"
                className={`field-input ${fieldErrors.title ? "field-input-error" : ""}`}
                placeholder="e.g., Personal Loan — Car Repair"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (fieldErrors.title) setFieldErrors((p) => ({ ...p, title: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.title)}
                required
              />
              {fieldErrors.title && (
                <span className="field-error-text">{fieldErrors.title}</span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="deal-summary" className="field-label">
                Plain-language promise
              </label>
              <textarea
                id="deal-summary"
                className={`field-textarea ${fieldErrors.summary ? "field-input-error" : ""}`}
                placeholder="State clearly what is being lent, built, sold, or delivered."
                value={summary}
                onChange={(e) => {
                  setSummary(e.target.value);
                  if (fieldErrors.summary) setFieldErrors((p) => ({ ...p, summary: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.summary)}
                required
              />
              {fieldErrors.summary && (
                <span className="field-error-text">{fieldErrors.summary}</span>
              )}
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
                  By date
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
              <h2 className={styles.sectionTitle}>Both people</h2>
              <span className={styles.sectionNum}>02</span>
            </div>

            <div className={styles.partySplit}>
              <div className={styles.partyCol}>
                <span className={styles.partyTag}>From · You</span>
                <div className="field-group">
                  <label htmlFor="creator-name" className="field-label">
                    Full name
                  </label>
                  <input
                    id="creator-name"
                    type="text"
                    className={`field-input ${fieldErrors.creatorName ? "field-input-error" : ""}`}
                    placeholder="e.g., Mutale Banda"
                    value={creatorName}
                    onChange={(e) => {
                      setCreatorName(e.target.value);
                      if (fieldErrors.creatorName) {
                        setFieldErrors((p) => ({ ...p, creatorName: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.creatorName)}
                    required
                  />
                  {fieldErrors.creatorName && (
                    <span className="field-error-text">{fieldErrors.creatorName}</span>
                  )}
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
                <span className={styles.partyTag}>With · Other person</span>
                <div className="field-group">
                  <label htmlFor="counterparty-name" className="field-label">
                    Full name
                  </label>
                  <input
                    id="counterparty-name"
                    type="text"
                    className={`field-input ${
                      fieldErrors.counterpartyName ? "field-input-error" : ""
                    }`}
                    placeholder="e.g., Chanda Mwale"
                    value={counterpartyName}
                    onChange={(e) => {
                      setCounterpartyName(e.target.value);
                      if (fieldErrors.counterpartyName) {
                        setFieldErrors((p) => ({ ...p, counterpartyName: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.counterpartyName)}
                    required
                  />
                  {fieldErrors.counterpartyName && (
                    <span className="field-error-text">
                      {fieldErrors.counterpartyName}
                    </span>
                  )}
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
              <h2 className={styles.sectionTitle}>What we agreed</h2>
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
                    className={`field-input ${styles.milestoneTitleInput}`}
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
                    {milestoneMismatch ? "Sync to total" : "Split evenly"}
                  </button>
                )}
              </div>

              {numericAmount > 0 && (
                <span
                  className={`${styles.sumText} ${
                    milestonesTotal === numericAmount
                      ? styles.sumTextMatch
                      : styles.sumTextWarn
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
              <h2 className={styles.sectionTitle}>Attached photo (optional)</h2>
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
                    <div className="field-hint">Included on the agreement sheet.</div>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="field-label">Item serial, timber sketch, or receipt photo</div>
                  <div className="field-hint">Compressed automatically for fast mobile loading.</div>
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

          {formError && <div className={styles.errorBanner}>{formError}</div>}

          <div className={styles.submitFooter}>
            <span className={styles.submitHint}>
              Generates a Deal Code &amp; SHA-256 draft fingerprint ready for WhatsApp.
            </span>
            <button
              type="submit"
              id="create-handshake-submit"
              className="btn btn-ink"
              disabled={submitting}
            >
              {submitting ? "Saving draft..." : "Save draft & continue"}
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* Sticky Live Preview */}
        <aside
          className={`${styles.previewCol} ${
            mobilePane === "edit" ? styles.hideOnMobile : ""
          }`}
          aria-label="Live Agreement Preview"
        >
          <div className={styles.previewBar}>
            <span>Live preview</span>
            <span>Updates as you write</span>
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
        <div className="container" style={{ padding: "56px 28px" }}>
          <div className="skeleton-bar" style={{ width: "220px", height: "24px", marginBottom: "16px" }} />
          <div className="skeleton-bar" style={{ width: "100%", height: "320px" }} />
        </div>
      }
    >
      <ComposerInner />
    </Suspense>
  );
}

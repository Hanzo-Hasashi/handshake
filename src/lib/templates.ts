import type { CurrencyCode, DealCategory, DealTemplate, HandshakeDeal, DealMilestone } from "@/types/handshake";

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  name: string;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  ZMW: { code: "ZMW", symbol: "K", name: "Zambian Kwacha", locale: "en-ZM" },
  USD: { code: "USD", symbol: "$", name: "US Dollar", locale: "en-US" },
  KES: { code: "KES", symbol: "KSh", name: "Kenyan Shilling", locale: "en-KE" },
  NGN: { code: "NGN", symbol: "₦", name: "Nigerian Naira", locale: "en-NG" },
  ZAR: { code: "ZAR", symbol: "R", name: "South African Rand", locale: "en-ZA" },
  GHS: { code: "GHS", symbol: "GH₵", name: "Ghanaian Cedi", locale: "en-GH" },
  BWP: { code: "BWP", symbol: "P", name: "Botswana Pula", locale: "en-BW" },
  ZWL: { code: "ZWL", symbol: "ZiG", name: "Zimbabwe Gold", locale: "en-ZW" },
};

export const PAYMENT_METHODS = [
  "MTN MoMo",
  "Airtel Money",
  "Zamtel Kwacha",
  "Bank Transfer",
  "Cash in Person",
  "M-Pesa",
  "Card / EFT",
];

export const CATEGORY_LABELS: Record<DealCategory, string> = {
  "friendly-loan": "Friendly Loan",
  "artisan-deposit": "Artisan & Builder Deposit",
  "freelance-project": "Freelance Deliverable",
  "installment-sale": "Installment Sale",
  "rental-deposit": "Rental Deposit",
  "co-venture": "Side-Hustle Split",
  custom: "Custom Promise",
};

export const DEAL_TEMPLATES: DealTemplate[] = [
  {
    id: "friendly-loan",
    name: "Friendly Loan & Repayment",
    shortLabel: "Friendly Loan",
    tagline: "Lend money to a friend, relative, or colleague without awkwardness later.",
    defaultTitle: "Personal Loan — Emergency Car Repair",
    defaultSummary:
      "Interest-free personal loan advanced via Mobile Money, to be repaid in two scheduled installments on payday.",
    defaultCurrency: "ZMW",
    defaultAmount: 4500,
    creatorRole: "Lender",
    counterpartyRole: "Borrower",
    defaultConditions: [
      "Zero interest applies provided repayments are made by the agreed dates.",
      "Repayments will be sent via MTN MoMo or Airtel Money with reference logged here.",
      "If a delay occurs, Borrower will notify Lender at least 48 hours before the due date.",
    ],
    defaultMilestones: [
      { title: "First Payday Repayment", amountRatio: 0.5, daysFromNow: 30 },
      { title: "Final Balance Repayment", amountRatio: 0.5, daysFromNow: 60 },
    ],
  },
  {
    id: "artisan-deposit",
    name: "Artisan & Builder Deposit",
    shortLabel: "Artisan Deposit",
    tagline: "Lock down materials, timeline, and delivery standards with a carpenter, builder, tailor, or mechanic.",
    defaultTitle: "Custom 6-Seater Mukwa Dining Table",
    defaultSummary:
      "Deposit paid toward hardwood timber, varnish, and workshop labor for a custom 6-seater Mukwa dining table delivered to Ibex Hill, Lusaka.",
    defaultCurrency: "ZMW",
    defaultAmount: 6500,
    creatorRole: "Client",
    counterpartyRole: "Craftsperson",
    defaultConditions: [
      "50% deposit covers seasoned Mukwa timber and workshop commencement.",
      "Progress photos of assembled frame will be shared before varnishing.",
      "Balance is payable only upon physical inspection and delivery in good condition.",
    ],
    defaultMilestones: [
      { title: "Materials & Workshop Deposit", amountRatio: 0.5, daysFromNow: 1 },
      { title: "Delivery & Final Inspection Balance", amountRatio: 0.5, daysFromNow: 21 },
    ],
  },
  {
    id: "freelance-project",
    name: "Freelance & Creative Work",
    shortLabel: "Freelance Work",
    tagline: "Define deliverables, revision limits, and payment triggers for design, code, photography, or events.",
    defaultTitle: "Brand Identity & Website Redesign",
    defaultSummary:
      "Complete logo system, social media kit, and mobile-first website launch for client business, including two rounds of revisions.",
    defaultCurrency: "ZMW",
    defaultAmount: 8000,
    creatorRole: "Client",
    counterpartyRole: "Designer / Developer",
    defaultConditions: [
      "Includes up to 2 structured rounds of feedback before final sign-off.",
      "Final source files and domain deployment transfer once final balance clears.",
      "Additional features outside this scope will be quoted in a separate Handshake.",
    ],
    defaultMilestones: [
      { title: "Kickoff Deposit (40%)", amountRatio: 0.4, daysFromNow: 2 },
      { title: "Design Approval Milestone (30%)", amountRatio: 0.3, daysFromNow: 12 },
      { title: "Final Handover & Launch (30%)", amountRatio: 0.3, daysFromNow: 24 },
    ],
  },
  {
    id: "installment-sale",
    name: "Item Sale & Installments",
    shortLabel: "Installment Sale",
    tagline: "Sell a phone, laptop, generator, or vehicle over 2–3 payments with clear ownership transfer terms.",
    defaultTitle: "Used Laptop Sale — Two-Part Payment",
    defaultSummary:
      "Sale of tested MacBook Pro (256GB, charger included) inspected in person, paid across two agreed installments.",
    defaultCurrency: "ZMW",
    defaultAmount: 14000,
    creatorRole: "Seller",
    counterpartyRole: "Buyer",
    defaultConditions: [
      "Buyer has inspected the item in working condition prior to sealing this agreement.",
      "Full ownership transfers upon confirmation of the final installment.",
      "Item serial number and condition photo are attached as part of this record.",
    ],
    defaultMilestones: [
      { title: "Initial Handover Payment", amountRatio: 0.6, daysFromNow: 1 },
      { title: "Final Ownership Settlement", amountRatio: 0.4, daysFromNow: 30 },
    ],
  },
  {
    id: "rental-deposit",
    name: "Rental & Security Deposit",
    shortLabel: "Rental Deposit",
    tagline: "Record rent security deposits, included utilities, and exact refund rules before handing over cash.",
    defaultTitle: "2-Bedroom Flat Security Deposit — Woodlands",
    defaultSummary:
      "Refundable security deposit held for the duration of tenancy, refundable within 14 days of key handover subject to joint inspection.",
    defaultCurrency: "ZMW",
    defaultAmount: 5500,
    creatorRole: "Tenant",
    counterpartyRole: "Landlord / Agent",
    defaultConditions: [
      "Normal wear and tear will not be deducted from the refundable deposit.",
      "Any repair deductions must be backed by itemized hardware receipts.",
      "Deposit refund will be sent within 14 days of vacating and returning keys.",
    ],
    defaultMilestones: [
      { title: "Security Deposit Paid on Move-In", amountRatio: 1, daysFromNow: 1 },
    ],
  },
  {
    id: "co-venture",
    name: "Side-Hustle & Profit Split",
    shortLabel: "Co-Venture Split",
    tagline: "Align on capital contributions, responsibilities, and net profit sharing before launching together.",
    defaultTitle: "Weekend Pop-Up Stall Capital & Profit Split",
    defaultSummary:
      "Joint purchase of inventory and stall booking, with initial capital recovered first and remaining net profit split 50/50.",
    defaultCurrency: "ZMW",
    defaultAmount: 10000,
    creatorRole: "Partner A",
    counterpartyRole: "Partner B",
    defaultConditions: [
      "All sales and expenses will be logged transparently after each trading day.",
      "Initial capital contributions are returned before distributing net profits.",
      "Major expenses above K1,000 require mutual confirmation.",
    ],
    defaultMilestones: [
      { title: "Initial Capital Pool Contribution", amountRatio: 0.5, daysFromNow: 3 },
      { title: "Post-Event Profit Reconciliation", amountRatio: 0.5, daysFromNow: 35 },
    ],
  },
];

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const meta = CURRENCIES[currency] || CURRENCIES.ZMW;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${meta.code} ${formatted}`;
}

export function formatCompactCurrency(amount: number, currency: CurrencyCode): string {
  const meta = CURRENCIES[currency] || CURRENCIES.ZMW;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
  return `${meta.symbol}${formatted}`;
}

export function formatDisplayDate(isoDate?: string): string {
  if (!isoDate) return "Flexible";
  const date = new Date(isoDate.length === 10 ? `${isoDate}T12:00:00Z` : isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatTimestamp(iso?: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function buildWhatsAppShareUrl(deal: HandshakeDeal, dealUrl: string): string {
  const lines = [
    `*Handshake Agreement — ${deal.code}*`,
    ``,
    `*${deal.title}*`,
    `Amount: ${formatMoney(deal.amount, deal.currency)}`,
    `Between: ${deal.creatorName} (${deal.creatorRole}) & ${deal.counterpartyName} (${deal.counterpartyRole})`,
    deal.dueDate ? `Target Date: ${formatDisplayDate(deal.dueDate)}` : "",
    ``,
    deal.status === "awaiting_counterparty"
      ? `Please review the terms and seal our Handshake here:`
      : `View our sealed tamper-evident record & milestones here:`,
    dealUrl,
  ].filter(Boolean);

  return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildMilestoneReminderUrl(
  deal: HandshakeDeal,
  milestone: DealMilestone,
  dealUrl: string
): string {
  const msg = [
    `Hi ${deal.counterpartyName}, friendly reminder from our Handshake (${deal.code}) for *${deal.title}*.`,
    ``,
    `Milestone: ${milestone.title}`,
    `Amount: ${formatMoney(milestone.amount, deal.currency)}`,
    milestone.dueDate ? `Due: ${formatDisplayDate(milestone.dueDate)}` : "",
    ``,
    `Once sent, we can log the Mobile Money / transfer reference right here:`,
    dealUrl,
  ]
    .filter(Boolean)
    .join("\n");

  const digits = deal.counterpartyPhone.replace(/[^\d]/g, "");
  return digits
    ? `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
    : `https://wa.me/?text=${encodeURIComponent(msg)}`;
}

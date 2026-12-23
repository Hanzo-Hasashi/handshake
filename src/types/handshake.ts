export type CurrencyCode =
  | "ZMW"
  | "USD"
  | "KES"
  | "NGN"
  | "ZAR"
  | "GHS"
  | "BWP"
  | "ZWL";

export type DealCategory =
  | "friendly-loan"
  | "artisan-deposit"
  | "freelance-project"
  | "installment-sale"
  | "rental-deposit"
  | "co-venture"
  | "custom";

export type DealStatus =
  | "awaiting_counterparty"
  | "sealed"
  | "fulfilled"
  | "declined";

export type MilestoneStatus = "pending" | "paid_reported" | "confirmed";

export interface DealMilestone {
  id: string;
  sortOrder: number;
  title: string;
  amount: number;
  dueDate: string;
  status: MilestoneStatus;
  paymentMethod?: string;
  paymentRef?: string;
  paymentNote?: string;
  reportedBy?: string;
  reportedAt?: string;
  confirmedBy?: string;
  confirmedAt?: string;
}

export interface DealEvent {
  id: string;
  eventType:
    | "draft_created"
    | "link_shared"
    | "otp_verified"
    | "voice_attached"
    | "deal_sealed"
    | "deal_declined"
    | "milestone_reported"
    | "milestone_confirmed"
    | "deal_fulfilled";
  actorName: string;
  summary: string;
  eventHash: string;
  createdAt: string;
}

export interface HandshakeDeal {
  id: string;
  code: string;
  category: DealCategory;
  title: string;
  summary: string;
  currency: CurrencyCode;
  amount: number;
  dueDate: string;
  status: DealStatus;

  creatorName: string;
  creatorPhone: string;
  creatorRole: string;
  creatorSignedAt: string;

  counterpartyName: string;
  counterpartyPhone: string;
  counterpartyRole: string;
  counterpartySignedAt?: string;
  counterpartySignatureName?: string;
  counterpartySignatureSvg?: string;
  counterpartyOtpVerified: boolean;
  voiceAffirmationUrl?: string;

  conditions: string[];
  attachmentUrl?: string;
  declineReason?: string;

  draftHash: string;
  sealHash?: string;

  milestones: DealMilestone[];
  events: DealEvent[];

  createdAt: string;
  updatedAt: string;
}

export interface DealTemplate {
  id: DealCategory;
  name: string;
  shortLabel: string;
  tagline: string;
  defaultTitle: string;
  defaultSummary: string;
  defaultCurrency: CurrencyCode;
  defaultAmount: number;
  creatorRole: string;
  counterpartyRole: string;
  defaultConditions: string[];
  defaultMilestones: Array<{
    title: string;
    amountRatio: number;
    daysFromNow: number;
  }>;
}

export interface CreateDealInput {
  category: DealCategory;
  title: string;
  summary: string;
  currency: CurrencyCode;
  amount: number;
  dueDate: string;
  creatorName: string;
  creatorPhone: string;
  creatorRole: string;
  counterpartyName: string;
  counterpartyPhone: string;
  counterpartyRole: string;
  conditions: string[];
  attachmentUrl?: string;
  milestones: Array<{
    title: string;
    amount: number;
    dueDate: string;
  }>;
}

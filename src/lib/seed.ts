import type { HandshakeDeal } from "@/types/handshake";
import { computeDraftHash, computeEventHash, computeSealHash } from "./crypto";

type SeedBlueprint = Omit<HandshakeDeal, "draftHash" | "sealHash" | "events"> & {
  seedEvents: Array<{
    id: string;
    eventType: HandshakeDeal["events"][number]["eventType"];
    actorName: string;
    summary: string;
    createdAt: string;
  }>;
};

const SEED_BLUEPRINTS: SeedBlueprint[] = [
  {
    id: "seed-1",
    code: "HSK-8F4A-29C1",
    category: "artisan-deposit",
    title: "Custom 6-Seater Mukwa Dining Table",
    summary:
      "Deposit paid toward seasoned Mukwa hardwood timber, matte polyurethane finish, and workshop labor for a 6-seater dining table delivered to Ibex Hill, Lusaka.",
    currency: "ZMW",
    amount: 6500,
    dueDate: "2027-01-18",
    status: "awaiting_counterparty",
    creatorName: "Mutale Banda",
    creatorPhone: "+260 97 742 1890",
    creatorRole: "Client",
    creatorSignedAt: "2026-12-22T09:15:00.000Z",
    counterpartyName: "Chanda Mwale (Mwale Woodworks)",
    counterpartyPhone: "+260 96 631 0442",
    counterpartyRole: "Carpenter",
    counterpartyOtpVerified: false,
    conditions: [
      "50% deposit (ZMW 3,250) covers Mukwa timber and workshop start.",
      "Progress photos of assembled frame will be shared before final varnish.",
      "Remaining balance is payable on delivery after physical inspection in Ibex Hill.",
    ],
    milestones: [
      {
        id: "m-seed-1a",
        sortOrder: 0,
        title: "Timber & Workshop Deposit (50%)",
        amount: 3250,
        dueDate: "2026-12-24",
        status: "pending",
      },
      {
        id: "m-seed-1b",
        sortOrder: 1,
        title: "Delivery & Final Inspection Balance",
        amount: 3250,
        dueDate: "2027-01-18",
        status: "pending",
      },
    ],
    createdAt: "2026-12-22T09:15:00.000Z",
    updatedAt: "2026-12-22T09:15:00.000Z",
    seedEvents: [
      {
        id: "ev-1a",
        eventType: "draft_created",
        actorName: "Mutale Banda",
        summary: "Drafted agreement for ZMW 6,500 and locked initial SHA-256 fingerprint.",
        createdAt: "2026-12-22T09:15:00.000Z",
      },
      {
        id: "ev-1b",
        eventType: "link_shared",
        actorName: "Mutale Banda",
        summary: "Invite link prepared for Chanda Mwale via WhatsApp.",
        createdAt: "2026-12-22T09:16:00.000Z",
      },
    ],
  },
  {
    id: "seed-2",
    code: "HSK-3C9E-71B4",
    category: "friendly-loan",
    title: "Friendly Loan — Vehicle Radiator & Service",
    summary:
      "Interest-free personal bridge loan advanced via Airtel Money to cover urgent radiator replacement, repaid cleanly across two payday installments.",
    currency: "ZMW",
    amount: 4500,
    dueDate: "2027-01-31",
    status: "sealed",
    creatorName: "Thandiwe Phiri",
    creatorPhone: "+260 97 815 3309",
    creatorRole: "Lender",
    creatorSignedAt: "2026-11-26T14:20:00.000Z",
    counterpartyName: "Kelvin Zulu",
    counterpartyPhone: "+260 95 522 9081",
    counterpartyRole: "Borrower",
    counterpartySignedAt: "2026-11-26T14:24:00.000Z",
    counterpartySignatureName: "Kelvin Zulu",
    counterpartyOtpVerified: true,
    conditions: [
      "0% interest applies provided repayments clear within agreed schedule.",
      "Each Mobile Money repayment reference is recorded directly on this deed.",
      "48 hours advance notice if a payday shift affects repayment timing.",
    ],
    milestones: [
      {
        id: "m-seed-2a",
        sortOrder: 0,
        title: "December Payday Installment",
        amount: 2250,
        dueDate: "2026-12-28",
        status: "confirmed",
        paymentMethod: "Airtel Money",
        paymentRef: "AM261221.1142.C8190",
        paymentNote: "Sent early from December salary",
        reportedBy: "Kelvin Zulu",
        reportedAt: "2026-12-21T09:42:00.000Z",
        confirmedBy: "Thandiwe Phiri",
        confirmedAt: "2026-12-21T09:50:00.000Z",
      },
      {
        id: "m-seed-2b",
        sortOrder: 1,
        title: "Final January Settlement",
        amount: 2250,
        dueDate: "2027-01-31",
        status: "pending",
      },
    ],
    createdAt: "2026-11-26T14:20:00.000Z",
    updatedAt: "2026-12-21T09:50:00.000Z",
    seedEvents: [
      {
        id: "ev-2a",
        eventType: "draft_created",
        actorName: "Thandiwe Phiri",
        summary: "Created friendly loan agreement for ZMW 4,500.",
        createdAt: "2026-11-26T14:20:00.000Z",
      },
      {
        id: "ev-2b",
        eventType: "otp_verified",
        actorName: "Kelvin Zulu",
        summary: "Verified phone identity via 6-digit confirmation code.",
        createdAt: "2026-11-26T14:23:00.000Z",
      },
      {
        id: "ev-2c",
        eventType: "deal_sealed",
        actorName: "Kelvin Zulu",
        summary: "Counter-signed and cryptographically sealed the Handshake.",
        createdAt: "2026-11-26T14:24:00.000Z",
      },
      {
        id: "ev-2d",
        eventType: "milestone_reported",
        actorName: "Kelvin Zulu",
        summary: "Logged Airtel Money transfer AM261221.1142.C8190 for ZMW 2,250.",
        createdAt: "2026-12-21T09:42:00.000Z",
      },
      {
        id: "ev-2e",
        eventType: "milestone_confirmed",
        actorName: "Thandiwe Phiri",
        summary: "Confirmed receipt of ZMW 2,250 (December Payday Installment).",
        createdAt: "2026-12-21T09:50:00.000Z",
      },
    ],
  },
  {
    id: "seed-3",
    code: "HSK-7D2B-50A8",
    category: "freelance-project",
    title: "Wedding Photography & Same-Week Highlights",
    summary:
      "Full-day ceremony & reception coverage in Kitwe with 350 edited high-resolution photos delivered via cloud gallery within 10 working days.",
    currency: "ZMW",
    amount: 9500,
    dueDate: "2027-02-14",
    status: "sealed",
    creatorName: "Lombe & Joseph K.",
    creatorPhone: "+260 96 410 7721",
    creatorRole: "Clients",
    creatorSignedAt: "2026-12-10T10:00:00.000Z",
    counterpartyName: "Bwalya Lens Studio",
    counterpartyPhone: "+260 97 302 6518",
    counterpartyRole: "Photographer",
    counterpartySignedAt: "2026-12-10T10:12:00.000Z",
    counterpartySignatureName: "Bwalya Chilufya",
    counterpartyOtpVerified: true,
    conditions: [
      "Booking date is reserved exclusively once the 40% retainer clears.",
      "20 sneak-peek edited frames delivered within 48 hours of the event.",
      "Full edited gallery delivered within 10 working days.",
    ],
    milestones: [
      {
        id: "m-seed-3a",
        sortOrder: 0,
        title: "Date Reservation Retainer (40%)",
        amount: 3800,
        dueDate: "2026-12-12",
        status: "confirmed",
        paymentMethod: "MTN MoMo",
        paymentRef: "MM261211.1630.K4012",
        reportedBy: "Lombe & Joseph K.",
        reportedAt: "2026-12-11T14:30:00.000Z",
        confirmedBy: "Bwalya Lens Studio",
        confirmedAt: "2026-12-11T14:40:00.000Z",
      },
      {
        id: "m-seed-3b",
        sortOrder: 1,
        title: "Pre-Event Balance (40%)",
        amount: 3800,
        dueDate: "2027-02-01",
        status: "paid_reported",
        paymentMethod: "Bank Transfer",
        paymentRef: "ZNCB-884120",
        paymentNote: "Zanaco instant transfer sent ahead of schedule",
        reportedBy: "Lombe & Joseph K.",
        reportedAt: "2026-12-22T11:10:00.000Z",
      },
      {
        id: "m-seed-3c",
        sortOrder: 2,
        title: "Full Gallery Handover (20%)",
        amount: 1900,
        dueDate: "2027-02-14",
        status: "pending",
      },
    ],
    createdAt: "2026-12-10T10:00:00.000Z",
    updatedAt: "2026-12-22T11:10:00.000Z",
    seedEvents: [
      {
        id: "ev-3a",
        eventType: "draft_created",
        actorName: "Lombe & Joseph K.",
        summary: "Drafted Wedding Photography agreement for ZMW 9,500.",
        createdAt: "2026-12-10T10:00:00.000Z",
      },
      {
        id: "ev-3b",
        eventType: "deal_sealed",
        actorName: "Bwalya Lens Studio",
        summary: "Sealed agreement with verified phone confirmation.",
        createdAt: "2026-12-10T10:12:00.000Z",
      },
      {
        id: "ev-3c",
        eventType: "milestone_confirmed",
        actorName: "Bwalya Lens Studio",
        summary: "Confirmed receipt of ZMW 3,800 retainer (MTN MoMo).",
        createdAt: "2026-12-11T14:40:00.000Z",
      },
      {
        id: "ev-3d",
        eventType: "milestone_reported",
        actorName: "Lombe & Joseph K.",
        summary: "Logged Zanaco transfer ZNCB-884120 for ZMW 3,800 awaiting confirmation.",
        createdAt: "2026-12-22T11:10:00.000Z",
      },
    ],
  },
  {
    id: "seed-4",
    code: "HSK-1A6F-88E2",
    category: "installment-sale",
    title: "MacBook Air M2 — Two-Part Installment Sale",
    summary:
      "Private sale of lightly used 13-inch MacBook Air M2 (16GB / 512GB) with original MagSafe charger, inspected in Lusaka and settled in two parts.",
    currency: "USD",
    amount: 850,
    dueDate: "2026-12-15",
    status: "fulfilled",
    creatorName: "Mwansa Tembo",
    creatorPhone: "+260 97 501 2288",
    creatorRole: "Seller",
    creatorSignedAt: "2026-11-12T08:00:00.000Z",
    counterpartyName: "Amina Ochieng",
    counterpartyPhone: "+254 712 440 198",
    counterpartyRole: "Buyer",
    counterpartySignedAt: "2026-11-12T08:07:00.000Z",
    counterpartySignatureName: "Amina Ochieng",
    counterpartyOtpVerified: true,
    conditions: [
      "Device serial number verified and factory reset completed at handover.",
      "Ownership transfers fully upon confirmation of final payment.",
    ],
    milestones: [
      {
        id: "m-seed-4a",
        sortOrder: 0,
        title: "Handover Deposit",
        amount: 500,
        dueDate: "2026-11-12",
        status: "confirmed",
        paymentMethod: "Bank Transfer",
        paymentRef: "FNB-992014",
        reportedBy: "Amina Ochieng",
        reportedAt: "2026-11-12T08:15:00.000Z",
        confirmedBy: "Mwansa Tembo",
        confirmedAt: "2026-11-12T08:20:00.000Z",
      },
      {
        id: "m-seed-4b",
        sortOrder: 1,
        title: "Final Ownership Settlement",
        amount: 350,
        dueDate: "2026-12-15",
        status: "confirmed",
        paymentMethod: "Bank Transfer",
        paymentRef: "FNB-104882",
        reportedBy: "Amina Ochieng",
        reportedAt: "2026-12-14T15:00:00.000Z",
        confirmedBy: "Mwansa Tembo",
        confirmedAt: "2026-12-14T15:18:00.000Z",
      },
    ],
    createdAt: "2026-11-12T08:00:00.000Z",
    updatedAt: "2026-12-14T15:18:00.000Z",
    seedEvents: [
      {
        id: "ev-4a",
        eventType: "draft_created",
        actorName: "Mwansa Tembo",
        summary: "Drafted installment sale for USD 850.",
        createdAt: "2026-11-12T08:00:00.000Z",
      },
      {
        id: "ev-4b",
        eventType: "deal_sealed",
        actorName: "Amina Ochieng",
        summary: "Sealed agreement with verified identity confirmation.",
        createdAt: "2026-11-12T08:07:00.000Z",
      },
      {
        id: "ev-4c",
        eventType: "deal_fulfilled",
        actorName: "Mwansa Tembo",
        summary: "All installments confirmed. Agreement marked Fulfilled.",
        createdAt: "2026-12-14T15:18:00.000Z",
      },
    ],
  },
];

let cachedSeedDeals: HandshakeDeal[] | null = null;

export async function buildSeedDeals(): Promise<HandshakeDeal[]> {
  if (cachedSeedDeals) return cachedSeedDeals;

  const built = await Promise.all(
    SEED_BLUEPRINTS.map(async (bp) => {
      const draftHash = await computeDraftHash(bp);
      const sealHash =
        bp.status === "sealed" || bp.status === "fulfilled"
          ? await computeSealHash(bp)
          : undefined;

      const events = await Promise.all(
        bp.seedEvents.map(async (ev) => ({
          ...ev,
          eventHash: await computeEventHash(
            bp.code,
            ev.eventType,
            ev.actorName,
            ev.summary,
            ev.createdAt
          ),
        }))
      );

      const { seedEvents: _omit, ...rest } = bp;
      void _omit;

      return {
        ...rest,
        draftHash,
        sealHash,
        events,
      };
    })
  );

  cachedSeedDeals = built;
  return built;
}

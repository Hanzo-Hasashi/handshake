import type { CreateDealInput, DealEvent, DealMilestone, HandshakeDeal } from "@/types/handshake";
import {
  computeDraftHash,
  computeEventHash,
  computeSealHash,
  generateDealCode,
} from "./crypto";
import { buildSeedDeals } from "./seed";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "./supabase/client";

const STORAGE_KEY = "handshake_deals_v1";

function uid(prefix: string): string {
  if (typeof globalThis !== "undefined" && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ---------------------------------------------------------------------------
// Local persistence helpers (used seamlessly when Supabase env is not set)
// ---------------------------------------------------------------------------
async function readLocalDeals(): Promise<HandshakeDeal[]> {
  if (typeof window === "undefined") {
    return buildSeedDeals();
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seeds = await buildSeedDeals();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeds));
    return seeds;
  }

  try {
    const parsed = JSON.parse(raw) as HandshakeDeal[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeds = await buildSeedDeals();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeds));
      return seeds;
    }
    return parsed;
  } catch {
    const seeds = await buildSeedDeals();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeds));
    return seeds;
  }
}

function writeLocalDeals(deals: HandshakeDeal[]) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(deals));
  }
}

// ---------------------------------------------------------------------------
// Supabase Row Mappers
// ---------------------------------------------------------------------------
interface DealRow {
  id: string;
  code: string;
  category: HandshakeDeal["category"];
  title: string;
  summary: string;
  currency: HandshakeDeal["currency"];
  amount: number | string;
  due_date: string | null;
  status: HandshakeDeal["status"];
  creator_name: string;
  creator_phone: string;
  creator_role: string;
  creator_signed_at: string;
  counterparty_name: string;
  counterparty_phone: string;
  counterparty_role: string;
  counterparty_signed_at: string | null;
  counterparty_signature_name: string | null;
  counterparty_signature_svg: string | null;
  counterparty_otp_verified: boolean;
  voice_affirmation_url: string | null;
  conditions: string[] | null;
  attachment_url: string | null;
  decline_reason: string | null;
  draft_hash: string;
  seal_hash: string | null;
  created_at: string;
  updated_at: string;
  deal_milestones?: Array<{
    id: string;
    sort_order: number;
    title: string;
    amount: number | string;
    due_date: string | null;
    status: DealMilestone["status"];
    payment_method: string | null;
    payment_ref: string | null;
    payment_note: string | null;
    reported_by: string | null;
    reported_at: string | null;
    confirmed_by: string | null;
    confirmed_at: string | null;
  }>;
  deal_events?: Array<{
    id: string;
    event_type: DealEvent["eventType"];
    actor_name: string;
    summary: string;
    event_hash: string;
    created_at: string;
  }>;
}

function mapSupabaseDeal(row: DealRow): HandshakeDeal {
  return {
    id: row.id,
    code: row.code,
    category: row.category,
    title: row.title,
    summary: row.summary,
    currency: row.currency,
    amount: Number(row.amount),
    dueDate: row.due_date || "",
    status: row.status,
    creatorName: row.creator_name,
    creatorPhone: row.creator_phone,
    creatorRole: row.creator_role,
    creatorSignedAt: row.creator_signed_at,
    counterpartyName: row.counterparty_name,
    counterpartyPhone: row.counterparty_phone,
    counterpartyRole: row.counterparty_role,
    counterpartySignedAt: row.counterparty_signed_at || undefined,
    counterpartySignatureName: row.counterparty_signature_name || undefined,
    counterpartySignatureSvg: row.counterparty_signature_svg || undefined,
    counterpartyOtpVerified: Boolean(row.counterparty_otp_verified),
    voiceAffirmationUrl: row.voice_affirmation_url || undefined,
    conditions: Array.isArray(row.conditions) ? row.conditions : [],
    attachmentUrl: row.attachment_url || undefined,
    declineReason: row.decline_reason || undefined,
    draftHash: row.draft_hash,
    sealHash: row.seal_hash || undefined,
    milestones: (row.deal_milestones || [])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((m) => ({
        id: m.id,
        sortOrder: m.sort_order,
        title: m.title,
        amount: Number(m.amount),
        dueDate: m.due_date || "",
        status: m.status,
        paymentMethod: m.payment_method || undefined,
        paymentRef: m.payment_ref || undefined,
        paymentNote: m.payment_note || undefined,
        reportedBy: m.reported_by || undefined,
        reportedAt: m.reported_at || undefined,
        confirmedBy: m.confirmed_by || undefined,
        confirmedAt: m.confirmed_at || undefined,
      })),
    events: (row.deal_events || [])
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((e) => ({
        id: e.id,
        eventType: e.event_type,
        actorName: e.actor_name,
        summary: e.summary,
        eventHash: e.event_hash,
        createdAt: e.created_at,
      })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ---------------------------------------------------------------------------
// Public Store API (Supabase-first with seamless instant local fallback)
// ---------------------------------------------------------------------------
export function getStorageMode(): "supabase" | "local" {
  return isSupabaseConfigured() ? "supabase" : "local";
}

export async function listDeals(): Promise<HandshakeDeal[]> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("deals")
      .select("*, deal_milestones(*), deal_events(*)")
      .order("updated_at", { ascending: false });

    if (!error && data) {
      return (data as unknown as DealRow[]).map(mapSupabaseDeal);
    }
  }

  const local = await readLocalDeals();
  return [...local].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getDealByCode(code: string): Promise<HandshakeDeal | null> {
  const normalized = code.trim().toUpperCase();
  const supabase = getSupabaseBrowserClient();

  if (supabase) {
    const { data, error } = await supabase
      .from("deals")
      .select("*, deal_milestones(*), deal_events(*)")
      .eq("code", normalized)
      .maybeSingle();

    if (!error && data) {
      return mapSupabaseDeal(data as unknown as DealRow);
    }
  }

  const local = await readLocalDeals();
  return local.find((d) => d.code.toUpperCase() === normalized) || null;
}

export async function findDealByCodeOrHash(query: string): Promise<HandshakeDeal | null> {
  const cleaned = query.trim();
  if (!cleaned) return null;

  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const upper = cleaned.toUpperCase();
    const lower = cleaned.toLowerCase();
    const { data, error } = await supabase
      .from("deals")
      .select("*, deal_milestones(*), deal_events(*)")
      .or(`code.eq.${upper},seal_hash.eq.${lower},draft_hash.eq.${lower}`)
      .maybeSingle();

    if (!error && data) {
      return mapSupabaseDeal(data as unknown as DealRow);
    }
  }

  const local = await readLocalDeals();
  const qLower = cleaned.toLowerCase();
  return (
    local.find(
      (d) =>
        d.code.toLowerCase() === qLower ||
        d.draftHash.toLowerCase() === qLower ||
        (d.sealHash && d.sealHash.toLowerCase() === qLower) ||
        (d.sealHash && d.sealHash.toLowerCase().startsWith(qLower) && qLower.length >= 8)
    ) || null
  );
}

export async function createDeal(input: CreateDealInput): Promise<HandshakeDeal> {
  const now = new Date().toISOString();
  const code = generateDealCode();
  const cleanConditions = input.conditions.map((c) => c.trim()).filter(Boolean);

  const draftBase = {
    code,
    category: input.category,
    title: input.title.trim(),
    summary: input.summary.trim(),
    currency: input.currency,
    amount: Number(input.amount) || 0,
    dueDate: input.dueDate,
    creatorName: input.creatorName.trim(),
    creatorPhone: input.creatorPhone.trim(),
    creatorRole: input.creatorRole.trim() || "Creator",
    counterpartyName: input.counterpartyName.trim(),
    counterpartyPhone: input.counterpartyPhone.trim(),
    counterpartyRole: input.counterpartyRole.trim() || "Counterparty",
    conditions: cleanConditions,
  };

  const draftHash = await computeDraftHash(draftBase);
  const firstEventSummary = `Drafted agreement for ${draftBase.currency} ${draftBase.amount.toLocaleString()} and computed SHA-256 fingerprint.`;
  const firstEventHash = await computeEventHash(
    code,
    "draft_created",
    draftBase.creatorName,
    firstEventSummary,
    now
  );

  const milestones: DealMilestone[] = input.milestones
    .filter((m) => m.title.trim())
    .map((m, idx) => ({
      id: uid("ms"),
      sortOrder: idx,
      title: m.title.trim(),
      amount: Number(m.amount) || 0,
      dueDate: m.dueDate,
      status: "pending",
    }));

  const newDeal: HandshakeDeal = {
    id: uid("deal"),
    ...draftBase,
    status: "awaiting_counterparty",
    creatorSignedAt: now,
    counterpartyOtpVerified: false,
    attachmentUrl: input.attachmentUrl,
    draftHash,
    milestones,
    events: [
      {
        id: uid("ev"),
        eventType: "draft_created",
        actorName: draftBase.creatorName,
        summary: firstEventSummary,
        eventHash: firstEventHash,
        createdAt: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { data: inserted, error } = await supabase
      .from("deals")
      .insert({
        code: newDeal.code,
        category: newDeal.category,
        title: newDeal.title,
        summary: newDeal.summary,
        currency: newDeal.currency,
        amount: newDeal.amount,
        due_date: newDeal.dueDate || null,
        status: newDeal.status,
        creator_name: newDeal.creatorName,
        creator_phone: newDeal.creatorPhone,
        creator_role: newDeal.creatorRole,
        creator_signed_at: newDeal.creatorSignedAt,
        counterparty_name: newDeal.counterpartyName,
        counterparty_phone: newDeal.counterpartyPhone,
        counterparty_role: newDeal.counterpartyRole,
        conditions: newDeal.conditions,
        attachment_url: newDeal.attachmentUrl || null,
        draft_hash: newDeal.draftHash,
      })
      .select("id")
      .single();

    if (!error && inserted) {
      if (milestones.length > 0) {
        await supabase.from("deal_milestones").insert(
          milestones.map((m) => ({
            deal_id: inserted.id,
            sort_order: m.sortOrder,
            title: m.title,
            amount: m.amount,
            due_date: m.dueDate || null,
            status: "pending",
          }))
        );
      }
      await supabase.from("deal_events").insert({
        deal_id: inserted.id,
        event_type: "draft_created",
        actor_name: draftBase.creatorName,
        summary: firstEventSummary,
        event_hash: firstEventHash,
      });

      const hydrated = await getDealByCode(code);
      if (hydrated) return hydrated;
    }
  }

  const local = await readLocalDeals();
  writeLocalDeals([newDeal, ...local]);
  return newDeal;
}

export async function sealDeal(
  code: string,
  payload: {
    signatureName: string;
    signatureSvg?: string;
    otpVerified: boolean;
    voiceAffirmationUrl?: string;
  }
): Promise<HandshakeDeal | null> {
  const existing = await getDealByCode(code);
  if (!existing || existing.status !== "awaiting_counterparty") return existing;

  const now = new Date().toISOString();
  const updatedBase: HandshakeDeal = {
    ...existing,
    status: "sealed",
    counterpartySignedAt: now,
    counterpartySignatureName: payload.signatureName.trim(),
    counterpartySignatureSvg: payload.signatureSvg,
    counterpartyOtpVerified: payload.otpVerified,
    voiceAffirmationUrl: payload.voiceAffirmationUrl,
    updatedAt: now,
  };

  const sealHash = await computeSealHash(updatedBase);
  updatedBase.sealHash = sealHash;

  const newEvents: DealEvent[] = [];

  if (payload.otpVerified) {
    const summary = "Verified phone identity via 6-digit confirmation code.";
    newEvents.push({
      id: uid("ev"),
      eventType: "otp_verified",
      actorName: payload.signatureName.trim(),
      summary,
      eventHash: await computeEventHash(code, "otp_verified", payload.signatureName.trim(), summary, now),
      createdAt: now,
    });
  }

  if (payload.voiceAffirmationUrl) {
    const summary = "Attached spoken voice affirmation to the sealed deed.";
    newEvents.push({
      id: uid("ev"),
      eventType: "voice_attached",
      actorName: payload.signatureName.trim(),
      summary,
      eventHash: await computeEventHash(code, "voice_attached", payload.signatureName.trim(), summary, now),
      createdAt: now,
    });
  }

  const sealSummary = `Counter-signed by ${payload.signatureName.trim()} and cryptographically sealed (SHA-256).`;
  newEvents.push({
    id: uid("ev"),
    eventType: "deal_sealed",
    actorName: payload.signatureName.trim(),
    summary: sealSummary,
    eventHash: await computeEventHash(code, "deal_sealed", payload.signatureName.trim(), sealSummary, now),
    createdAt: now,
  });

  updatedBase.events = [...existing.events, ...newEvents];

  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { error } = await supabase
      .from("deals")
      .update({
        status: "sealed",
        counterparty_signed_at: now,
        counterparty_signature_name: updatedBase.counterpartySignatureName,
        counterparty_signature_svg: updatedBase.counterpartySignatureSvg || null,
        counterparty_otp_verified: updatedBase.counterpartyOtpVerified,
        voice_affirmation_url: updatedBase.voiceAffirmationUrl || null,
        seal_hash: sealHash,
      })
      .eq("id", existing.id);

    if (!error) {
      await supabase.from("deal_events").insert(
        newEvents.map((ev) => ({
          deal_id: existing.id,
          event_type: ev.eventType,
          actor_name: ev.actorName,
          summary: ev.summary,
          event_hash: ev.eventHash,
        }))
      );
      return (await getDealByCode(code)) || updatedBase;
    }
  }

  const local = await readLocalDeals();
  writeLocalDeals(local.map((d) => (d.code === existing.code ? updatedBase : d)));
  return updatedBase;
}

export async function declineDeal(
  code: string,
  actorName: string,
  reason: string
): Promise<HandshakeDeal | null> {
  const existing = await getDealByCode(code);
  if (!existing || existing.status !== "awaiting_counterparty") return existing;

  const now = new Date().toISOString();
  const cleanReason = reason.trim() || "Requested revisions before sealing.";
  const summary = `Declined / requested changes: "${cleanReason}"`;
  const ev: DealEvent = {
    id: uid("ev"),
    eventType: "deal_declined",
    actorName: actorName.trim() || existing.counterpartyName,
    summary,
    eventHash: await computeEventHash(code, "deal_declined", actorName, summary, now),
    createdAt: now,
  };

  const updated: HandshakeDeal = {
    ...existing,
    status: "declined",
    declineReason: cleanReason,
    updatedAt: now,
    events: [...existing.events, ev],
  };

  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { error } = await supabase
      .from("deals")
      .update({ status: "declined", decline_reason: cleanReason })
      .eq("id", existing.id);

    if (!error) {
      await supabase.from("deal_events").insert({
        deal_id: existing.id,
        event_type: ev.eventType,
        actor_name: ev.actorName,
        summary: ev.summary,
        event_hash: ev.eventHash,
      });
      return (await getDealByCode(code)) || updated;
    }
  }

  const local = await readLocalDeals();
  writeLocalDeals(local.map((d) => (d.code === existing.code ? updated : d)));
  return updated;
}

export async function reportMilestonePayment(
  code: string,
  milestoneId: string,
  payload: {
    actorName: string;
    paymentMethod: string;
    paymentRef: string;
    paymentNote?: string;
  }
): Promise<HandshakeDeal | null> {
  const existing = await getDealByCode(code);
  if (!existing) return null;

  const target = existing.milestones.find((m) => m.id === milestoneId);
  if (!target) return existing;

  const now = new Date().toISOString();
  const summary = `Logged ${payload.paymentMethod} payment (${payload.paymentRef.trim() || "Ref pending"}) for "${target.title}".`;
  const ev: DealEvent = {
    id: uid("ev"),
    eventType: "milestone_reported",
    actorName: payload.actorName,
    summary,
    eventHash: await computeEventHash(code, "milestone_reported", payload.actorName, summary, now),
    createdAt: now,
  };

  const updatedMilestones = existing.milestones.map((m) =>
    m.id === milestoneId
      ? {
          ...m,
          status: "paid_reported" as const,
          paymentMethod: payload.paymentMethod,
          paymentRef: payload.paymentRef.trim(),
          paymentNote: payload.paymentNote?.trim(),
          reportedBy: payload.actorName,
          reportedAt: now,
        }
      : m
  );

  const updated: HandshakeDeal = {
    ...existing,
    milestones: updatedMilestones,
    events: [...existing.events, ev],
    updatedAt: now,
  };

  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { error } = await supabase
      .from("deal_milestones")
      .update({
        status: "paid_reported",
        payment_method: payload.paymentMethod,
        payment_ref: payload.paymentRef.trim(),
        payment_note: payload.paymentNote?.trim() || null,
        reported_by: payload.actorName,
        reported_at: now,
      })
      .eq("id", milestoneId);

    if (!error) {
      await supabase.from("deal_events").insert({
        deal_id: existing.id,
        event_type: ev.eventType,
        actor_name: ev.actorName,
        summary: ev.summary,
        event_hash: ev.eventHash,
      });
      return (await getDealByCode(code)) || updated;
    }
  }

  const local = await readLocalDeals();
  writeLocalDeals(local.map((d) => (d.code === existing.code ? updated : d)));
  return updated;
}

export async function confirmMilestonePayment(
  code: string,
  milestoneId: string,
  actorName: string
): Promise<HandshakeDeal | null> {
  const existing = await getDealByCode(code);
  if (!existing) return null;

  const target = existing.milestones.find((m) => m.id === milestoneId);
  if (!target) return existing;

  const now = new Date().toISOString();
  const updatedMilestones = existing.milestones.map((m) =>
    m.id === milestoneId
      ? {
          ...m,
          status: "confirmed" as const,
          confirmedBy: actorName,
          confirmedAt: now,
        }
      : m
  );

  const allConfirmed =
    updatedMilestones.length > 0 &&
    updatedMilestones.every((m) => m.status === "confirmed");

  const confirmSummary = `Confirmed completion of "${target.title}" (${existing.currency} ${target.amount.toLocaleString()}).`;
  const newEvents: DealEvent[] = [
    {
      id: uid("ev"),
      eventType: "milestone_confirmed",
      actorName,
      summary: confirmSummary,
      eventHash: await computeEventHash(code, "milestone_confirmed", actorName, confirmSummary, now),
      createdAt: now,
    },
  ];

  if (allConfirmed && existing.status === "sealed") {
    const fullSummary = "All agreed milestones confirmed. Handshake marked Fulfilled.";
    newEvents.push({
      id: uid("ev"),
      eventType: "deal_fulfilled",
      actorName,
      summary: fullSummary,
      eventHash: await computeEventHash(code, "deal_fulfilled", actorName, fullSummary, now),
      createdAt: now,
    });
  }

  const updated: HandshakeDeal = {
    ...existing,
    status: allConfirmed && existing.status === "sealed" ? "fulfilled" : existing.status,
    milestones: updatedMilestones,
    events: [...existing.events, ...newEvents],
    updatedAt: now,
  };

  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    const { error } = await supabase
      .from("deal_milestones")
      .update({
        status: "confirmed",
        confirmed_by: actorName,
        confirmed_at: now,
      })
      .eq("id", milestoneId);

    if (!error) {
      if (updated.status === "fulfilled" && existing.status !== "fulfilled") {
        await supabase
          .from("deals")
          .update({ status: "fulfilled" })
          .eq("id", existing.id);
      }

      await supabase.from("deal_events").insert(
        newEvents.map((ev) => ({
          deal_id: existing.id,
          event_type: ev.eventType,
          actor_name: ev.actorName,
          summary: ev.summary,
          event_hash: ev.eventHash,
        }))
      );
      return (await getDealByCode(code)) || updated;
    }
  }

  const local = await readLocalDeals();
  writeLocalDeals(local.map((d) => (d.code === existing.code ? updated : d)));
  return updated;
}

export async function resetDemoDeals(): Promise<HandshakeDeal[]> {
  const seeds = await buildSeedDeals();
  writeLocalDeals(seeds);
  return seeds;
}

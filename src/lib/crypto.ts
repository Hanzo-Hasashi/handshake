import type { HandshakeDeal } from "@/types/handshake";

async function sha256Hex(message: string): Promise<string> {
  if (typeof globalThis !== "undefined" && globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(message);
    const hashBuffer = await globalThis.crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  // Fallback deterministic digest if subtle crypto is unavailable in a non-secure context
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < message.length; i++) {
    const ch = message.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part = (n: number) => (n >>> 0).toString(16).padStart(8, "0");
  return `${part(h1)}${part(h2)}${part(h1 ^ h2)}${part(h2 ^ 0x9e3779b9)}`.repeat(2);
}

export function canonicalDraftPayload(
  deal: Pick<
    HandshakeDeal,
    | "code"
    | "category"
    | "title"
    | "summary"
    | "currency"
    | "amount"
    | "dueDate"
    | "creatorName"
    | "creatorPhone"
    | "creatorRole"
    | "counterpartyName"
    | "counterpartyPhone"
    | "counterpartyRole"
    | "conditions"
  >
): string {
  return JSON.stringify({
    v: 1,
    code: deal.code,
    category: deal.category,
    title: deal.title.trim(),
    summary: deal.summary.trim(),
    currency: deal.currency,
    amount: Number(deal.amount),
    dueDate: deal.dueDate || "",
    creator: {
      name: deal.creatorName.trim(),
      phone: deal.creatorPhone.trim(),
      role: deal.creatorRole.trim(),
    },
    counterparty: {
      name: deal.counterpartyName.trim(),
      phone: deal.counterpartyPhone.trim(),
      role: deal.counterpartyRole.trim(),
    },
    conditions: deal.conditions.map((c) => c.trim()).filter(Boolean),
  });
}

export async function computeDraftHash(
  deal: Pick<
    HandshakeDeal,
    | "code"
    | "category"
    | "title"
    | "summary"
    | "currency"
    | "amount"
    | "dueDate"
    | "creatorName"
    | "creatorPhone"
    | "creatorRole"
    | "counterpartyName"
    | "counterpartyPhone"
    | "counterpartyRole"
    | "conditions"
  >
): Promise<string> {
  return sha256Hex(canonicalDraftPayload(deal));
}

export async function computeSealHash(
  deal: Pick<
    HandshakeDeal,
    | "code"
    | "category"
    | "title"
    | "summary"
    | "currency"
    | "amount"
    | "dueDate"
    | "creatorName"
    | "creatorPhone"
    | "creatorRole"
    | "counterpartyName"
    | "counterpartyPhone"
    | "counterpartyRole"
    | "conditions"
    | "creatorSignedAt"
    | "counterpartySignedAt"
    | "counterpartySignatureName"
    | "counterpartyOtpVerified"
  >
): Promise<string> {
  const draft = await computeDraftHash(deal);
  const sealEnvelope = JSON.stringify({
    v: 1,
    draftHash: draft,
    creatorSignedAt: deal.creatorSignedAt,
    counterpartySignedAt: deal.counterpartySignedAt || "",
    counterpartySignatureName: (deal.counterpartySignatureName || "").trim(),
    otpVerified: Boolean(deal.counterpartyOtpVerified),
  });
  return sha256Hex(sealEnvelope);
}

export async function computeEventHash(
  dealCode: string,
  eventType: string,
  actorName: string,
  summary: string,
  timestamp: string
): Promise<string> {
  const full = await sha256Hex(
    `${dealCode}|${eventType}|${actorName}|${summary}|${timestamp}`
  );
  return full.slice(0, 16);
}

export async function verifyDealIntegrity(deal: HandshakeDeal): Promise<{
  draftValid: boolean;
  sealValid: boolean;
  recomputedDraftHash: string;
  recomputedSealHash?: string;
}> {
  const recomputedDraftHash = await computeDraftHash(deal);
  const draftValid = recomputedDraftHash === deal.draftHash;

  if (!deal.sealHash) {
    return { draftValid, sealValid: false, recomputedDraftHash };
  }

  const recomputedSealHash = await computeSealHash(deal);
  const sealValid = draftValid && recomputedSealHash === deal.sealHash;
  return {
    draftValid,
    sealValid,
    recomputedDraftHash,
    recomputedSealHash,
  };
}

export function generateDealCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const segment = (len: number) => {
    let out = "";
    for (let i = 0; i < len; i++) {
      out += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return out;
  };
  return `HSK-${segment(4)}-${segment(4)}`;
}

export function formatShortHash(hash?: string): string {
  if (!hash) return "Pending seal";
  if (!/^[a-f0-9]{24,}$/i.test(hash)) return hash;
  return `${hash.slice(0, 10)}···${hash.slice(-8)}`;
}

# Handshake — 30-Second Proof of Agreement

**Handshake** turns everyday informal promises—friendly loans, artisan & builder deposits, freelance deliverables, installment sales, and rental deposits—into clean, mutually sealed, tamper-evident records built for **WhatsApp-first trust across Zambia and Africa**.

Built with **Next.js (App Router)**, **Vanilla CSS** (archival stationery design system), **Web Crypto SHA-256**, and **Supabase Postgres**, ready for one-click deployment on **Vercel**.

---

## Key Features

- **30-Second Split-Screen Composer (`/create`)**: Start from 6 real-world templates (*Friendly Loan, Artisan Deposit, Freelance Work, Installment Sale, Rental Deposit, Side-Hustle Split*) across 8 currencies (`ZMW`, `USD`, `KES`, `NGN`, `ZAR`, `GHS`, `BWP`, `ZWL`) with live archival deed preview and optional photo evidence attachment.
- **Interactive Accountability & Signing Room (`/deal/[code]`)**:
  - One-tap **WhatsApp Invite Share** (`wa.me`) and link copy.
  - **Counterparty Verification**: 6-digit confirmation code, typed full name, optional **handwritten touch/mouse signature canvas**, and optional **5–10s spoken voice affirmation** recorded right in the browser.
  - **Cryptographic SHA-256 Sealing**: Computes canonical draft & sealed fingerprints using the Web Crypto API, locked with Postgres immutability triggers once sealed.
  - **Milestones & Mobile Money Tracker**: Log MTN MoMo, Airtel Money, Zamtel Kwacha, M-Pesa, bank transfer, or cash references per installment, confirm receipt mutually, and send polite one-tap WhatsApp reminders.
  - **Archival Print / PDF Certificate**: Built-in `@media print` stylesheet exports a clean notary-grade PDF.
- **Public Cryptographic Verifier (`/verify`)**: Independently verify any Deal Code (`HSK-XXXX-XXXX`) or SHA-256 fingerprint bit-for-bit.
- **Personal Deals Vault (`/deals`)**: Filterable ledger with live settlement progress bars.

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Without `.env.local`, Handshake runs immediately in **Interactive Local Mode** with realistic pre-seeded Zambian & African sample deals so you can test the full draft → share → sign → seal → verify flow right away.

---

## Connect Supabase (Cloud Persistence & Immutability Triggers)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run [`supabase/migrations/0001_handshake_schema.sql`](supabase/migrations/0001_handshake_schema.sql).
   - Creates `deals`, `deal_milestones`, and `deal_events` tables.
   - Installs `enforce_sealed_deal_immutability()` and `prevent_audit_event_mutation()` database triggers so sealed terms and audit logs cannot be altered.
   - Enables Row-Level Security (RLS) policies and storage buckets (`deal-attachments`, `voice-affirmations`).
3. Copy `.env.example` to `.env.local` and add your Supabase credentials:

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

---

## Deploy to Vercel

1. Import `Hanzo-Hasashi/handshake` on [vercel.com/new](https://vercel.com/new).
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` under **Environment Variables**.
3. Click **Deploy** — Next.js App Router builds cleanly out of the box.

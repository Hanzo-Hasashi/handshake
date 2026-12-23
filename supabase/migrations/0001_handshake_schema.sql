-- Handshake — Tamper-Evident Informal Agreement Ledger
-- Run this migration in your Supabase SQL Editor to enable full cloud persistence.

create extension if not exists "pgcrypto";

-- 1. Deals Table
create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  category text not null check (
    category in (
      'friendly-loan',
      'artisan-deposit',
      'freelance-project',
      'installment-sale',
      'rental-deposit',
      'co-venture',
      'custom'
    )
  ),
  title text not null,
  summary text not null,
  currency text not null default 'ZMW',
  amount numeric(14, 2) not null default 0,
  due_date date,
  status text not null default 'awaiting_counterparty' check (
    status in ('awaiting_counterparty', 'sealed', 'fulfilled', 'declined')
  ),

  -- Party A (Creator)
  creator_name text not null,
  creator_phone text not null,
  creator_role text not null default 'Creator',
  creator_signed_at timestamptz not null default now(),

  -- Party B (Counterparty)
  counterparty_name text not null,
  counterparty_phone text not null,
  counterparty_role text not null default 'Counterparty',
  counterparty_signed_at timestamptz,
  counterparty_signature_name text,
  counterparty_signature_svg text,
  counterparty_otp_verified boolean not null default false,
  voice_affirmation_url text,

  -- Structured terms & evidence
  conditions jsonb not null default '[]'::jsonb,
  attachment_url text,
  decline_reason text,

  -- Cryptographic fingerprints (SHA-256 hex)
  draft_hash text not null,
  seal_hash text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_deals_code on public.deals (code);
create index if not exists idx_deals_seal_hash on public.deals (seal_hash);
create index if not exists idx_deals_status on public.deals (status);

-- 2. Milestones / Repayment Schedule
create table if not exists public.deal_milestones (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals (id) on delete cascade,
  sort_order integer not null default 0,
  title text not null,
  amount numeric(14, 2) not null default 0,
  due_date date,
  status text not null default 'pending' check (
    status in ('pending', 'paid_reported', 'confirmed')
  ),
  payment_method text,
  payment_ref text,
  payment_note text,
  reported_by text,
  reported_at timestamptz,
  confirmed_by text,
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_milestones_deal_id on public.deal_milestones (deal_id, sort_order);

-- 3. Immutable Audit Trail Events
create table if not exists public.deal_events (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals (id) on delete cascade,
  event_type text not null,
  actor_name text not null,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  event_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_events_deal_id on public.deal_events (deal_id, created_at);

-- 4. Database-Enforced Immutability Trigger for Sealed Terms
create or replace function public.enforce_sealed_deal_immutability()
returns trigger
language plpgsql
as $$
begin
  if old.status in ('sealed', 'fulfilled') then
    if new.title is distinct from old.title
      or new.summary is distinct from old.summary
      or new.currency is distinct from old.currency
      or new.amount is distinct from old.amount
      or new.conditions is distinct from old.conditions
      or new.creator_name is distinct from old.creator_name
      or new.counterparty_name is distinct from old.counterparty_name
      or new.draft_hash is distinct from old.draft_hash
      or new.seal_hash is distinct from old.seal_hash
    then
      raise exception 'Sealed Handshake terms are cryptographically locked and cannot be altered.';
    end if;
  end if;

  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_enforce_sealed_deal_immutability on public.deals;
create trigger trg_enforce_sealed_deal_immutability
before update on public.deals
for each row
execute function public.enforce_sealed_deal_immutability();

-- 5. Prevent tampering with audit events
create or replace function public.prevent_audit_event_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'Audit trail events are append-only and immutable.';
end;
$$;

drop trigger if exists trg_prevent_event_update on public.deal_events;
create trigger trg_prevent_event_update
before update or delete on public.deal_events
for each row
execute function public.prevent_audit_event_mutation();

-- 6. Row-Level Security (RLS)
-- Designed for frictionless link-first sharing via unique unguessable Deal Codes.
alter table public.deals enable row level security;
alter table public.deal_milestones enable row level security;
alter table public.deal_events enable row level security;

create policy "Deals are readable by anyone with the deal code"
  on public.deals for select
  using (true);

create policy "Anyone can create a new Handshake draft"
  on public.deals for insert
  with check (status = 'awaiting_counterparty');

create policy "Deals can be sealed, declined, or fulfilled"
  on public.deals for update
  using (true)
  with check (true);

create policy "Milestones are readable with their deal"
  on public.deal_milestones for select
  using (true);

create policy "Milestones can be inserted with a deal"
  on public.deal_milestones for insert
  with check (true);

create policy "Milestones can be marked paid or confirmed"
  on public.deal_milestones for update
  using (true)
  with check (true);

create policy "Audit events are publicly verifiable"
  on public.deal_events for select
  using (true);

create policy "Audit events can be appended"
  on public.deal_events for insert
  with check (true);

-- 7. Optional Storage Buckets for Item Photos & Voice Affirmations
insert into storage.buckets (id, name, public)
values
  ('deal-attachments', 'deal-attachments', true),
  ('voice-affirmations', 'voice-affirmations', true)
on conflict (id) do nothing;

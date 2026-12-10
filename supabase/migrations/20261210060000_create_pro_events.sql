-- One row per step a DJ takes toward SetLab Pro, up to opening Stripe Checkout:
-- hit the export limit → clicked an upgrade link → saw the Pro pitch → opened
-- checkout. What happens after that (trial, payment, cancellation) is read live
-- from Stripe, so it isn't copied here.
--
-- Fixed categories only (see src/lib/setdrop/pro-events.ts). Server-written via
-- the admin client. Service-role only: RLS on, no policies, like
-- converter_events and generation_events.
create table if not exists public.pro_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event text not null check (event in (
    'export_blocked', 'pro_clicked', 'pitch_viewed', 'checkout_opened'
  )),
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists pro_events_created_idx on public.pro_events (created_at);
create index if not exists pro_events_user_idx on public.pro_events (user_id);

alter table public.pro_events enable row level security;

comment on table public.pro_events is
  'Steps toward Pro, up to opening Stripe Checkout (server-written via admin client). Fixed categories only.';

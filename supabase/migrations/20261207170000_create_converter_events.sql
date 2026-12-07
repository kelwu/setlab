-- One row per step of a Serato → Rekordbox converter visit (/convert). The
-- converter runs entirely in the browser and only saves cues for DJs who
-- already have a SetLab library, so until now the database had no record that
-- anyone used it. This lets us see, per account, how far each DJ got:
-- opened → picked a folder → scanned → downloaded the Rekordbox XML.
--
-- Counts and fixed categories only (see src/lib/cues/converter-events.ts):
-- no file paths, titles or cue data. Server-written via the admin client from
-- /api/convert/event. Service-role only: RLS on, no policies, like
-- generation_events and email_suppressions.
create table if not exists public.converter_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  -- One per visit to /convert, made in the browser; groups a visit's steps.
  run_id uuid not null,
  event text not null check (event in (
    'opened', 'folder_picked', 'folder_rejected',
    'scan_started', 'scan_completed', 'scan_failed', 'downloaded'
  )),
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists converter_events_user_created_idx
  on public.converter_events (user_id, created_at);

alter table public.converter_events enable row level security;

comment on table public.converter_events is
  'Steps of each Serato→Rekordbox converter visit (server-written via admin client). Counts only, no paths or cues.';

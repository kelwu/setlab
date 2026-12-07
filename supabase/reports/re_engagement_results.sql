-- Re-engagement results: did the people we emailed come back?
-- Read-only. Run in the Supabase SQL editor (or through the MCP) any time.
-- One row per stage. "After" means after that person's first staged send, so a person
-- counts once per action even if they emailed us back several times.
--
-- Sends come from re_engagement_log (only rows with a stage). Opens, clicks and
-- unsubscribes live in Loops (workflow node metrics) and email_suppressions.

with first_send as (
  select user_id, stage, min(sent_at) as sent_at
  from public.re_engagement_log
  where stage is not null
  group by user_id, stage
),
activity as (
  select
    f.user_id,
    f.stage,
    f.sent_at,
    (select max(a.last_sign_in_at) from auth.users a where a.id = f.user_id) > f.sent_at as signed_in_after,
    exists (select 1 from public.serato_libraries l
            where l.user_id = f.user_id and l.last_synced > f.sent_at)              as imported_after,
    exists (select 1 from public.setlists s
            where s.user_id = f.user_id and s.created_at > f.sent_at)               as planned_after,
    exists (select 1 from public.exports e
            where e.user_id = f.user_id and e.created_at > f.sent_at)               as exported_after,
    exists (select 1 from public.email_suppressions x where x.user_id = f.user_id)  as suppressed
  from first_send f
)
select
  stage,
  count(*)                                       as sent,
  count(*) filter (where signed_in_after)        as signed_in_after,
  count(*) filter (where imported_after)         as imported_after,
  count(*) filter (where planned_after)          as planned_set_after,
  count(*) filter (where exported_after)         as exported_after,
  count(*) filter (where suppressed)             as suppressed,
  round(100.0 * count(*) filter (where signed_in_after) / nullif(count(*), 0), 1) as pct_signed_in
from activity
group by stage
order by case stage when 'import' then 1 when 'plan' then 2 when 'export' then 3 when 'winback' then 4 else 5 end;

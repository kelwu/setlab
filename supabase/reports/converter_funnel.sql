-- Which signups used the Serato → Rekordbox converter, and how far they got.
-- One row per account created on or after the date below (edit it), oldest
-- first. Times are Pacific. Reads converter_events, which starts filling the
-- day /api/convert/event ships, so earlier signups show "never opened".
--
-- furthest_step is the furthest point reached on any visit to /convert:
--   never opened → opened only → no Serato folder → picked folder
--   → scan didn't finish → scanned → downloaded XML
with steps as (
  select
    user_id,
    max(case event
      when 'opened'          then 1
      when 'folder_rejected' then 2
      when 'folder_picked'   then 3
      when 'scan_started'    then 4
      when 'scan_failed'     then 4
      when 'scan_completed'  then 5
      when 'downloaded'      then 6
    end) as furthest,
    count(distinct run_id)                                     as visits,
    bool_or(event = 'opened' and (props->>'mobile')::boolean)  as on_mobile,
    max((props->>'tracks')::int) filter (where event = 'downloaded') as tracks_converted
  from public.converter_events
  group by user_id
)
select
  (u.created_at at time zone 'America/Los_Angeles')::timestamp(0) as signed_up_pt,
  u.first_touch->>'landing_path'                                   as landing,
  case s.furthest
    when 1 then 'opened only'
    when 2 then 'no Serato folder'
    when 3 then 'picked folder'
    when 4 then 'scan didn''t finish'
    when 5 then 'scanned'
    when 6 then 'downloaded XML'
    else 'never opened'
  end                                                              as furthest_step,
  coalesce(s.visits, 0)                                            as visits,
  s.on_mobile,
  s.tracks_converted,
  exists (select 1 from public.serato_libraries l where l.user_id = u.id) as uploaded_library
from public.users u
left join steps s on s.user_id = u.id
where u.created_at >= timestamptz '2026-12-08 00:00 America/Los_Angeles'
order by u.created_at;

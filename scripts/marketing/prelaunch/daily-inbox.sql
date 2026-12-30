-- Prelaunch only. No cron, publishing, worker credentials or permission changes.
create table emvi_control.daily_pairs (
  day date primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  batch uuid unique not null default gen_random_uuid(),
  drafts jsonb not null check(jsonb_typeof(drafts)='array' and jsonb_array_length(drafts)=2)
);
alter table emvi_control.daily_pairs enable row level security;
revoke all on emvi_control.daily_pairs from public,anon,authenticated,service_role;

-- Database operator only. Read no user records or credentials into the scheduled task.
create function emvi_control.daily_gate() returns jsonb language sql security invoker set search_path='' as $$
  select jsonb_build_object('day',d.today,'epoch',p.epoch,'recent',
    (select coalesce(jsonb_agg(x->>'topic'),'[]'::jsonb) from emvi_control.daily_pairs q,
       lateral jsonb_array_elements(q.drafts) x where q.owner_id=p.founder and q.day>=d.today-7))
  from emvi_control.policy p cross join
    (select (clock_timestamp() at time zone 'America/Los_Angeles')::date today) d
  where p.singleton and not p.paused and p.permissions @> array['daily','research','write','review']
    and p.founder is not null and exists(select 1 from auth.mfa_factors where user_id=p.founder and status='verified' and factor_type='totp')
    and not exists(select from emvi_control.daily_pairs where day=d.today)
$$;
revoke all on function emvi_control.daily_gate() from public,anon,authenticated,service_role;

create function emvi_control.deposit_pair(expected uuid, campaign_day date, pair jsonb)
returns boolean language plpgsql security invoker set search_path='' as $$
declare
  gate jsonb;
  owner_uid uuid;
  row_data jsonb;
  k text;
begin
  select founder into strict owner_uid from emvi_control.policy where singleton for update;
  gate:=emvi_control.daily_gate();
  if gate is null or expected is distinct from (gate->>'epoch')::uuid
    or campaign_day is distinct from (gate->>'day')::date then return false; end if;
  if jsonb_typeof(pair) is distinct from 'array' or jsonb_array_length(pair)<>2
    or octet_length(pair::text)>12000 then return false; end if;
  for row_data in select value from jsonb_array_elements(pair) loop
    if jsonb_typeof(row_data) is distinct from 'object' or
       row_data - array['topic','en','vi','fact','source','shot'] <> '{}'::jsonb then return false; end if;
    foreach k in array array['topic','en','vi','fact','source','shot'] loop
      if jsonb_typeof(row_data->k) is distinct from 'string' or
        length(btrim(row_data->>k)) not between 3 and 350 or
        row_data->>k ~ '[<>[:cntrl:]]' then return false; end if;
    end loop;
    if row_data->>'source' !~ '^https://(www\.)?(bls\.gov|onetonline\.org|osha\.gov|cdc\.gov)/[A-Za-z0-9._~/-]+$'
      or row_data->>'vi' !~ '[À-ỹ]' then return false; end if;
    foreach k in array array['en','vi'] loop
      if length(row_data->>k)<20 or row_data->>k ~* '([0-9@]|https?:|www\.|\.com|guaranteed|bảo đảm)' then return false; end if;
      if exists(select from emvi_control.daily_pairs q, lateral jsonb_array_elements(q.drafts) x
        where q.day>=campaign_day-30 and lower(btrim(x->>k))=lower(btrim(row_data->>k))) then return false; end if;
    end loop;
  end loop;
  foreach k in array array['topic','en','vi'] loop
    if lower(btrim(pair->0->>k))=lower(btrim(pair->1->>k)) then return false; end if;
  end loop;
  insert into emvi_control.daily_pairs(day,owner_id,drafts) values(campaign_day,owner_uid,pair)
    on conflict do nothing;
  if not found then return false; end if;
  insert into emvi_control.events(action,outcome,subject) values('draft_pair','ok',campaign_day::text);
  return true;
end $$;
revoke all on function emvi_control.deposit_pair(uuid,date,jsonb) from public,anon,authenticated,service_role;

create function emvi_control.daily_inbox() returns jsonb language plpgsql security definer set search_path='' as $$
begin
  perform emvi_control.marketing_control('status');
  return (select coalesce(jsonb_agg(x order by x.day desc),'[]'::jsonb) from
    (select day,batch,drafts from emvi_control.daily_pairs where owner_id=auth.uid() order by day desc limit 7) x);
end $$;
revoke all on function emvi_control.daily_inbox() from public,anon,authenticated;
grant execute on function emvi_control.daily_inbox() to authenticated;
create function public.marketing_daily_inbox() returns jsonb language sql security invoker set search_path='' as $$
  select emvi_control.daily_inbox()
$$;
revoke all on function public.marketing_daily_inbox() from public,anon,authenticated;
grant execute on function public.marketing_daily_inbox() to authenticated;

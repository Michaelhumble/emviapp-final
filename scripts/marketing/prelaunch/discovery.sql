-- EmviApp Prelaunch only. Private research, no publication path.
do $$begin
 if to_regclass('public.jobs') is not null or to_regclass('emvi_control.daily_pairs') is null then raise exception 'Wrong project'; end if;
end$$;
create table emvi_control.discovery_runs(
 owner_id uuid not null, day date not null, checked_at timestamptz not null default now(),
 added integer not null default 0, primary key(owner_id,day));
create table emvi_control.discovery_leads(
 id uuid primary key default gen_random_uuid(), owner_id uuid not null, day date not null,
 business text not null, city text not null, role_name text not null, source_url text not null,
 posted date, decision text not null default 'review' check(decision in ('review','saved','dismissed')),
 foreign key(owner_id,day) references emvi_control.discovery_runs(owner_id,day));
alter table emvi_control.discovery_runs enable row level security;
alter table emvi_control.discovery_leads enable row level security;
revoke all on emvi_control.discovery_runs,emvi_control.discovery_leads from public,anon,authenticated,service_role;

create function emvi_control.discovery_gate() returns jsonb language sql security invoker set search_path='' as $$
 select jsonb_build_object('epoch',p.epoch,'day',d.today)
 from emvi_control.policy p cross join (select (clock_timestamp() at time zone 'America/Los_Angeles')::date today) d
 where p.singleton and not p.paused and p.permissions @> array['daily','research','review']
 and exists(select from auth.mfa_factors where user_id=p.founder and factor_type='totp' and status='verified')
 and not exists(select from emvi_control.discovery_runs r where r.owner_id=p.founder and r.day=d.today)
$$;
revoke all on function emvi_control.discovery_gate() from public,anon,authenticated,service_role;

create function emvi_control.discovery_deposit(expected uuid, run_day date, batch jsonb)
returns integer language plpgsql security invoker set search_path='' as $$
declare who uuid; gate jsonb; item jsonb; field text; n integer:=0; stamp date;
begin
 select founder into strict who from emvi_control.policy where singleton for update;
 gate:=emvi_control.discovery_gate();
 if gate is null or expected is distinct from (gate->>'epoch')::uuid or run_day is distinct from (gate->>'day')::date then return -1; end if;
 if jsonb_typeof(batch) is distinct from 'array' or jsonb_array_length(batch)>8 or octet_length(batch::text)>12000 then raise exception 'Invalid batch'; end if;
 insert into emvi_control.discovery_runs(owner_id,day) values(who,run_day);
 for item in select value from jsonb_array_elements(batch) loop
  if jsonb_typeof(item)<>'object' or item-array['business','city','role','url','posted']<>'{}'::jsonb then raise exception 'Invalid fields'; end if;
  foreach field in array array['business','city','role','url'] loop
   if jsonb_typeof(item->field) is distinct from 'string' or length(trim(item->>field)) not between 2 and (case when field='url' then 450 else 100 end)
    or item->>field ~ '[<>@[:cntrl:]]' or (field<>'url' and item->>field ~* '(https?:|www\.|[0-9]{5})') then raise exception 'Invalid field'; end if;
  end loop;
  if item->>'url' !~ '^https://([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,24}/[a-zA-Z0-9._~/%+-]*$' or item->>'role' !~* '(nail|manicur|pedicur)' then raise exception 'Invalid role or URL'; end if;
  if item->>'posted' is not null and item->>'posted' !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then raise exception 'Invalid date'; end if;
  stamp:=(item->>'posted')::date;
  if stamp>run_day or stamp<run_day-29 then continue; end if;
  if exists(select from emvi_control.discovery_leads l where l.owner_id=who and
    (l.day>run_day-30 or l.decision='dismissed') and
    (lower(rtrim(l.source_url,'/'))=lower(rtrim(item->>'url','/')) or
     regexp_replace(lower(l.business||'|'||l.city),'[^[:alnum:]|]','','g')=
     regexp_replace(lower((item->>'business')||'|'||(item->>'city')),'[^[:alnum:]|]','','g'))) then continue; end if;
  insert into emvi_control.discovery_leads(owner_id,day,business,city,role_name,source_url,posted)
   values(who,run_day,trim(item->>'business'),trim(item->>'city'),trim(item->>'role'),item->>'url',stamp);
  n:=n+1;
 end loop;
 update emvi_control.discovery_runs set added=n where owner_id=who and day=run_day;
 return n;
end$$;
revoke all on function emvi_control.discovery_deposit(uuid,date,jsonb) from public,anon,authenticated,service_role;

create function emvi_control.discovery_review(expected uuid, chosen uuid, choice text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare today date:=(now() at time zone 'America/Los_Angeles')::date;
begin
 perform emvi_control.marketing_control('status');
 if not exists(select from emvi_control.policy where singleton and founder=auth.uid() and epoch=expected and not paused and permissions @> array['research','review']) then raise exception 'Locked'; end if;
 if chosen is not null then
  if choice is null or choice not in ('saved','dismissed','review') then raise exception 'Unknown decision'; end if;
  update emvi_control.discovery_leads set decision=choice where id=chosen and owner_id=auth.uid() and coalesce(posted,day)>today-30;
  if not found then raise exception 'Unavailable'; end if;
 end if;
 return jsonb_build_object('last',(select jsonb_build_object('day',day,'added',added) from emvi_control.discovery_runs where owner_id=auth.uid() order by day desc limit 1),
 'leads',(select coalesce(jsonb_agg(x order by x.day desc,x.business),'[]'::jsonb) from
 (select id,day,business,city,role_name,source_url,posted,decision from emvi_control.discovery_leads where owner_id=auth.uid() and coalesce(posted,day)>today-30) x));
end$$;
revoke all on function emvi_control.discovery_review(uuid,uuid,text) from public,anon,authenticated,service_role;
grant execute on function emvi_control.discovery_review(uuid,uuid,text) to authenticated;
create function public.emvi_discovery(expected uuid,chosen uuid default null,choice text default null) returns jsonb language sql security invoker set search_path='' as $$
 select emvi_control.discovery_review($1,$2,$3)
$$;
revoke all on function public.emvi_discovery(uuid,uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.emvi_discovery(uuid,uuid,text) to authenticated;

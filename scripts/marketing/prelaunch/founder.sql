-- Prelaunch only. Never apply to the main website. User UUID set by DB owner after verification.
do $$begin
  if to_regclass('public."Signups"') is null or to_regclass('public.jobs') is not null then
    raise exception 'Unexpected environment';
  end if;
end $$;
create schema emvi_control;
revoke all on schema emvi_control from public, anon, authenticated;
create table emvi_control.policy (
  singleton boolean primary key default true check(singleton),
  founder uuid references auth.users(id) on delete set null,
  paused boolean not null default true,
  epoch uuid not null default gen_random_uuid(),
  permissions text[] not null default '{}',
  worker_key uuid,
  run_day date,
  lease uuid,
  released boolean not null default false
);
insert into emvi_control.policy(singleton) values(true);
-- No automatic enrollment, including on first login.
alter table emvi_control.policy enable row level security;
create table emvi_control.events (
  seq bigint generated always as identity primary key,
  happened timestamptz not null default clock_timestamp(),
  actor uuid, action text not null, outcome text not null, subject text
);
create table emvi_control.receipts (
  creative text primary key,
  receipt uuid not null default gen_random_uuid(),
  epoch uuid not null,
  fingerprint text not null,
  valid_until timestamptz not null default (now()+interval '24 hours')
);
revoke all on all tables in schema emvi_control from public, anon, authenticated;

create function emvi_control.marketing_control(
  op text, expected uuid default null, capability text default null,
  creative_id text default null, digest_hex text default null, approval_id uuid default null
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  actor_id uuid := auth.uid();
  p emvi_control.policy%rowtype;
  decision text := 'denied';
  token uuid;
  history jsonb;
  target text;
  allowed constant text[] := array['research','write','render','review','export','daily'];
begin
  if actor_id is null or (auth.jwt()->>'aal') is distinct from 'aal2' or not exists(select 1 from auth.users where id=actor_id and (email_confirmed_at is not null or phone_confirmed_at is not null)) then
    raise exception 'Administrator required' using errcode='42501';
  end if;
  select * into strict p from emvi_control.policy where singleton for update;
  if p.founder is distinct from actor_id then
    raise exception 'Founder access required' using errcode='42501';
  end if;
  if op is null or op not in ('status','pause','resume','enable','disable','check','approve','export','revoke') then
    raise exception 'Unknown operation';
  end if;
  if op in ('enable','disable','check') then
    if capability is null or not(capability=any(allowed)) then raise exception 'Invalid capability'; end if;
    target := capability;
  elsif op in ('approve','export','revoke') then
    if creative_id is null or creative_id !~ '^(o(0[1-9]|1[0-9])|t(0[1-9]|1[01])|s[ot][a-f0-9]{16}|j[a-f0-9-]{36})$' then
      raise exception 'Invalid creative';
    end if;
    target := creative_id;
  end if;
  if op='status' then
    decision:='ok';
  elsif op='pause' then
    -- A stale client can always stop work. Never allow a stale resume.
    update emvi_control.policy set paused=true,epoch=gen_random_uuid(),lease=null where singleton returning * into p;
    decision:='ok';
  elsif op='revoke' then
    delete from emvi_control.receipts where creative=creative_id;
    decision:='ok';
  elsif expected=p.epoch then
    if op='resume' or op in ('enable','disable') then
      update emvi_control.policy set
        paused=case when op='resume' then false else paused end,
        permissions=case when op='enable' then array_append(array_remove(permissions,capability),capability)
                         when op='disable' then array_remove(permissions,capability) else permissions end,
        epoch=gen_random_uuid(),lease=null where singleton returning * into p;
      decision:='ok';
    elsif not p.paused then
      if op='check' and capability=any(p.permissions) and capability<>'daily' then
        decision:='ok';
      elsif digest_hex ~ '^[0-9a-f]{64}$' and 'review'=any(p.permissions) then
        if op='approve' then
          delete from emvi_control.receipts where creative=creative_id;
          insert into emvi_control.receipts(creative,epoch,fingerprint)
          values(creative_id,p.epoch,digest_hex) returning receipt into token;
          decision:='ok';
        elsif op='export' and 'export'=any(p.permissions) and exists(
          select 1 from emvi_control.receipts where creative=creative_id and epoch=p.epoch
            and receipt=approval_id and fingerprint=digest_hex and valid_until>clock_timestamp()
        ) then decision:='ok';
        end if;
      end if;
    end if;
  end if;
  if op<>'status' then
    insert into emvi_control.events(actor,action,outcome,subject) values(actor_id,op,decision,target);
  end if;
  select coalesce(jsonb_agg(e order by e.seq desc),'[]'::jsonb) into history from
    (select seq,happened,action,outcome,subject from emvi_control.events order by seq desc limit 20) e;
  return jsonb_build_object('ok',decision='ok','epoch',p.epoch,'paused',p.paused,
    'permissions',p.permissions,'receipt',token,'events',history,
    'active',coalesce((select jsonb_agg(creative order by creative)
      from emvi_control.receipts where epoch=p.epoch and valid_until>clock_timestamp()),'[]'::jsonb));
end $$;
revoke all on function emvi_control.marketing_control(text,uuid,text,text,text,uuid) from public, anon, authenticated;
grant execute on function emvi_control.marketing_control(text,uuid,text,text,text,uuid) to authenticated;

-- Worker can only claim one daily rendering slot, recheck it or finish it.
create function emvi_control.marketing_worker(op text, worker_token uuid, run_token uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  p emvi_control.policy%rowtype;
  pacific date := (clock_timestamp() at time zone 'America/Los_Angeles')::date;
  ok boolean:=false;
begin
  if worker_token is null or op is null or op not in ('claim','checkpoint','finish') then
    raise exception 'Invalid request';
  end if;
  select * into p from emvi_control.policy where singleton and worker_key=worker_token for update;
  if not found then raise exception 'Forbidden' using errcode='42501'; end if;
  if not p.paused and 'daily'=any(p.permissions) and 'render'=any(p.permissions)
     and p.founder is not null and exists(select 1 from auth.users where id=p.founder and (email_confirmed_at is not null or phone_confirmed_at is not null)) then
    if op='claim' and (p.run_day is null or p.run_day<pacific) then
      update emvi_control.policy set run_day=pacific,lease=gen_random_uuid(),released=false where singleton returning * into p;
      ok:=true;
    elsif op in ('checkpoint','finish') and p.run_day=pacific and p.lease=run_token and not p.released then
      if op='finish' then
        update emvi_control.policy set released=true,lease=null where singleton;
      end if;
      ok:=true;
    end if;
  end if;
  insert into emvi_control.events(action,outcome,subject)
    values(op,case when ok then 'ok' else 'denied' end,'daily');
  return jsonb_build_object('ok',ok,'day',pacific,'lease',case when ok and op='claim' then p.lease end);
end $$;
revoke all on function emvi_control.marketing_worker(text,uuid,uuid) from public,anon,authenticated;
grant execute on function emvi_control.marketing_worker(text,uuid,uuid) to anon;
alter table emvi_control.events enable row level security;
alter table emvi_control.receipts enable row level security;
revoke all on all tables in schema emvi_control from service_role;
grant usage on schema emvi_control to authenticated,anon;

create function public.marketing_control(
  op text, expected uuid default null, capability text default null,
  creative_id text default null, digest_hex text default null, approval_id uuid default null
) returns jsonb language sql security invoker set search_path='' as $$
  select emvi_control.marketing_control($1,$2,$3,$4,$5,$6)
$$;
revoke all on function public.marketing_control(text,uuid,text,text,text,uuid) from public,anon,authenticated;
grant execute on function public.marketing_control(text,uuid,text,text,text,uuid) to authenticated;

create function public.marketing_worker(op text, worker_token uuid, run_token uuid default null)
returns jsonb language sql security invoker set search_path='' as $$
  select emvi_control.marketing_worker($1,$2,$3)
$$;
revoke all on function public.marketing_worker(text,uuid,uuid) from public,anon,authenticated;
grant execute on function public.marketing_worker(text,uuid,uuid) to anon;

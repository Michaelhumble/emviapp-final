-- Candidate, Prelaunch only. No provider credentials, outgoing calls, texts or public writes.
-- Apply and validate in a dedicated test transaction before installing.
do $$begin
 if to_regclass('public.jobs') is not null or to_regclass('emvi_control.owner_invites') is null
    or to_regprocedure('public.emvi_callback_reply(text,text,text)') is null then
   raise exception 'Wrong project or missing prerequisites';
 end if;
end$$;

create table emvi_control.sales_pilot_requests(
 id uuid primary key default gen_random_uuid(),
 lead uuid not null references emvi_control.owner_invites(lead) on delete cascade,
 issuer uuid not null,
 epoch uuid not null,
 fingerprint bytea not null unique,
 language text not null check(language in ('en','vi')),
 consent_version text not null check(consent_version='sales-ai-pilot-v1'),
 requested_at timestamptz not null default clock_timestamp(),
 state text not null default 'requested' check(state in ('requested','approved','closed')),
 approved_at timestamptz,
 closed_at timestamptz,
 check(state<>'approved' or approved_at is not null)
);
alter table emvi_control.sales_pilot_requests enable row level security;
revoke all on emvi_control.sales_pilot_requests from public,anon,authenticated,service_role;

create function emvi_control.sales_owner(ticket text,operation text,lang text,consent_version text,agreed boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare info jsonb; i emvi_control.owner_invites; r emvi_control.sales_pilot_requests;
begin
 if ticket is null or ticket !~ '^[0-9a-f]{64}$' or operation is null or operation not in ('read','request','withdraw') then return null;end if;
 -- Existing owner link gate locks the policy and the invitation, checks expiry, epoch,
 -- saved lead, and current founder permissions. Never treat a discovery lead as consent.
 info:=emvi_control.owner_reply(ticket,'read','{}');
 if info is null then return null;end if;
 select * into strict i from emvi_control.owner_invites where fingerprint=sha256(convert_to(ticket,'UTF8'));
 select * into r from emvi_control.sales_pilot_requests p where p.fingerprint=i.fingerprint for update;
 if operation='request' then
  if agreed is not true or lang is null or lang not in ('en','vi') or consent_version is distinct from 'sales-ai-pilot-v1'
    or i.callback_state='requested' then return null;end if;
  if r.id is null then
   insert into emvi_control.sales_pilot_requests(lead,issuer,epoch,fingerprint,language,consent_version)
   values(i.lead,i.issuer,i.epoch,i.fingerprint,lang,consent_version) returning * into r;
  elsif r.state='closed' then return null;end if;
 elsif operation='withdraw' then
  if r.id is null then return null;end if;
  update emvi_control.sales_pilot_requests set state='closed',closed_at=coalesce(closed_at,clock_timestamp())
   where id=r.id returning * into r;
 end if;
 return jsonb_build_object('state',coalesce(r.state,case when i.callback_state='requested' then 'closed' else 'available' end));
end$$;
revoke all on function emvi_control.sales_owner(text,text,text,text,boolean) from public,anon,authenticated,service_role;
grant execute on function emvi_control.sales_owner(text,text,text,text,boolean) to anon;
create function public.emvi_sales_owner(ticket text,operation text,lang text,consent_version text,agreed boolean)
returns jsonb language sql security invoker set search_path='' as $$
 select emvi_control.sales_owner($1,$2,$3,$4,$5)
$$;
revoke all on function public.emvi_sales_owner(text,text,text,text,boolean) from public,anon,authenticated,service_role;
grant execute on function public.emvi_sales_owner(text,text,text,text,boolean) to anon;

create function emvi_control.sales_pilot(expected uuid,request_id uuid,operation text,verified boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare t timestamptz; used integer; requests jsonb;
begin
 -- Uses existing MFA founder gate; status locks the singleton policy for update.
 perform emvi_control.invite_desk(expected,null,'list',false);
 if not exists(select from emvi_control.policy where singleton and founder=auth.uid() and epoch=expected and not paused
  and permissions @> array['research','review']) then raise exception 'Locked';end if;
 t:=clock_timestamp();
 -- Global cap for this five-slot test, even after stop/restart or closing a selected request.
 select count(*) into used from emvi_control.sales_pilot_requests where issuer=auth.uid() and approved_at is not null;
 if operation='approve' then
  if used>=5 or verified is not true or request_id is null then raise exception 'Selection unavailable';end if;
  update emvi_control.sales_pilot_requests p set state='approved',approved_at=t
  where p.id=request_id and p.state='requested' and p.issuer=auth.uid() and p.epoch=expected and exists(
    select from emvi_control.owner_invites i join emvi_control.discovery_leads l on l.id=i.lead
    where i.lead=p.lead and i.fingerprint=p.fingerprint and i.issuer=p.issuer and i.epoch=p.epoch
      and i.stage='waiting' and i.valid_until>t and i.callback_state is distinct from 'requested'
      and l.owner_id=p.issuer and l.decision='saved' and coalesce(l.posted,l.day)>(t at time zone 'America/Los_Angeles')::date-30
  );
  if not found then raise exception 'Request is no longer eligible';end if;
  used:=used+1;
 elsif operation='close' then
  update emvi_control.sales_pilot_requests p set state='closed',closed_at=coalesce(closed_at,t)
  where p.id=request_id and p.issuer=auth.uid() and p.epoch=expected and p.state in ('requested','approved');
  if not found then raise exception 'Request unavailable';end if;
 elsif operation is distinct from 'list' or request_id is not null then raise exception 'Invalid operation';end if;

 select coalesce(jsonb_agg(jsonb_build_object('id',p.id,'lead',p.lead,'state',p.state,'language',p.language,
    'version',p.consent_version,'until',least(i.valid_until,(coalesce(l.posted,l.day)+30)::timestamp at time zone 'America/Los_Angeles'))
    order by p.requested_at),'[]'::jsonb) into requests
 from emvi_control.sales_pilot_requests p join emvi_control.owner_invites i on i.lead=p.lead
 join emvi_control.discovery_leads l on l.id=p.lead
 where p.issuer=auth.uid() and p.epoch=expected and p.fingerprint=i.fingerprint and i.issuer=p.issuer and i.epoch=p.epoch
  and p.state in ('requested','approved') and i.stage='waiting' and i.callback_state is distinct from 'requested'
  and i.valid_until>t and l.owner_id=p.issuer and l.decision='saved'
  and coalesce(l.posted,l.day)>(t at time zone 'America/Los_Angeles')::date-30;
 return jsonb_build_object('requests',requests,'used',used);
end$$;
revoke all on function emvi_control.sales_pilot(uuid,uuid,text,boolean) from public,anon,authenticated,service_role;
grant execute on function emvi_control.sales_pilot(uuid,uuid,text,boolean) to authenticated;
create function public.emvi_sales_pilot(expected uuid,request_id uuid,operation text,verified boolean)
returns jsonb language sql security invoker set search_path='' as $$
 select emvi_control.sales_pilot($1,$2,$3,$4)
$$;
revoke all on function public.emvi_sales_pilot(uuid,uuid,text,boolean) from public,anon,authenticated,service_role;
grant execute on function public.emvi_sales_pilot(uuid,uuid,text,boolean) to authenticated;

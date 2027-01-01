-- Candidate only. Existing phone drafts stay private; no transport or publication.
do $$begin
 if to_regclass('public.jobs') is not null or to_regclass('emvi_control.phone_jobs') is null then raise exception 'Wrong project';end if;
end$$;
create table emvi_control.phone_handoffs(
 job uuid primary key references emvi_control.phone_jobs(id) on delete cascade,
 issuer uuid not null,epoch uuid not null,fingerprint bytea unique,
 expires timestamptz not null,state text not null check(state in ('waiting','confirmed','declined','closed')),
 result jsonb,answered timestamptz
);
alter table emvi_control.phone_handoffs enable row level security;
revoke all on emvi_control.phone_handoffs from public,anon,authenticated,service_role;

create function emvi_control.phone_handoff(expected uuid,chosen uuid,operation text,verified boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare secret text; h emvi_control.phone_handoffs; t timestamptz;
begin
 perform emvi_control.marketing_control('status');
 if not exists(select from emvi_control.policy where singleton and founder=auth.uid() and epoch=expected and not paused
 and permissions @> array['write','review']) then raise exception 'Locked';end if;
 t:=clock_timestamp();
 if chosen is null or not exists(select from emvi_control.phone_jobs where id=chosen and owner_id=auth.uid()
   and state='reviewed' and submitted>t-interval '7 days') then raise exception 'Reviewed recent draft required';end if;
 if operation='issue' then
  if verified is not true then raise exception 'Recipient verification required';end if;
  secret:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
  insert into emvi_control.phone_handoffs as prior(job,issuer,epoch,fingerprint,expires,state)
   values(chosen,auth.uid(),expected,sha256(convert_to(secret,'UTF8')),t+interval '24 hours','waiting')
  on conflict(job) do update set epoch=excluded.epoch,fingerprint=excluded.fingerprint,expires=excluded.expires,state='waiting'
    where prior.issuer=auth.uid() and prior.state='waiting';
  if not found then raise exception 'Closed or answered';end if;
 elsif operation='close' then
  update emvi_control.phone_handoffs set state='closed',fingerprint=null where job=chosen and issuer=auth.uid() and state='waiting';
 elsif operation is distinct from 'read' then raise exception 'Unknown operation';end if;
 select * into h from emvi_control.phone_handoffs where job=chosen and issuer=auth.uid();
 return jsonb_build_object('state',case when h.state='waiting' and (h.epoch<>expected or h.expires<=t) then 'expired' else coalesce(h.state,'none') end,
 'token',secret,'expires',h.expires,'result',h.result);
end$$;
revoke all on function emvi_control.phone_handoff(uuid,uuid,text,boolean) from public,anon,authenticated,service_role;
grant execute on function emvi_control.phone_handoff(uuid,uuid,text,boolean) to authenticated;
create function public.emvi_phone_handoff(expected uuid,chosen uuid,operation text,verified boolean) returns jsonb
language sql security invoker set search_path='' as $$select emvi_control.phone_handoff($1,$2,$3,$4)$$;
revoke all on function public.emvi_phone_handoff(uuid,uuid,text,boolean) from public,anon,authenticated,service_role;
grant execute on function public.emvi_phone_handoff(uuid,uuid,text,boolean) to authenticated;

create function emvi_control.phone_owner_review(ticket text,kind text,details jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare h emvi_control.phone_handoffs; j emvi_control.phone_jobs; fp bytea; t timestamptz; k text;
begin
 if ticket is null or ticket !~ '^[a-f0-9]{64}$' then return null;end if;
 fp:=sha256(convert_to(ticket,'UTF8'));
 if not exists(select from emvi_control.phone_handoffs where fingerprint=fp) then return null;end if;
 perform 1 from emvi_control.policy where singleton and not paused and permissions @> array['write','review'] for share;
 if not found then return null;end if;
 select a.* into h from emvi_control.phone_handoffs a join emvi_control.policy p on p.founder=a.issuer and p.epoch=a.epoch
 where a.fingerprint=fp and a.state='waiting' for update of a;
 t:=clock_timestamp();
 if not found or h.expires<=t then return null;end if;
 select * into j from emvi_control.phone_jobs where id=h.job and owner_id=h.issuer and state='reviewed'
  and submitted>t-interval '7 days';
 if not found then return null;end if;
 if kind='read' then return jsonb_build_object('business',j.draft->>'salon','city',j.draft->>'city',
 'role',j.draft->>'role','schedule',j.draft->>'schedule','pay',j.draft->>'pay','note',j.draft->>'note');
 elsif kind='decline' then
  update emvi_control.phone_handoffs set fingerprint=null,state='declined',answered=t where job=h.job;
  return jsonb_build_object('stage','declined');
 elsif kind is distinct from 'confirm' or jsonb_typeof(details) is distinct from 'object' or octet_length(details::text)>2500
  or details-array['city','role','schedule','pay','note','consent']<>'{}'::jsonb or details->'consent' is distinct from 'true'::jsonb then return null;end if;
 foreach k in array array['city','role','schedule','pay','note'] loop
  if jsonb_typeof(details->k) is distinct from 'string' or length(details->>k)>(case when k='note' then 260 else 80 end)
   or (k in ('city','role') and length(trim(details->>k))<2)
   or details->>k ~* '([<>@[:cntrl:]]|https?:|www\.|([0-9][ .()+-]*){10})' then return null;end if;
 end loop;
 if details->>'schedule' not in ('full','part','both','flex') then return null;end if;
 update emvi_control.phone_handoffs set fingerprint=null,state='confirmed',answered=t,result=details
 where job=h.job;
 return jsonb_build_object('stage','active');
end$$;
revoke all on function emvi_control.phone_owner_review(text,text,jsonb) from public,anon,authenticated,service_role;
grant execute on function emvi_control.phone_owner_review(text,text,jsonb) to anon;
create function public.emvi_phone_owner_review(ticket text,kind text,details jsonb) returns jsonb
language sql security invoker set search_path='' as $$select emvi_control.phone_owner_review($1,$2,$3)$$;
revoke all on function public.emvi_phone_owner_review(text,text,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.emvi_phone_owner_review(text,text,jsonb) to anon;

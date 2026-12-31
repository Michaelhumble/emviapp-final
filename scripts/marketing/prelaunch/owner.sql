-- Preview database only. No public listing writes or messaging.
do $$begin
 if to_regclass('public.jobs') is not null or to_regclass('emvi_control.discovery_leads') is null then raise exception 'Wrong project'; end if;
end$$;
create table emvi_control.owner_invites(
 lead uuid primary key references emvi_control.discovery_leads(id) on delete cascade,
 issuer uuid not null, epoch uuid not null, fingerprint bytea unique,
 issued timestamptz not null default now(), valid_until timestamptz not null,
 stage text not null check(stage in ('waiting','declined','active','closed','revoked')),
 answered timestamptz, listing jsonb, ends timestamptz,
 check(stage<>'active' or (answered is not null and listing is not null and ends is not null))
);
alter table emvi_control.owner_invites enable row level security;
revoke all on emvi_control.owner_invites from public,anon,authenticated,service_role;
create function emvi_control.withdraw_invite() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.decision<>'saved' then
  update emvi_control.owner_invites set fingerprint=null,stage=case when stage='active' then 'closed' else 'revoked' end
    where lead=new.id and stage in ('waiting','active');
 end if;
 return new;
end$$;
revoke all on function emvi_control.withdraw_invite() from public,anon,authenticated,service_role;
create trigger withdraw_invite after update of decision on emvi_control.discovery_leads for each row execute function emvi_control.withdraw_invite();

create function emvi_control.invite_desk(expected uuid,chosen uuid,action_name text,verified boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare today date:=(now() at time zone 'America/Los_Angeles')::date; secret text; result jsonb;
begin
 perform emvi_control.marketing_control('status');
 if not exists(select from emvi_control.policy where singleton and founder=auth.uid() and epoch=expected and not paused and permissions @> array['research','review']) then raise exception 'Locked'; end if;
 if action_name='issue' then
  if verified is not true or not exists(select from emvi_control.discovery_leads where id=chosen and owner_id=auth.uid() and decision='saved' and coalesce(posted,day)>today-30) then raise exception 'Review required'; end if;
  secret:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-','');
  insert into emvi_control.owner_invites as inv(lead,issuer,epoch,fingerprint,valid_until,stage)
   values(chosen,auth.uid(),expected,sha256(convert_to(secret,'UTF8')),now()+interval '72 hours','waiting')
   on conflict(lead) do update set epoch=expected,issued=now(),fingerprint=excluded.fingerprint,valid_until=excluded.valid_until,stage='waiting'
    where inv.issuer=auth.uid() and inv.stage in ('waiting','revoked');
  if not found then raise exception 'Already answered'; end if;
 elsif action_name='withdraw' then
  update emvi_control.owner_invites set fingerprint=null,stage=case when stage='active' then 'closed' else 'revoked' end
   where lead=chosen and issuer=auth.uid() and stage in ('waiting','active');
  if not found then raise exception 'Unavailable'; end if;
 elsif action_name is distinct from 'list' then raise exception 'Unknown operation'; end if;
 select coalesce(jsonb_object_agg(lead,jsonb_build_object('stage',case
  when stage='waiting' and (valid_until<=now() or epoch<>expected) then 'expired'
  when stage='active' and ends<=now() then 'expired listing' else stage end,
  'until',coalesce(ends,valid_until),'listing',listing,'answered',answered)),'{}'::jsonb)
 into result from emvi_control.owner_invites where issuer=auth.uid();
 return jsonb_build_object('items',result,'token',secret);
end$$;
revoke all on function emvi_control.invite_desk(uuid,uuid,text,boolean) from public,anon,authenticated,service_role;
grant execute on function emvi_control.invite_desk(uuid,uuid,text,boolean) to authenticated;
create function public.emvi_invites(expected uuid,chosen uuid,action_name text,verified boolean) returns jsonb language sql security invoker set search_path='' as $$
 select emvi_control.invite_desk($1,$2,$3,$4)
$$;
revoke all on function public.emvi_invites(uuid,uuid,text,boolean) from public,anon,authenticated,service_role;
grant execute on function public.emvi_invites(uuid,uuid,text,boolean) to authenticated;

create function emvi_control.owner_reply(ticket text,kind text,details jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare i emvi_control.owner_invites%rowtype; l emvi_control.discovery_leads%rowtype; k text; fp bytea; t timestamptz;
begin
 if ticket is null or ticket !~ '^[0-9a-f]{64}$' then return null; end if;
 fp:=sha256(convert_to(ticket,'UTF8'));
 if not exists(select from emvi_control.owner_invites where fingerprint=fp) then return null; end if;
 perform 1 from emvi_control.policy where singleton and not paused and permissions @> array['research','review'] for share;
 if not found then return null; end if;
 select a.* into i from emvi_control.owner_invites a join emvi_control.policy p on p.founder=a.issuer and p.epoch=a.epoch
 where a.fingerprint=fp and a.stage='waiting' for update of a;
 t:=clock_timestamp();
 if not found or i.valid_until<=t then return null; end if;
 select * into l from emvi_control.discovery_leads where id=i.lead and owner_id=i.issuer and decision='saved'
  and coalesce(posted,day)>(t at time zone 'America/Los_Angeles')::date-30;
 if not found then return null; end if;
 if kind='read' then return jsonb_build_object('business',l.business,'city',l.city,'role',l.role_name);
 elsif kind='decline' then
  update emvi_control.owner_invites set fingerprint=null,stage='declined',answered=t where lead=i.lead;
  return jsonb_build_object('stage','declined');
 elsif kind is distinct from 'confirm' or jsonb_typeof(details) is distinct from 'object' or octet_length(details::text)>2400
  or details-array['city','schedule','pay','note','consent']<>'{}'::jsonb or details->'consent' is distinct from 'true'::jsonb then return null; end if;
 foreach k in array array['city','schedule','pay','note'] loop
  if jsonb_typeof(details->k) is distinct from 'string' or length(details->>k)>(case k when 'note' then 260 else 80 end)
   or details->>k ~* '([<>@[:cntrl:]]|https?:|www\.|([0-9][ .()+-]*){10})' then return null; end if;
 end loop;
 if length(trim(details->>'city'))<2 or details->>'schedule' not in ('full','part','both','flex') then return null; end if;
 update emvi_control.owner_invites set stage='active',answered=t,ends=t+interval '30 days',fingerprint=null,
 listing=details||jsonb_build_object('business',l.business,'role',l.role_name,'price',0,'scope','private-preview-v1') where lead=i.lead;
 return jsonb_build_object('stage','active','ends',t+interval '30 days');
end$$;
revoke all on function emvi_control.owner_reply(text,text,jsonb) from public,anon,authenticated,service_role;
grant execute on function emvi_control.owner_reply(text,text,jsonb) to anon;
create function public.emvi_owner_reply(ticket text,kind text,details jsonb) returns jsonb language sql security invoker set search_path='' as $$
 select emvi_control.owner_reply($1,$2,$3)
$$;
revoke all on function public.emvi_owner_reply(text,text,jsonb) from public,anon,authenticated,service_role;
grant execute on function public.emvi_owner_reply(text,text,jsonb) to anon;

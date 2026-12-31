-- Prelaunch only. A callback means one human reply on the verified invitation channel.
do $$begin
 if to_regclass('public.jobs') is not null or to_regclass('emvi_control.owner_invites') is null then raise exception 'Wrong project'; end if;
end$$;
alter table emvi_control.owner_invites
 add column callback_id uuid,
 add column requested_at timestamptz,
 add column callback_language text check(callback_language in ('en','vi')),
 add column callback_state text check(callback_state in ('requested','cancelled','reached','missed','stop')),
 add column resolved_at timestamptz;

create function emvi_control.clear_request() returns trigger language plpgsql set search_path='' as $$
begin
 if new.issued is distinct from old.issued or (new.stage='waiting' and new.fingerprint is distinct from old.fingerprint) then
   if old.callback_state='stop' then raise exception 'Contact stopped'; end if;
   new.callback_id:=null; new.requested_at:=null; new.callback_language:=null; new.callback_state:=null; new.resolved_at:=null;
 elsif new.stage<>'waiting' and old.callback_state='requested' then
   new.callback_state:='cancelled'; new.resolved_at:=clock_timestamp();
 end if;
 return new;
end$$;
revoke all on function emvi_control.clear_request() from public,anon,authenticated,service_role;
create trigger clear_request before update on emvi_control.owner_invites for each row execute function emvi_control.clear_request();

create function emvi_control.callback_reply(ticket text,kind text,lang text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare info jsonb; i emvi_control.owner_invites;
begin
 -- The existing owner read checks the ticket, lead, current epoch and pause, and locks the invitation.
 info:=emvi_control.owner_reply(ticket,'read','{}');
 if info is null then return null; end if;
 select * into strict i from emvi_control.owner_invites where fingerprint=sha256(convert_to(ticket,'UTF8'));
 if kind='request' and lang in ('en','vi') and i.callback_state is null then
   update emvi_control.owner_invites set callback_id=gen_random_uuid(),requested_at=clock_timestamp(),
     callback_language=lang,callback_state='requested' where lead=i.lead returning * into i;
 elsif kind='cancel' and i.callback_state='requested' then
   update emvi_control.owner_invites set callback_state='cancelled',resolved_at=clock_timestamp() where lead=i.lead returning * into i;
 elsif kind is distinct from 'read' and not coalesce((kind='request' and i.callback_state='requested') or
   (kind='cancel' and i.callback_state='cancelled'),false) then return null;
 end if;
 return info||jsonb_build_object('callback',i.callback_state,'until',least(i.valid_until,(select (coalesce(posted,day)+30)::timestamp at time zone 'America/Los_Angeles' from emvi_control.discovery_leads where id=i.lead)));
end$$;
revoke all on function emvi_control.callback_reply(text,text,text) from public,anon,authenticated,service_role;
grant execute on function emvi_control.callback_reply(text,text,text) to anon;
create function public.emvi_callback_reply(ticket text,kind text,lang text) returns jsonb language sql security invoker set search_path='' as $$
 select emvi_control.callback_reply($1,$2,$3)
$$;
revoke all on function public.emvi_callback_reply(text,text,text) from public,anon,authenticated,service_role;
grant execute on function public.emvi_callback_reply(text,text,text) to anon;

create function emvi_control.communications(expected uuid,request_id uuid,decision text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare desk jsonb; calls jsonb; t timestamptz;
begin
 desk:=emvi_control.invite_desk(expected,null,'list',false);
 t:=clock_timestamp();
 if decision in ('missed','reached','stop') and request_id is not null then
  update emvi_control.owner_invites i set callback_state=decision,resolved_at=t
   where issuer=auth.uid() and epoch=expected and stage='waiting' and callback_id=request_id
    and callback_state='requested' and valid_until>t and exists(
    select from emvi_control.discovery_leads l where l.id=i.lead and l.decision='saved'
      and coalesce(l.posted,l.day)>(t at time zone 'America/Los_Angeles')::date-30);
  if not found then raise exception 'Request no longer open'; end if;
 elsif decision is distinct from 'list' then raise exception 'Invalid decision'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('lead',i.lead,'id',i.callback_id,'requested',i.requested_at,
   'language',i.callback_language,'state',i.callback_state,'until',least(i.valid_until,
   ((coalesce(l.posted,l.day)+30)::timestamp at time zone 'America/Los_Angeles')))
   order by i.requested_at),'[]'::jsonb) into calls
 from emvi_control.owner_invites i join emvi_control.discovery_leads l on l.id=i.lead
 where i.issuer=auth.uid() and i.epoch=expected and i.stage='waiting' and i.callback_state is not null
  and i.valid_until>t and l.decision='saved' and coalesce(l.posted,l.day)>(t at time zone 'America/Los_Angeles')::date-30;
 return jsonb_build_object('calls',calls,'checked',t,'stages',
  (select coalesce(jsonb_object_agg(k,v->>'stage'),'{}'::jsonb) from jsonb_each(desk->'items') s(k,v)));
end$$;
revoke all on function emvi_control.communications(uuid,uuid,text) from public,anon,authenticated,service_role;
grant execute on function emvi_control.communications(uuid,uuid,text) to authenticated;
create function public.emvi_communications(expected uuid,request_id uuid,decision text) returns jsonb language sql security invoker set search_path='' as $$
 select emvi_control.communications($1,$2,$3)
$$;
revoke all on function public.emvi_communications(uuid,uuid,text) from public,anon,authenticated,service_role;
grant execute on function public.emvi_communications(uuid,uuid,text) to authenticated;

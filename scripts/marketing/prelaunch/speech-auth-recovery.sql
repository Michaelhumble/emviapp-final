-- Prelaunch only. Preserve the original reservation and audit history.
alter table emvi_control.speech_tests add column auth_failure boolean not null default false;
update emvi_control.speech_tests set auth_failure=true
 where voice='marin' and clip is null and owner_id=(select founder from emvi_control.policy where singleton)
 and (select count(*) from emvi_control.events where action='voice_trial' and subject='marin' and outcome='reserved')=1;

create or replace function emvi_control.speech_test(op text, name text, expected uuid, audio text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  s jsonb;
  saved text;
begin
  s:=emvi_control.marketing_control('status');
  if (s->>'paused')::boolean or expected is distinct from (s->>'epoch')::uuid
     or not ((s->'permissions') ? 'review') or name is null or name not in ('marin','coral','shimmer')
  then return jsonb_build_object('state','locked'); end if;
  if op not in ('read','save','reserve_preview') then return jsonb_build_object('state','locked'); end if;
  if op='save' and audio is not null then
    update emvi_control.speech_tests set clip=audio
      where owner_id=auth.uid() and voice=name and epoch=expected and clip is null and not auth_failure;
  end if;
  select clip into saved from emvi_control.speech_tests where owner_id=auth.uid() and voice=name and not auth_failure;
  if found then
    return jsonb_build_object('state',case when saved is null then 'reserved' else 'ready' end,'clip',saved);
  end if;
  if op='reserve_preview' then
    insert into emvi_control.speech_tests(owner_id,voice,epoch) values(auth.uid(),name,expected)
      on conflict (owner_id,voice) do update set epoch=excluded.epoch,auth_failure=false
      where emvi_control.speech_tests.auth_failure and emvi_control.speech_tests.clip is null;
    if not found then return jsonb_build_object('state','reserved'); end if;
    insert into emvi_control.events(actor,action,outcome,subject) values(auth.uid(),'voice_trial','reserved',name);
    return jsonb_build_object('state','new');
  end if;
  return jsonb_build_object('state','empty');
end $$;

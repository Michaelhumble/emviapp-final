-- Fixed preview test only. A reserved attempt is never automatically released.
create table emvi_control.speech_tests(
  owner_id uuid references auth.users(id) on delete cascade,
  voice text check (voice in ('marin','coral','shimmer')),
  epoch uuid not null,
  clip text check (length(clip) between 1000 and 600000 and clip !~ '[^a-zA-Z0-9+/=]'),
  primary key(owner_id,voice)
);
alter table emvi_control.speech_tests enable row level security;
revoke all on emvi_control.speech_tests from public,anon,authenticated,service_role;
create function emvi_control.speech_test(op text, name text, expected uuid, audio text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  s jsonb;
  saved text;
begin
  s:=emvi_control.marketing_control('status');
  if (s->>'paused')::boolean or expected is distinct from (s->>'epoch')::uuid
     or not ((s->'permissions') ? 'review') or name is null or name not in ('marin','coral','shimmer')
  then return jsonb_build_object('state','locked'); end if;
  if op='save' and audio is not null then
    update emvi_control.speech_tests set clip=audio
      where owner_id=auth.uid() and voice=name and epoch=expected and clip is null;
  end if;
  select clip into saved from emvi_control.speech_tests where owner_id=auth.uid() and voice=name;
  if found then
    return jsonb_build_object('state',case when saved is null then 'reserved' else 'ready' end,'clip',saved);
  end if;
  if op='reserve' then
    insert into emvi_control.speech_tests(owner_id,voice,epoch) values(auth.uid(),name,expected);
    insert into emvi_control.events(actor,action,outcome,subject) values(auth.uid(),'voice_trial','reserved',name);
    return jsonb_build_object('state','new');
  end if;
  return jsonb_build_object('state','empty');
end $$;
revoke all on function emvi_control.speech_test(text,text,uuid,text) from public,anon,authenticated;
grant execute on function emvi_control.speech_test(text,text,uuid,text) to authenticated;
create function public.marketing_speech_test(op text,name text,expected uuid,audio text default null)
returns jsonb language sql security invoker set search_path='' as $$
 select emvi_control.speech_test($1,$2,$3,$4)
$$;
revoke all on function public.marketing_speech_test(text,text,uuid,text) from public,anon,authenticated;
grant execute on function public.marketing_speech_test(text,text,uuid,text) to authenticated;

-- Prelaunch only. Load approved audio separately so it never enters the public bundle.
create table emvi_control.sunshine_voice(
  owner_id uuid primary key references auth.users(id) on delete cascade,
  label text not null,
  sound_profile text not null,
  spoken text not null,
  mp3 bytea not null check(octet_length(mp3) between 1000 and 500000)
);
alter table emvi_control.sunshine_voice enable row level security;
revoke all on emvi_control.sunshine_voice from public,anon,authenticated,service_role;
create function emvi_control.current_voice(expected uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare s jsonb;
begin
  s:=emvi_control.marketing_control('status');
  if (s->>'paused')::boolean is not false or expected is null
    or expected is distinct from (s->>'epoch')::uuid
    or ((s->'permissions') ? 'review') is not true then return null; end if;
  return (select jsonb_build_object('label',label,'spoken',spoken,'clip',encode(mp3,'base64'))
    from emvi_control.sunshine_voice where owner_id=auth.uid());
end $$;
revoke all on function emvi_control.current_voice(uuid) from public,anon,authenticated;
grant execute on function emvi_control.current_voice(uuid) to authenticated;
create function public.marketing_current_voice(expected uuid) returns jsonb
language sql security invoker set search_path='' as $$
  select emvi_control.current_voice($1)
$$;
revoke all on function public.marketing_current_voice(uuid) from public,anon,authenticated;
grant execute on function public.marketing_current_voice(uuid) to authenticated;

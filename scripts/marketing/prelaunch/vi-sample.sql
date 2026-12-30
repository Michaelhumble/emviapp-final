-- Prelaunch only. Clip playback is restricted to the signed-in founder and matching original.
create table emvi_control.voice_tests(
  batch uuid references emvi_control.daily_pairs(batch) on delete cascade,
  slot smallint check(slot in(0,1)),
  spoken text not null,
  mp3 bytea not null check(octet_length(mp3) between 1000 and 500000),
  primary key(batch,slot)
);
alter table emvi_control.voice_tests enable row level security;
revoke all on emvi_control.voice_tests from public,anon,authenticated,service_role;
create function emvi_control.vi_sample(story text) returns jsonb language plpgsql security definer set search_path='' as $$
declare state jsonb;
begin
  state:=emvi_control.marketing_control('status');
  if (state->>'paused')::boolean or not ((state->'permissions') ? 'review') then return null; end if;
  return (select jsonb_build_object('text',v.spoken,'audio',encode(v.mp3,'base64'))
    from emvi_control.voice_tests v join emvi_control.daily_pairs p using(batch)
    where p.owner_id=auth.uid() and (p.drafts->(v.slot::int)->>'vi')=v.spoken
    and story=(case when v.slot=0 then 'so' else 'st' end)||right(replace(p.batch::text,'-',''),16));
end $$;
revoke all on function emvi_control.vi_sample(text) from public,anon,authenticated;
grant execute on function emvi_control.vi_sample(text) to authenticated;
create function public.marketing_vi_sample(story text) returns jsonb language sql security invoker set search_path='' as $$
  select emvi_control.vi_sample($1)
$$;
revoke all on function public.marketing_vi_sample(text) from public,anon,authenticated;
grant execute on function public.marketing_vi_sample(text) to authenticated;

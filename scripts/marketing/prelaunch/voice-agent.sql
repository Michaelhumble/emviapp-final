-- Only load the twelve approved test prompts into Prelaunch, outside the website bundle.
do $$begin
 if to_regclass('public.jobs') is not null or to_regclass('emvi_control.sunshine_voice') is null then raise exception 'Wrong project'; end if;
end$$;
create table emvi_control.intake_prompts (
 slot smallint primary key check(slot between 0 and 11),
 sound bytea not null check(octet_length(sound) between 1000 and 75000)
);
alter table emvi_control.intake_prompts enable row level security;
revoke all on emvi_control.intake_prompts from public,anon,authenticated,service_role;
create function emvi_control.intake_audio(expected uuid) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform emvi_control.marketing_control('status');
 if not exists(select from emvi_control.policy where singleton and founder=auth.uid() and epoch=expected and not paused and permissions @> array['research','review']) then raise exception 'Locked'; end if;
 return (select jsonb_agg(encode(sound,'base64') order by slot) from emvi_control.intake_prompts having count(*)=12);
end$$;
revoke all on function emvi_control.intake_audio(uuid) from public,anon,authenticated,service_role;
grant execute on function emvi_control.intake_audio(uuid) to authenticated;
create function public.emvi_intake_audio(expected uuid) returns jsonb language sql security invoker set search_path='' as $$
 select emvi_control.intake_audio($1)
$$;
revoke all on function public.emvi_intake_audio(uuid) from public,anon,authenticated,service_role;
grant execute on function public.emvi_intake_audio(uuid) to authenticated;

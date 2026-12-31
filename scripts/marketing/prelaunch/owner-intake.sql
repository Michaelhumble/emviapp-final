-- A still-valid private owner ticket can play only the fixed bilingual questions.
create function emvi_control.owner_intake_audio(ticket text) returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if emvi_control.owner_reply(ticket,'read','{}') is null then return null; end if;
 return (select jsonb_agg(encode(sound,'base64') order by slot) from emvi_control.intake_prompts having count(*)=12);
end$$;
revoke all on function emvi_control.owner_intake_audio(text) from public,anon,authenticated,service_role;
grant execute on function emvi_control.owner_intake_audio(text) to anon;
create function public.emvi_owner_intake_audio(ticket text) returns jsonb language sql security invoker set search_path='' as $$
 select emvi_control.owner_intake_audio($1)
$$;
revoke all on function public.emvi_owner_intake_audio(text) from public,anon,authenticated,service_role;
grant execute on function public.emvi_owner_intake_audio(text) to anon;

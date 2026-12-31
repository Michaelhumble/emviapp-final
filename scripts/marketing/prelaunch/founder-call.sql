-- Prelaunch only. A single global reservation survives refreshes, timeouts and pause/resume.
do $$begin
 if to_regclass('public.jobs') is not null or to_regclass('emvi_control.intake_prompts') is null then raise exception 'Wrong project'; end if;
end$$;
create table emvi_control.founder_test_call(
 singleton boolean primary key default true check(singleton),
 attempt uuid not null default gen_random_uuid(), actor uuid not null,
 issued timestamptz not null default now(), epoch uuid not null
);
alter table emvi_control.founder_test_call enable row level security;
revoke all on emvi_control.founder_test_call from public,anon,authenticated,service_role;
create function emvi_control.test_call(expected uuid,reserve boolean) returns text
language plpgsql security definer set search_path='' as $$
declare receipt uuid;
begin
 perform emvi_control.marketing_control('status');
 if not exists(select from emvi_control.policy where singleton and founder=auth.uid() and epoch=expected and not paused
    and permissions @> array['review','research']) then return 'locked'; end if;
 if reserve is false then
  return case when exists(select from emvi_control.founder_test_call) then 'used' else 'ready' end;
 elsif reserve is true then
  insert into emvi_control.founder_test_call(actor,epoch) values(auth.uid(),expected)
    on conflict do nothing returning attempt into receipt;
 end if;
 return coalesce(receipt::text,'used');
end$$;
revoke all on function emvi_control.test_call(uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function emvi_control.test_call(uuid,boolean) to authenticated;
create function public.emvi_test_call(expected uuid,reserve boolean) returns text
language sql security invoker set search_path='' as $$
 select emvi_control.test_call($1,$2)
$$;
revoke all on function public.emvi_test_call(uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function public.emvi_test_call(uuid,boolean) to authenticated;

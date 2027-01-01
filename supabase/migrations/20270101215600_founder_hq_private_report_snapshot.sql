-- Only for the designated EmviApp Prelaunch project. No production access.
create table emvi_control.hq_report_snapshots(
  owner_id uuid not null,
  day date not null,
  reports jsonb not null,
  deposited_at timestamptz not null default clock_timestamp(),
  primary key(owner_id,day)
);
alter table emvi_control.hq_report_snapshots enable row level security;
revoke all on emvi_control.hq_report_snapshots from public,anon,authenticated,service_role;

create function emvi_control.hq_report_gate() returns jsonb
language sql set search_path='' as $$
 select jsonb_build_object('epoch',p.epoch,'day',d.today)
 from emvi_control.policy p cross join (select (clock_timestamp() at time zone 'America/Los_Angeles')::date as today) d
 where p.singleton and not p.paused and p.permissions @> array['daily','research','review']
 and exists(select 1 from auth.mfa_factors f where f.user_id=p.founder and f.factor_type='totp' and f.status='verified')
 and not exists(select 1 from emvi_control.hq_report_snapshots s where s.owner_id=p.founder and s.day=d.today)
$$;
revoke all on function emvi_control.hq_report_gate() from public,anon,authenticated,service_role;

create function emvi_control.hq_report_deposit(expected uuid,run_day date,batch jsonb) returns boolean
language plpgsql set search_path='' as $$
declare
 p emvi_control.policy%rowtype;
 r jsonb; key text; val jsonb; allowed text[]; seen text[]:=array[]::text[];
 report_day date; period_start date; period_end date; today date;
begin
 select * into strict p from emvi_control.policy where singleton for update;
 today:=(clock_timestamp() at time zone 'America/Los_Angeles')::date;
 if expected is distinct from p.epoch or run_day is distinct from today or p.paused
    or not(p.permissions @> array['daily','research','review'])
    or not exists(select 1 from auth.mfa_factors f where f.user_id=p.founder and f.factor_type='totp' and f.status='verified')
    or exists(select 1 from emvi_control.hq_report_snapshots s where s.owner_id=p.founder and s.day=today)
 then return false; end if;
 if jsonb_typeof(batch) is distinct from 'array' or jsonb_array_length(batch)<>5 or octet_length(batch::text)>7500 then raise exception 'Invalid report'; end if;
 for r in select value from jsonb_array_elements(batch) loop
   if jsonb_typeof(r) is distinct from 'object' or not(r ?& array['source','as_of','period_start','period_end','metrics'])
      or (select count(*) from jsonb_object_keys(r))<>5
      or jsonb_typeof(r->'metrics') is distinct from 'object' then raise exception 'Invalid report shape'; end if;
   if r->>'source' is null or r->>'source'=any(seen) then raise exception 'Duplicate source'; end if;
   seen:=array_append(seen,r->>'source');
   allowed:=case r->>'source'
     when 'growth' then array['accounts','signed_in','jobs','applications','candidates','approved','held','published','blocked','verified_customers','revenue_cents']
     when 'website' then array['routes_ok','pages_rendered','assets_ok']
     when 'seo' then array['urls','job_urls','high_issues']
     when 'security' then array['view_errors','anon_warnings','auth_warnings']
     when 'cost' then array['spend_cents']
     else null end;
   if allowed is null then raise exception 'Unknown source'; end if;
   if r->'as_of'='null'::jsonb then
     if r->'metrics'<>'{}'::jsonb or r->'period_start'<>'null'::jsonb or r->'period_end'<>'null'::jsonb then raise exception 'Unavailable source must be empty'; end if;
   else
     if jsonb_typeof(r->'as_of')<>'string' or r->>'as_of' !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'Invalid date'; end if;
     report_day:=(r->>'as_of')::date;
     if report_day>today or report_day<today-7 then raise exception 'Report outside date window'; end if;
     if (r->'period_start'='null'::jsonb) is distinct from (r->'period_end'='null'::jsonb) then raise exception 'Incomplete period'; end if;
     if r->'period_start'<>'null'::jsonb then
       if jsonb_typeof(r->'period_start')<>'string' or jsonb_typeof(r->'period_end')<>'string'
       or r->>'period_start' !~ '^\d{4}-\d{2}-\d{2}$' or r->>'period_end' !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'Invalid period'; end if;
       period_start:=(r->>'period_start')::date; period_end:=(r->>'period_end')::date;
       if period_start>period_end or period_end>report_day then raise exception 'Invalid period'; end if;
     end if;
     for key,val in select * from jsonb_each(r->'metrics') loop
       if not(key=any(allowed)) then raise exception 'Unknown metric'; end if;
       if jsonb_typeof(val) is distinct from 'number' or val::text !~ '^[0-9]{1,9}$' then raise exception 'Invalid metric'; end if;
     end loop;
   end if;
 end loop;
 insert into emvi_control.hq_report_snapshots(owner_id,day,reports) values(p.founder,today,batch);
 return true;
end $$;
revoke all on function emvi_control.hq_report_deposit(uuid,date,jsonb) from public,anon,authenticated,service_role;

create function emvi_control.hq_report_read(expected uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 perform emvi_control.marketing_control('status');
 if not exists(select from emvi_control.policy where singleton and founder=auth.uid() and epoch=expected and not paused and 'review'=any(permissions)) then raise exception 'Locked' using errcode='42501'; end if;
 return (select jsonb_build_object('day',s.day,'deposited_at',s.deposited_at,'reports',s.reports)
 from emvi_control.hq_report_snapshots s where s.owner_id=auth.uid()
 and s.day>=(clock_timestamp() at time zone 'America/Los_Angeles')::date-7 order by s.day desc limit 1);
end $$;
revoke all on function emvi_control.hq_report_read(uuid) from public,anon,authenticated,service_role;
grant execute on function emvi_control.hq_report_read(uuid) to authenticated;
create function public.emvi_hq_reports(expected uuid) returns jsonb
language sql security invoker set search_path='' as $$select emvi_control.hq_report_read($1)$$;
revoke all on function public.emvi_hq_reports(uuid) from public,anon,authenticated,service_role;
grant execute on function public.emvi_hq_reports(uuid) to authenticated;

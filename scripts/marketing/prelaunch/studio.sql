-- Prelaunch only. One private screenplay a week. No publication or media jobs.
create table emvi_control.episodes(
 owner_id uuid references auth.users(id) on delete cascade,
 week date,
 script jsonb not null,
 verdict text not null default 'Review' check(verdict in ('Review','Keep','Rewrite','Pass')),
 primary key(owner_id,week)
);
alter table emvi_control.episodes enable row level security;
revoke all on emvi_control.episodes from public,anon,authenticated,service_role;

create function emvi_control.studio_gate() returns jsonb language sql security invoker set search_path='' as $$
 select jsonb_build_object('week',d.w,'epoch',p.epoch,'history',(
   select coalesce(jsonb_agg(to_jsonb(e) order by e.week desc),'[]'::jsonb) from (
    select week,verdict,script->>'title' title,script->>'memory' memory
    from emvi_control.episodes where owner_id=p.founder order by week desc limit 12
   ) e))
 from emvi_control.policy p cross join
 (select date_trunc('week',clock_timestamp() at time zone 'America/Los_Angeles')::date w) d
 where p.singleton and not p.paused and p.permissions @> array['daily','research','write','review']
 and exists(select 1 from auth.mfa_factors where user_id=p.founder and status='verified' and factor_type='totp')
 and not exists(select from emvi_control.episodes where owner_id=p.founder and week=d.w)
$$;
revoke all on function emvi_control.studio_gate() from public,anon,authenticated,service_role;

create function emvi_control.save_episode(expected uuid, monday date, story jsonb)
returns boolean language plpgsql security invoker set search_path='' as $$
declare g jsonb; u uuid; k text; beat jsonb;
begin
 select founder into strict u from emvi_control.policy where singleton for update;
 g:=emvi_control.studio_gate();
 if g is null or expected is distinct from (g->>'epoch')::uuid or monday is distinct from (g->>'week')::date then return false; end if;
 if jsonb_typeof(story) is distinct from 'object' or octet_length(story::text)>18000
 or story-array['title','hook','memory','director','beats'] <> '{}'::jsonb
 or jsonb_typeof(story->'beats') is distinct from 'array' then return false; end if;
 foreach k in array array['title','hook','memory','director'] loop
  if jsonb_typeof(story->k) is distinct from 'string' or length(trim(story->>k)) not between 1 and 1200 then return false; end if;
 end loop;
 if jsonb_array_length(story->'beats') not between 4 and 8 then return false; end if;
 for beat in select value from jsonb_array_elements(story->'beats') loop
  if jsonb_typeof(beat)<>'object' or beat-array['shot','en','vi'] <> '{}'::jsonb then return false; end if;
  foreach k in array array['shot','en','vi'] loop
   if jsonb_typeof(beat->k) is distinct from 'string' or length(trim(beat->>k)) not between 1 and 800 then return false; end if;
  end loop;
 end loop;
 insert into emvi_control.episodes(owner_id,week,script) values(u,monday,story) on conflict do nothing;
 return found;
end $$;
revoke all on function emvi_control.save_episode(uuid,date,jsonb) from public,anon,authenticated,service_role;

create function emvi_control.screenplays(expected uuid, chosen date, decision text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s jsonb;
begin
 s:=emvi_control.marketing_control('status');
 if (s->>'paused')::boolean is not false or expected is null or expected is distinct from (s->>'epoch')::uuid
 or ((s->'permissions') ? 'review') is not true then return null; end if;
 if decision is not null then
  update emvi_control.episodes set verdict=decision where owner_id=auth.uid() and week=chosen;
  if not found then return null; end if;
 end if;
 return (select coalesce(jsonb_agg(to_jsonb(e) order by e.week desc),'[]'::jsonb) from
 (select week,script,verdict from emvi_control.episodes where owner_id=auth.uid() order by week desc limit 12)e);
end $$;
revoke all on function emvi_control.screenplays(uuid,date,text) from public,anon,authenticated;
grant execute on function emvi_control.screenplays(uuid,date,text) to authenticated;
create function public.marketing_screenplays(expected uuid,chosen date default null,decision text default null)
returns jsonb language sql security invoker set search_path='' as $$
 select emvi_control.screenplays($1,$2,$3)
$$;
revoke all on function public.marketing_screenplays(uuid,date,text) from public,anon,authenticated;
grant execute on function public.marketing_screenplays(uuid,date,text) to authenticated;

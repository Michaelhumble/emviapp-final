-- Prelaunch only. Empty gate means disabled. No writes to marketplace tables.
do $$begin
 if to_regclass('public.jobs') is not null or to_regclass('emvi_control.owner_invites') is null then raise exception 'Wrong project'; end if;
end$$;
create table emvi_control.phone_gate(
 singleton boolean primary key default true check(singleton),
 epoch uuid not null, digest bytea not null check(octet_length(digest)=32),
 line text not null check(line ~ '^\+1[0-9]{10}$'),
 expires timestamptz not null, remaining int not null check(remaining between 0 and 25)
);
create table emvi_control.phone_jobs(
 id uuid primary key default gen_random_uuid(), owner_id uuid not null,
 receipt text unique not null, submitted timestamptz not null default now(),
 draft jsonb not null, state text default 'pending' not null check(state in ('pending','reviewed','discarded'))
);
alter table emvi_control.phone_gate enable row level security;
alter table emvi_control.phone_jobs enable row level security;
revoke all on emvi_control.phone_gate,emvi_control.phone_jobs from public,anon,authenticated,service_role;

create function emvi_control.receive_job(d jsonb) returns text
language plpgsql security definer set search_path='' as $$
declare h jsonb:=current_setting('request.headers',true)::jsonb;
 g emvi_control.phone_gate; p emvi_control.policy; k text; prior jsonb;
begin
 if h->>'x-direction' is distinct from 'inbound' or coalesce(h->>'x-call','') !~ '^call_[a-zA-Z0-9_-]{8,96}$'
 or length(coalesce(h->>'x-intake',''))<>64 then return 'unavailable'; end if;
 select * into p from emvi_control.policy where singleton and not paused and founder is not null
  and permissions @> array['write','review'] for share;
 if not found then return 'unavailable'; end if;
 select * into g from emvi_control.phone_gate where epoch=p.epoch and line=h->>'x-line'
 and digest=sha256(convert_to(h->>'x-intake','UTF8')) for update;
 if not found or g.expires<=clock_timestamp() then return 'unavailable'; end if;
 if d->'confirmed' is distinct from 'true'::jsonb or d->'authorized' is distinct from 'true'::jsonb
 or d->>'schedule' not in ('full','part','both','flex') then return 'not_confirmed'; end if;
 foreach k in array array['salon','city','role','schedule','pay','note'] loop
  if jsonb_typeof(d->k) is distinct from 'string' or length(d->>k)>(case when k='note' then 260 else 80 end)
    or (k in ('salon','city','role') and length(trim(d->>k))<2)
    or d->>k ~* '([<>@[:cntrl:]]|https?:|www\.|([0-9][ .()+-]*){10})' then return 'check_fields'; end if;
 end loop;
 select draft into prior from emvi_control.phone_jobs where receipt=h->>'x-call';
 if found then return case when prior=d then 'saved_private' else 'already_received' end; end if;
 if g.remaining=0 then return 'unavailable'; end if;
 insert into emvi_control.phone_jobs(owner_id,receipt,draft) values(p.founder,h->>'x-call',d);
 update emvi_control.phone_gate set remaining=remaining-1 where singleton;
 return 'saved_private';
end$$;
create function public.sunshine_save_job(salon text,city text,role text,schedule text,pay text,note text,authorized boolean,confirmed boolean)
returns text language sql security invoker set search_path='' as $$
 select emvi_control.receive_job(jsonb_build_object('salon',$1,'city',$2,'role',$3,'schedule',$4,'pay',$5,'note',$6,'authorized',$7,'confirmed',$8))
$$;
revoke all on function emvi_control.receive_job(jsonb),public.sunshine_save_job(text,text,text,text,text,text,boolean,boolean) from public,anon,authenticated,service_role;
grant execute on function emvi_control.receive_job(jsonb),public.sunshine_save_job(text,text,text,text,text,text,boolean,boolean) to anon;

create function emvi_control.phone_inbox(expected uuid,chosen uuid,decision text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); result jsonb;
begin
 perform emvi_control.marketing_control('status');
 if not exists(select from emvi_control.policy where singleton and founder=actor and epoch=expected and not paused
 and permissions @> array['review'] for share) then raise exception 'Locked'; end if;
 if decision in ('reviewed','discarded') then
  update emvi_control.phone_jobs set state=decision, draft=case when decision='discarded' then '{}'::jsonb else draft end
  where id=chosen and owner_id=actor and state='pending';
  if not found then raise exception 'Refresh required'; end if;
 elsif decision is distinct from 'list' then raise exception 'Invalid decision'; end if;
 select coalesce(jsonb_agg(to_jsonb(q) order by submitted desc),'[]'::jsonb) into result from
  (select id,submitted,draft,receipt,state from emvi_control.phone_jobs where owner_id=actor and state<>'discarded'
    order by (state='pending') desc,submitted desc limit 100) q;
 return result;
end$$;
create function public.emvi_phone_inbox(expected uuid,chosen uuid,decision text) returns jsonb
language sql security invoker set search_path='' as $$select emvi_control.phone_inbox($1,$2,$3)$$;
revoke all on function emvi_control.phone_inbox(uuid,uuid,text),public.emvi_phone_inbox(uuid,uuid,text) from public,anon,authenticated,service_role;
grant execute on function emvi_control.phone_inbox(uuid,uuid,text),public.emvi_phone_inbox(uuid,uuid,text) to authenticated;

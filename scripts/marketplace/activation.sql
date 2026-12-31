-- Apply once, in a transaction, to the marketplace only. No import of private approvals.
create schema emvi_activation;
revoke all on schema emvi_activation from public, anon, authenticated;
create table emvi_activation.control (
 singleton boolean primary key default true check(singleton),
 operator_id uuid, enabled boolean not null default false
);
insert into emvi_activation.control default values;
create table emvi_activation.invites (
 id uuid primary key default gen_random_uuid(), issuer uuid not null,
 recipient text not null, salon text not null, city text not null, role_name text not null,
 summary text not null, issued_at timestamptz not null default now(),
 expires timestamptz not null default now()+interval '72 hours',
 state text not null default 'pending' check(state in ('pending','published','declined','revoked')),
 decided_at timestamptz, owner_id uuid, job_id uuid unique, consent_version text,
 check ((state='published')=(job_id is not null))
);
create index on emvi_activation.invites(recipient, expires);
alter table emvi_activation.control enable row level security;
alter table emvi_activation.invites enable row level security;
revoke all on all tables in schema emvi_activation from public, anon, authenticated;

create function emvi_activation.run(op text, payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 actor uuid := auth.uid();
 email_key text;
 cfg emvi_activation.control;
 inv emvi_activation.invites;
 is_admin boolean;
 result uuid;
 target text := lower(btrim(payload->>'email'));
 business text := btrim(payload->>'salon');
 place text := btrim(payload->>'city');
 job_title text := btrim(payload->>'role');
 details text := btrim(payload->>'summary');
 pay text := nullif(btrim(payload->>'pay'),'');
begin
 select lower(btrim(email)) into email_key from auth.users
 where id=actor and email_confirmed_at is not null and deleted_at is null;
 if coalesce(email_key,'')='' then raise exception 'verify_email'; end if;
 select * into strict cfg from emvi_activation.control for share;
 is_admin := coalesce(actor=cfg.operator_id,false);
 if op='pause' and is_admin then
   update emvi_activation.control set enabled=false;
   return jsonb_build_object('paused',true);
 end if;
 if not cfg.enabled then raise exception 'paused'; end if;
 if op='list' then
   return jsonb_build_object('operator',is_admin,'report',case when is_admin then (
     select jsonb_build_object('type','emvi-30-v1','asOf',now(),
       'published',count(distinct i.job_id),
       'open',count(distinct j.id) filter(where j.status='active' and j.seed_tag is null and j.expires_at>now()),
       'applications',count(a.id),'hired',count(a.id) filter(where a.status::text='hired'))
     from emvi_activation.invites i left join public.jobs j on j.id=i.job_id
     left join public.job_applications a on a.job_id=j.id
     where i.issuer=actor and i.state='published' and i.decided_at>=now()-interval '30 days'
   ) end,'items',coalesce((
    select jsonb_agg(jsonb_build_object('id',i.id,'salon',i.salon,'city',i.city,
      'role',i.role_name,'summary',i.summary,'state',i.state,'job',i.job_id,
      'mine',i.recipient=email_key) order by i.issued_at desc)
    from emvi_activation.invites i where i.issuer=cfg.operator_id and
      ((i.state='pending' and i.expires>clock_timestamp() and (is_admin or i.recipient=email_key))
      or (i.state='published' and i.owner_id=actor and i.decided_at>now()-interval '30 days'))
   ),'[]'::jsonb));
 end if;
 if op='issue' and is_admin then
   if (payload->'verified') is distinct from 'true'::jsonb or target is null or target=email_key
      or length(target)>254 or target !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
      or coalesce(length(business),0) not between 2 and 120
      or coalesce(length(place),0) not between 2 and 120
      or coalesce(length(job_title),0) not between 3 and 100
      or coalesce(length(details),0) not between 10 and 1500 then raise exception 'invalid'; end if;
   perform pg_advisory_xact_lock(hashtextextended(lower(business||place||job_title),0));
   if exists(select from emvi_activation.invites where lower(salon)=lower(business)
     and lower(city)=lower(place) and lower(role_name)=lower(job_title)
     and state='pending' and expires>clock_timestamp()) then raise exception 'duplicate'; end if;
   insert into emvi_activation.invites(issuer,recipient,salon,city,role_name,summary)
     values(actor,target,business,place,job_title,details) returning id into result;
   return jsonb_build_object('invitation',result);
 end if;
 select * into inv from emvi_activation.invites where id=(payload->>'id')::uuid
   and issuer=cfg.operator_id and ((op='revoke' and is_admin) or recipient=email_key) for update;
 if not found then raise exception 'unavailable'; end if;
 if op='publish' and inv.state='published' and inv.owner_id=actor then
   return jsonb_build_object('job',inv.job_id);
 end if;
 if inv.state<>'pending' or inv.expires<=clock_timestamp() then raise exception 'unavailable'; end if;
 if (op='revoke' and is_admin) or (op='decline' and inv.recipient=email_key) then
   update emvi_activation.invites set state=case when op='revoke' then 'revoked' else 'declined' end,
     decided_at=now() where id=inv.id;
   return jsonb_build_object('closed',true);
 end if;
 if op is distinct from 'publish' or inv.recipient<>email_key or actor=inv.issuer
    or (payload->>'consent') is distinct from 'public-free-30-v1'
    or coalesce(length(details),0) not between 10 and 1500 or length(pay)>120 then
   raise exception 'invalid'; end if;
 perform pg_advisory_xact_lock(hashtextextended(actor::text,1));
 if exists(select from public.jobs where user_id=actor and status='active' and seed_tag is null
   and lower(title)=lower(inv.role_name) and lower(location)=lower(inv.city)
   and lower(metadata->>'salon_name')=lower(inv.salon)
   and coalesce(expires_at,created_at+interval '30 days')>now()) then raise exception 'duplicate'; end if;
 insert into public.jobs(user_id,title,location,category,description,compensation_type,
   compensation_details,metadata,contact_info,pricing_tier,payment_status,status,expires_at)
 values(actor,inv.role_name,inv.city,'Nail Tech',details,'negotiable',pay,
   jsonb_build_object('salon_name',inv.salon),jsonb_build_object('salon_name',inv.salon),
   'free','free','active',now()+interval '30 days') returning id into result;
 update emvi_activation.invites set state='published',owner_id=actor,job_id=result,
   decided_at=clock_timestamp(),consent_version='public-free-30-v1' where id=inv.id;
 return jsonb_build_object('job',result);
end $$;
create function public.marketplace_activation(op text,payload jsonb) returns jsonb
language sql security invoker set search_path='' as $$
 select emvi_activation.run(op,payload)
$$;
revoke all on function emvi_activation.run(text,jsonb), public.marketplace_activation(text,jsonb) from public,anon;
grant usage on schema emvi_activation to authenticated;
grant execute on function emvi_activation.run(text,jsonb), public.marketplace_activation(text,jsonb) to authenticated;

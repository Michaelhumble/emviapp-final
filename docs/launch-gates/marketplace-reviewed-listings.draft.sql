-- REVIEW FIRST. Apply only after staging rehearsal and production approval.
-- A trusted reviewer or authorized verification worker may approve the exact row
-- version after confirming legitimate owner contact and listing consent.
begin;

create table if not exists public.marketplace_listing_reviews (
  kind text not null check (kind in ('job','salon')),
  listing_id uuid not null,
  reviewed_updated_at timestamptz not null,
  reviewed_at timestamptz not null default now(),
  primary key (kind, listing_id)
);
alter table public.marketplace_listing_reviews enable row level security;
revoke all on public.marketplace_listing_reviews from public, anon, authenticated;
grant select, insert, update, delete on public.marketplace_listing_reviews to service_role;

-- Version timestamps must be assigned by the server even when an owner tries
-- to supply an earlier value. Deleting and recreating a row cannot reuse approval.
create or replace function public.marketplace_enforce_version()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
  if TG_OP = 'DELETE' then
    delete from public.marketplace_listing_reviews
      where kind=TG_ARGV[0] and listing_id=OLD.id;
    return OLD;
  end if;
  NEW.updated_at := clock_timestamp();
  return NEW;
end
$$;
revoke all on function public.marketplace_enforce_version() from public,anon,authenticated;
drop trigger if exists marketplace_version_guard on public.jobs;
create trigger marketplace_version_guard before insert or update or delete on public.jobs
for each row execute function public.marketplace_enforce_version('job');
drop trigger if exists marketplace_version_guard on public.salon_sales;
create trigger marketplace_version_guard before insert or update or delete on public.salon_sales
for each row execute function public.marketplace_enforce_version('salon');

-- The initial two screened jobs may be eligible only for their exact reviewed
-- version and while their prior expiry remains current.
insert into public.marketplace_listing_reviews(kind,listing_id,reviewed_updated_at)
select 'job',j.id,j.updated_at from public.jobs j
join (values
 ('830e71a5-a3d6-4ccb-b5d9-529c8d216790'::uuid,'2026-12-03T21:11:11.646363Z'::timestamptz),
 ('cabaa650-d540-408e-bd07-f85496c1dd70'::uuid,'2026-12-03T21:16:54.377359Z'::timestamptz)
) as reviewed(id,row_version) on j.id=reviewed.id and j.updated_at=reviewed.row_version
where j.status='active' and j.seed_tag is null and j.expires_at>now()
on conflict do nothing;

create or replace function public.marketplace_reviewed_job_versions(listing_ids uuid[])
returns table (id uuid, updated_at timestamptz)
language sql stable security definer set search_path=''
as $$
  select j.id,j.updated_at
  from public.jobs j
  join public.marketplace_listing_reviews r
    on r.kind='job' and r.listing_id=j.id and r.reviewed_updated_at=j.updated_at
  where j.id=any(listing_ids[1:100]) and j.status='active' and j.seed_tag is null
    and j.created_at<=now()
    and (j.expires_at>now() or (j.expires_at is null and j.created_at>now()-interval '30 days'))
    and coalesce(j.title,'') !~* '^[[:space:]]*(QA|probe|test|sample|demo)([[:space:]_-]|$)'
$$;
revoke all on function public.marketplace_reviewed_job_versions(uuid[]) from public;
grant execute on function public.marketplace_reviewed_job_versions(uuid[]) to anon,authenticated,service_role;

-- Explicit public projection: do not remove the existing anonymous hold on
-- the raw salon_sales table, which contains private contact and financial fields.
create or replace function public.marketplace_reviewed_salons(page_limit integer default 50, listing_id uuid default null)
returns setof jsonb
language sql stable security definer set search_path=''
as $$
  select jsonb_build_object(
    'id', s.id, 'user_id',s.user_id, 'salon_name',s.salon_name,'city',s.city,'state',s.state,
    'asking_price',s.asking_price,'size',s.size,'business_type',s.business_type,
    'description_combined',s.description_combined,'vietnamese_description',s.vietnamese_description,
    'english_description',s.english_description,'is_urgent',s.is_urgent,'is_private',s.is_private,
    'is_featured',s.is_featured,'status',s.status,'created_at',s.created_at,'updated_at',s.updated_at,
    'square_feet',s.square_feet,'selected_pricing_tier',s.selected_pricing_tier,
    'featured_addon',s.featured_addon,'expires_at',s.expires_at,'images',s.images,'logo_url',s.logo_url,
    'features',s.features,'seed_tag',s.seed_tag)
  from public.salon_sales s
  join public.marketplace_listing_reviews r
    on r.kind='salon' and r.listing_id=s.id and r.reviewed_updated_at=s.updated_at
  where s.status='active' and s.seed_tag is null and s.is_private is false
    and (s.expires_at is null or s.expires_at>now())
    and s.asking_price>0 and nullif(btrim(s.city),'') is not null and nullif(btrim(s.state),'') is not null
    and nullif(btrim(s.salon_name),'') is not null
    and s.salon_name !~* '^[[:space:]]*(unnamed|probe|QA|test|demo|sample|placeholder)([[:space:]_-]|$)'
    and ($2 is null or s.id=$2)
  order by s.is_featured desc nulls last,s.created_at desc
  limit least(greatest(coalesce($1,50),1),50)
$$;
revoke all on function public.marketplace_reviewed_salons(integer,uuid) from public;
grant execute on function public.marketplace_reviewed_salons(integer,uuid) to anon,authenticated,service_role;

commit;

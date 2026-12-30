-- Optional per-admin backup of evergreen drafts. No publishing or worker permissions.
begin;
create table public.marketing_originals (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  revision uuid not null default gen_random_uuid(),
  snapshot jsonb not null check (
    jsonb_typeof(snapshot) = 'object' and
    snapshot ?& array['format','drafts'] and
    snapshot->>'format' = 'emvi-originals-1' and
    jsonb_typeof(snapshot->'drafts') = 'array' and
    jsonb_array_length(snapshot->'drafts') <= 30 and
    octet_length(snapshot::text) <= 200000
  )
);
alter table public.marketing_originals enable row level security;
revoke all on table public.marketing_originals from public, anon, authenticated;
grant select, insert, update(snapshot, revision) on public.marketing_originals to authenticated;
create policy marketing_originals_private on public.marketing_originals
for all to authenticated
using (owner_id = (select auth.uid()) and public.has_role((select auth.uid()), 'admin'::public.app_role))
with check (owner_id = (select auth.uid()) and public.has_role((select auth.uid()), 'admin'::public.app_role));
commit;

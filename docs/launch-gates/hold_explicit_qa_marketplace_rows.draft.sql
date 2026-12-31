-- Launch gate: preserve records and owner access; restrict publicly visible QA/seed records.
-- This migration must be rehearsed against a production-shaped staging schema first.
-- Restrictive policies are ANDed with existing permissive policies, so OR-combined
-- legacy public policies cannot re-expose the rows. Do not disable RLS or delete records.
create policy launch_artist_public_integrity on public.artist_for_hire_profiles
  as restrictive for select to anon, authenticated
  using (
    (auth.uid() is not null and auth.uid() = user_id)
    or (
      available_for_work is true
      and seed_tag is null
      and coalesce(headline, '') !~* '^[[:space:]]*QA([[:space:]_-]|$)'
    )
  );

create policy launch_salon_public_integrity on public.salon_sales
  as restrictive for select to anon, authenticated
  using (
    (auth.uid() is not null and auth.uid() = user_id)
    or (
      status in ('active', 'published')
      and seed_tag is null
      and (expires_at is null or expires_at > now())
      and (is_private is false or auth.uid() is not null)
      and coalesce(salon_name, '') !~* '^[[:space:]]*QA([[:space:]_-]|$)'
    )
  );

-- Rollback (only if explicitly authorized, because it restores the previous visibility):
-- drop policy launch_artist_public_integrity on public.artist_for_hire_profiles;
-- drop policy launch_salon_public_integrity on public.salon_sales;

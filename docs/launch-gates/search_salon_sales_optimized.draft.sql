-- DRAFT: production-shaped staging rehearsal required. Preserve RPC signature/return shape.
-- Explicit visibility predicates are defense-in-depth alongside the restrictive policies.
create or replace function public.search_salon_sales_optimized(
  search_text text default '', location_filter text default '',
  price_min numeric default 0, price_max numeric default 10000000,
  business_type_filter text default '', page_limit integer default 20, page_offset integer default 0
)
returns table(
  id uuid, salon_name text, city text, state text, asking_price numeric,
  business_type text, description_combined text, images text[],
  is_featured boolean, is_urgent boolean, created_at timestamptz
)
language sql
security invoker
set search_path = ''
as $function$
  select s.id,s.salon_name,s.city,s.state,s.asking_price,s.business_type,
    case when auth.uid() is not null then s.description_combined
      when length(s.description_combined)>200 then left(s.description_combined,200)||'...'
      else s.description_combined end,
    s.images,s.is_featured,s.is_urgent,s.created_at
  from public.salon_sales s
  where s.status='active'
    and s.seed_tag is null
    and (s.expires_at is null or s.expires_at > now())
    and (s.is_private is false or auth.uid() is not null)
    and coalesce(s.salon_name,'') !~* '^[[:space:]]*QA([[:space:]_-]|$)'
    and (coalesce(search_text,'')='' or
      s.salon_name ilike '%'||left(search_text,100)||'%' or
      s.description_combined ilike '%'||left(search_text,100)||'%' or
      s.city ilike '%'||left(search_text,100)||'%' or
      s.state ilike '%'||left(search_text,100)||'%')
    and (coalesce(location_filter,'')='' or
      s.city ilike '%'||left(location_filter,100)||'%' or s.state ilike '%'||left(location_filter,100)||'%')
    and s.asking_price between coalesce(price_min,0) and coalesce(price_max,10000000)
    and (coalesce(business_type_filter,'')='' or s.business_type=business_type_filter)
  order by s.is_featured desc, s.is_urgent desc, s.created_at desc, s.id
  limit least(greatest(coalesce(page_limit,20),1),50)
  offset least(greatest(coalesce(page_offset,0),0),10000);
$function$;

-- Follow-up NOT included in this migration: audit all clients selecting salon_sales.*;
-- replace anonymous direct-table access with a reviewed public projection before
-- revoking contact/address column access. This RPC alone cannot solve direct-table exposure.

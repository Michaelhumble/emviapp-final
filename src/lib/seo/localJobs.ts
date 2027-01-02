// Frontend and Edge sitemaps use the same location, role and freshness rules.
export { parseCityStateSlug, cityFromLocation, locationMatchesCity, citySearchText, isPublicSpecialty, PUBLIC_SPECIALTIES } from '../../../supabase/functions/_shared/localJobPolicy';
export type { City, PublicSpecialty } from '../../../supabase/functions/_shared/localJobPolicy';

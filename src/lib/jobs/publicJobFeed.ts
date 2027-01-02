import { isPublicFeedEligible } from '../../../supabase/functions/_shared/localJobPolicy';
export { LEGACY_JOB_WINDOW_MS, isPublicFeedEligible, freshnessFilter, jobExpiry } from '../../../supabase/functions/_shared/localJobPolicy';

/** Only map fields returned by the existing public-safe column projection.
 * Do not copy contact_info, raw metadata, or arbitrary row attributes. */
export function mapPublicJob(row: any) {
  return {
    id: row.id,
    title: /^estatician$/i.test(row.title) ? 'Esthetician' : row.title,
    description: row.description,
    company: '',
    location: row.location,
    compensation_type: row.compensation_type,
    compensation_details: row.compensation_details,
    salary_range: row.compensation_details,
    requirements: row.requirements,
    specialties: [],
    category: row.category,
    status: row.status,
    pricing_tier: row.pricing_tier || 'free',
    created_at: row.created_at,
    updated_at: row.updated_at,
    user_id: row.user_id,
    expires_at: row.expires_at,
    image_url: row.image_url,
    imageUrl: row.image_url,
    image: row.image_url,
    image_urls: row.image_urls,
    photos: row.photos,
    vietnamese_title: row.vietnamese_title,
    vietnamese_description: row.vietnamese_description,
    metadata: row.metadata, // alias of metadata_public in PUBLIC_JOB_COLUMNS
    contact_info: {},
  };
}

export function preparePublicFeed(rows: any[], now = Date.now()) {
  const seen = new Set<string>();
  return rows.filter(row => {
    if (!row || !isPublicFeedEligible(row, now) || seen.has(row.id)) return false;
    seen.add(row.id);
    return true;
  }).map(mapPublicJob);
}

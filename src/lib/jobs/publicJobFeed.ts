/** Keep the existing 30-day legacy listing window; expiry takes precedence.
 * Seed-tagged listings are held from the live feed pending provenance review.
 * Eligibility is not evidence of owner verification. */
export const LEGACY_JOB_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

type Listing = { id?: unknown; title?: unknown; status?: unknown; seed_tag?: unknown; created_at?: unknown; expires_at?: unknown };

const dateMillis = (value: unknown): number =>
  typeof value === 'string' && value.trim() !== '' ? Date.parse(value) : NaN;

export function isPublicFeedEligible(job: Listing, now = Date.now()): boolean {
  if (typeof job.id !== 'string' || !job.id || job.status !== 'active' || job.seed_tag != null) return false;
  if (typeof job.title === 'string' && /^\s*QA([\s_-]|$)/i.test(job.title)) return false;
  const created = dateMillis(job.created_at);
  if (!Number.isFinite(created) || created > now) return false;
  if (job.expires_at != null) {
    const expiry = dateMillis(job.expires_at);
    return Number.isFinite(expiry) && expiry > now;
  }
  return created > now - LEGACY_JOB_WINDOW_MS;
}

export function freshnessFilter(now = Date.now()): string {
  const current = new Date(now).toISOString();
  const cutoff = new Date(now - LEGACY_JOB_WINDOW_MS).toISOString();
  return `expires_at.gt.${current},and(expires_at.is.null,created_at.gt.${cutoff})`;
}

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

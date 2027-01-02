// Dependency-free shared rules for public job pages and sitemap inclusion.
export const LEGACY_JOB_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
const STATES = new Set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY PR VI GU AS MP'.split(' '));
type JobEligibility = { id?: unknown; title?: unknown; status?: unknown; seed_tag?: unknown; created_at?: unknown; expires_at?: unknown };

function timestamp(value: unknown): number {
  return typeof value === 'string' && value.trim() ? Date.parse(value) : NaN;
}

export function jobExpiry(job: JobEligibility): number {
  const created = timestamp(job.created_at);
  return job.expires_at == null ? created + LEGACY_JOB_WINDOW_MS : timestamp(job.expires_at);
}

export function isPublicFeedEligible(job: JobEligibility, now = Date.now()): boolean {
  if (typeof job.id !== 'string' || !job.id || job.status !== 'active' || job.seed_tag != null) return false;
  if (typeof job.title === 'string' && /^\s*QA([\s_-]|$)/i.test(job.title)) return false;
  const created = timestamp(job.created_at);
  const expires = jobExpiry(job);
  return Number.isFinite(created) && created <= now && Number.isFinite(expires) && expires > now;
}

export function freshnessFilter(now = Date.now()): string {
  return `expires_at.gt.${new Date(now).toISOString()},and(expires_at.is.null,created_at.gt.${new Date(now - LEGACY_JOB_WINDOW_MS).toISOString()})`;
}

export type City = { city: string; state: string; label: string; slug: string };
export function parseCityStateSlug(input?: string | null): City | null {
  if (!input) return null;
  const slug = input.trim().toLowerCase().replace(/\s+/g, '-').replace(/-+/g, '-')
    .replace(/\bsaint\b/g, 'st').replace(/\bfort\b/g, 'ft');
  const match = slug.match(/^([a-z]+(?:-[a-z]+)*)-([a-z]{2})$/);
  if (!match || match[1].length < 2 || !STATES.has(match[2].toUpperCase())) return null;
  const city = match[1].replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).replace(/^Ft /, 'Fort ');
  const state = match[2].toUpperCase();
  return { city, state, label: `${city}, ${state}`, slug };
}

/** Parse only an explicit US city/state. Do not guess from a ZIP, street, or unstructured string. */
export function cityFromLocation(location?: string | null): City | null {
  if (typeof location !== 'string') return null;
  const clean = location.trim().replace(/\b(St|Ft)\./gi, '$1').replace(/,?\s+(?:USA|US|United States)$/i, '');
  const match = clean.match(/(?:^|,)\s*([A-Za-z]+(?:[ -][A-Za-z]+)*)\s*,\s*([A-Za-z]{2})(?:\s+\d{5}(?:-\d{4})?)?$/);
  if (!match) return null;
  return parseCityStateSlug(`${match[1].replace(/\s+/g, '-')}-${match[2]}`);
}

export function locationMatchesCity(location: string | undefined | null, city: City | null): boolean {
  return !!city && cityFromLocation(location)?.slug === city.slug;
}

/** Query narrowing only; the final match uses the canonical parsed city. */
export function citySearchText(city: City): string {
  return city.city.replace(/^(?:St|Ft|Fort) /, '').replace(/\s+/g, '%');
}

export const PUBLIC_SPECIALTIES = ['nails','hair','barber','massage','skincare','makeup','brows-lashes','tattoo'] as const;
export type PublicSpecialty = typeof PUBLIC_SPECIALTIES[number];

export function specialty(category?: string | null): string {
  const value = category?.trim().toLowerCase() || '';
  if (/esthetic|aesthetic|skin/.test(value)) return 'skincare';
  if (/hair|stylist/.test(value)) return 'hair';
  if (/lash|brow/.test(value)) return 'brows-lashes';
  if (/nail|manicur|pedicur/.test(value)) return 'nails';
  return ['barber', 'massage', 'makeup', 'tattoo'].find(key => value.includes(key)) || value;
}

export function isPublicSpecialty(value: string): value is PublicSpecialty {
  return (PUBLIC_SPECIALTIES as readonly string[]).includes(value);
}

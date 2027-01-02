import { cityFromLocation, isPublicFeedEligible, jobExpiry } from '../../../supabase/functions/_shared/localJobPolicy.ts';

export type PublicJobSchemaInput = {
  id: string; title: string; description?: string; location?: string;
  company?: string; salonName?: string; status?: string; seed_tag?: unknown;
  created_at?: string; expires_at?: string; employment_type?: string;
  compensation_details?: string; salary_range?: string; requirements?: string;
  is_remote?: boolean;
};

// Only an explicit amount, currency and time unit. Never infer pay from tips,
// commission, a guarantee, an annualization, or a bare number.
function explicitSalary(raw?: string) {
  const match = raw?.trim().match(/^\$\s*([\d,]+(?:\.\d{1,2})?)(?:\s*(?:-|–|to)\s*\$?\s*([\d,]+(?:\.\d{1,2})?))?\s*(?:per\s+|\/\s*)(hour|hr|day|week|wk|month|mo|year|yr)$/i);
  if (!match) return undefined;
  const min = Number(match[1].replace(/,/g, ''));
  const max = match[2] ? Number(match[2].replace(/,/g, '')) : undefined;
  if (!Number.isFinite(min) || min <= 0 || (max != null && (!Number.isFinite(max) || max < min))) return undefined;
  const units: Record<string,string> = { hour:'HOUR', hr:'HOUR', day:'DAY', week:'WEEK', wk:'WEEK', month:'MONTH', mo:'MONTH', year:'YEAR', yr:'YEAR' };
  return { '@type': 'MonetaryAmount', currency: 'USD', value: { '@type': 'QuantitativeValue', ...(max != null && max > min ? { minValue: min, maxValue: max } : { value: min }), unitText: units[match[3].toLowerCase()] } };
}

/** Only emit on a publicly reviewed single-job page.
 * The caller must have already enforced contact/privacy review and show
 * the employer identity and other supplied fields on the page.
 */
export function buildPublicJobPosting(job: PublicJobSchemaInput, baseUrl = 'https://www.emvi.app', now = Date.now()) {
  if (!isPublicFeedEligible(job, now) || job.is_remote) return null;
  const title = job.title?.trim();
  const description = job.description?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const employer = (job.company || job.salonName)?.trim();
  const city = cityFromLocation(job.location);
  if (!title || !description || !employer || !city || /^(?:beauty salon|emviapp partner|unknown|unnamed|test|demo|sample|placeholder)$/i.test(employer)) return null;
  const employment = job.employment_type?.trim().toUpperCase().replace(/[ -]/g, '_');
  const employmentType = employment && ['FULL_TIME','PART_TIME','CONTRACTOR','TEMPORARY','INTERN','VOLUNTEER','PER_DIEM','OTHER'].includes(employment) ? employment : undefined;
  const salary = explicitSalary(job.compensation_details);
  return {
    '@context': 'https://schema.org', '@type': 'JobPosting',
    title, description,
    identifier: { '@type': 'PropertyValue', name: 'EmviApp Job ID', value: job.id },
    datePosted: new Date(job.created_at!).toISOString(),
    validThrough: new Date(jobExpiry(job)).toISOString(),
    hiringOrganization: { '@type': 'Organization', name: employer },
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: city.city, addressRegion: city.state, addressCountry: 'US' } },
    ...(employmentType ? { employmentType } : {}),
    ...(salary ? { baseSalary: salary } : {}),
    ...(job.requirements ? { qualifications: job.requirements } : {}),
    url: `${baseUrl}/jobs/${job.id}`
  };
}

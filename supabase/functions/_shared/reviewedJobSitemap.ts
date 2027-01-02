import { hasReviewedJobContact } from './reviewedJobVersions.ts';
import { freshnessFilter, isPublicFeedEligible, cityFromLocation, specialty, isPublicSpecialty } from './localJobPolicy.ts';

export type SitemapJob = { id: string; title: string; location: string; category: string; status: string; created_at: string; updated_at: string; expires_at?: string; seed_tag?: string };
const VERSION = (s?: string) => s?.replace(/\+00:00$/, 'Z') || '';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Public projection only, bounded batches, and exact reviewed version.
 * Missing review API -> retain only the existing exact version-only snapshot.
 */
export async function fetchReviewedCurrentJobs(client: any, now = Date.now()): Promise<SitemapJob[]> {
  const result: SitemapJob[] = [];
  const seen = new Set<string>();
  const pageSize = 100;
  const maxRows = 5000;
  for (let offset = 0; offset < maxRows; offset += pageSize) {
    const { data, error } = await client.from('jobs')
      .select('id,title,location,category,status,created_at,updated_at,expires_at,seed_tag')
      .eq('status', 'active').is('seed_tag', null).lte('created_at', new Date(now).toISOString())
      .or(freshnessFilter(now)).order('id', { ascending: true }).range(offset, offset + pageSize - 1);
    if (error) throw new Error('Unable to read public sitemap listings');
    const rows: SitemapJob[] = data || [];
    const candidates = rows.filter(row => UUID.test(row.id) && !!row.title?.trim() && !!row.location?.trim() &&
      !!VERSION(row.updated_at) && isPublicFeedEligible(row, now) && !seen.has(row.id));
    if (candidates.length) {
      const reviews = await client.rpc('marketplace_reviewed_job_versions', { listing_ids: candidates.map(row => row.id) });
      const missingReviewApi = reviews.error && ['PGRST202','42883'].includes(reviews.error.code);
      if (reviews.error && !missingReviewApi) throw new Error('Unable to verify public sitemap listings');
      const versions = new Map((reviews.data || []).map((row: {id: string; updated_at: string}) => [row.id, VERSION(row.updated_at)]));
      for (const row of candidates) {
        const reviewed = missingReviewApi ? hasReviewedJobContact(row) : versions.get(row.id) === VERSION(row.updated_at);
        if (reviewed && !seen.has(row.id)) {
          result.push(row); seen.add(row.id);
        }
      }
    }
    if (rows.length < pageSize) break;
  }
  return result;
}

export function citySitemapPaths(jobs: SitemapJob[], roleOnly = false): string[] {
  const paths = new Set<string>();
  for (const job of jobs) {
    const city = cityFromLocation(job.location);
    if (!city) continue;
    if (!roleOnly) paths.add(`/jobs/${city.slug}`);
    const role = specialty(job.category);
    if (isPublicSpecialty(role)) paths.add(`/jobs/${role}/${city.slug}`);
  }
  return [...paths].sort();
}

export function sitemapXml(paths: string[], base = 'https://www.emvi.app'): string {
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map(path => `  <url><loc>${base}${path}</loc></url>`), '</urlset>'].join('\n');
}

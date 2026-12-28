/** Public homepage eligibility follows the existing jobs page's 30-day fallback. */
export interface HomepageJob {
  id: string;
  title: string;
  vietnamese_title?: string | null;
  location?: string | null;
  status: string;
  seed_tag?: string | null;
  created_at: string;
  expires_at?: string | null;
}

export function selectHomepageJobs(rows: HomepageJob[], now = Date.now()): HomepageJob[] {
  return rows.filter(row => {
    if (row.status !== 'active' || row.seed_tag != null) return false;
    if (row.expires_at) return Date.parse(row.expires_at) > now;
    return Date.parse(row.created_at) > now - 30 * 24 * 60 * 60 * 1000;
  }).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, 4);
}

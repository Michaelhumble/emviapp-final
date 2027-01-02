// Public review snapshot only. Keep names, phone numbers and account details
// out of the bundle. Re-screen a changed row before including it again.
// A review checks contact plausibility, not phone ownership or availability.
type Version = { id: string; updated_at?: string | null };
const sales = new Map<string, string>();

function matches(row: Version, reviewed: Map<string, string>) {
  const expected = reviewed.get(row.id);
  return !!expected && !!row.updated_at && row.updated_at.replace(/\+00:00$/, 'Z') === expected;
}
export { hasReviewedJobContact } from '../../../supabase/functions/_shared/reviewedJobVersions';
export function hasReviewedSalonContact(row: Version & {
  salon_name?: string | null; city?: string | null; state?: string | null;
  asking_price?: number | null; status?: string | null; seed_tag?: string | null;
  expires_at?: string | null; is_private?: boolean | null;
}) {
  return row.status === 'active' && row.seed_tag == null && row.is_private === false &&
    (!row.expires_at || Date.parse(row.expires_at) > Date.now()) &&
    !!row.salon_name?.trim() && !/\b(unnamed|probe|test|demo|sample|qa|placeholder)\b/i.test(row.salon_name) &&
    !!row.city?.trim() && !!row.state?.trim() && Number(row.asking_price) > 0 && matches(row, sales);
}

export { specialty } from '../../../supabase/functions/_shared/localJobPolicy';

// Public review snapshot only. Keep names, phone numbers and account details
// out of the bundle. Re-screen a changed row before including it again.
// A review checks contact plausibility, not phone ownership or availability.
type Version = { id: string; updated_at?: string | null };
const jobs = new Map([
  ['830e71a5-a3d6-4ccb-b5d9-529c8d216790', '2026-12-03T21:11:11.646363Z'],
  ['cabaa650-d540-408e-bd07-f85496c1dd70', '2026-12-03T21:16:54.377359Z'],
]);
const sales = new Map<string, string>();

function matches(row: Version, reviewed: Map<string, string>) {
  const expected = reviewed.get(row.id);
  return !!expected && !!row.updated_at && row.updated_at.replace(/\+00:00$/, 'Z') === expected;
}
export const hasReviewedJobContact = (row: Version) => matches(row, jobs);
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

export function specialty(category?: string | null) {
  const value = category?.trim().toLowerCase() || '';
  if (/esthetic|aesthetic|skin/.test(value)) return 'skincare';
  if (/hair|stylist/.test(value)) return 'hair';
  if (/lash|brow/.test(value)) return 'brows-lashes';
  if (/nail|manicur|pedicur/.test(value)) return 'nails';
  return ['barber', 'massage', 'makeup', 'tattoo'].find(key => value.includes(key)) || value;
}

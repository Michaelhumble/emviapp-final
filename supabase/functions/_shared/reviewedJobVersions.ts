// Existing public version-only fallback. No contact details are stored here.
type Version = { id: string; updated_at?: string | null };
const jobs = new Map([
  ['830e71a5-a3d6-4ccb-b5d9-529c8d216790', '2026-12-03T21:11:11.646363Z'],
  ['cabaa650-d540-408e-bd07-f85496c1dd70', '2026-12-03T21:16:54.377359Z'],
]);
export function hasReviewedJobContact(row: Version): boolean {
  const expected = jobs.get(row.id);
  return !!expected && !!row.updated_at && row.updated_at.replace(/\+00:00$/, 'Z') === expected;
}

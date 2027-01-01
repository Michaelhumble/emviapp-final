import { supabase } from '@/integrations/supabase/client';
import { hasReviewedJobContact } from './reviewedListings';
import type { SalonSale } from '@/types/salonSale';

type Version = { id: string; updated_at?: string | null };
const missingRpc = (error: { code?: string }) => error.code === 'PGRST202' || error.code === '42883';

// On the current review deployment the database change is not applied.
// Retain only the previously screened snapshot until the server review API exists.
export async function reviewedJobs<T extends Version>(rows: T[]): Promise<T[]> {
  if (!rows.length) return [];
  const { data, error } = await (supabase as any).rpc('marketplace_reviewed_job_versions', {
    listing_ids: rows.map(row => row.id).slice(0, 100),
  });
  if (error) {
    if (missingRpc(error)) return rows.filter(hasReviewedJobContact);
    throw error;
  }
  const versions = new Map<string, string>((data || []).map((row: Version) => [
    row.id, row.updated_at?.replace(/\+00:00$/, 'Z') || '',
  ]));
  return rows.filter(row => !!row.updated_at && versions.get(row.id) === row.updated_at.replace(/\+00:00$/, 'Z'));
}

export async function reviewedSalons(limit = 50, id: string | null = null): Promise<SalonSale[]> {
  const { data, error } = await (supabase as any).rpc('marketplace_reviewed_salons', { page_limit: limit, listing_id: id });
  if (error) {
    // There are no approved sales in the existing review snapshot.
    if (missingRpc(error)) return [];
    throw error;
  }
  return data || [];
}

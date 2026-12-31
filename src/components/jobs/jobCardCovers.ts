import { jobCovers } from '@/lib/images';
import { industryFor } from './BeautyIndustries';

// These assets are illustrative only. Never write them back to a listing or its gallery.
const artworkRoot = '/images/job-specialties/';
export const isIllustration = (url: string) => url.startsWith(artworkRoot);

type Row = { id: string; category?: string | null };

export function cardCovers(jobs: Row[]) {
  const result = jobCovers(jobs);
  const used = new Set([...result.values()].flat());
  // Give listings without a photo first choice. Allocate one image per card before
  // assigning spares for failed downloads. Never recycle a cover in the same grid.
  const rows = jobs.map(job => ({
    id: job.id,
    specialty: industryFor(job.category)?.id,
    urls: result.get(job.id)!,
  })).sort((a, b) => a.urls.length - b.urls.length || a.id.localeCompare(b.id));
  for (let round = 0; round < 4; round++) {
    for (const { specialty, urls } of rows) {
      if (!specialty) continue;
      for (let i = 1; i <= 4; i++) {
        const url = artworkRoot + specialty + '-' + i + '.webp';
        if (used.has(url)) continue;
        used.add(url);
        urls.push(url);
        break;
      }
    }
  }
  return result;
}

export function visibleCover(candidates: string[], failed: string[]) {
  return candidates.find(url => !failed.includes(url));
}

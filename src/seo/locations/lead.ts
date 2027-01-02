import { CITIES } from './seed';

export function findCitySeed(slug?: string) {
  if (!slug) return null;
  const s = slug.toLowerCase();
  return CITIES.find(c => c.slug === s) || null;
}

export function buildLeadCopy(opts: { city: string; state: string; role?: string; countJobs?: number; countArtists?: number; slug?: string }): string {
  const { city, state, role, countJobs } = opts;
  const area = city && state ? `${city}, ${state}` : 'your area';
  const specialty = role ? role.replace(/-/g, ' ') : 'beauty';
  const intro = countJobs === undefined ? `Explore ${specialty} jobs in ${area}.` :
    countJobs === 0 ? `No current ${specialty} openings are listed in ${area} yet.` :
    `Browse current ${specialty} openings in ${area}.`;
  return `${intro} Compare the services, location and details on each listing before applying. Salon owners can post an opening, and job seekers can explore other locations on EmviApp.`;
}

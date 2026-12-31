// Preserve signed queries. Resolve public storage paths without guessing private buckets.
export function listingPhotos(...sources: unknown[]): string[] {
  const urls = new Set<string>();
  function add(value: unknown) {
    if (Array.isArray(value)) { value.forEach(add); return; }
    if (value && typeof value === 'object') {
      const item = value as Record<string, unknown>;
      add(item.photo_url ?? item.url ?? item.publicUrl ?? item.src);
      return;
    }
    if (typeof value !== 'string') return;
    const raw = value.trim();
    if (!raw || /[\\\x00-\x1f]/.test(raw)) return;
    if (/^\/public\/(?!\/)/.test(raw)) { urls.add(raw.slice(7)); return; }
    if (/^(lovable-uploads|images|assets)\//.test(raw)) { urls.add('/' + raw); return; }
    if (/^\/(?!\/)/.test(raw)) { urls.add(raw); return; }
    try {
      const url = new URL(raw);
      if (url.protocol !== 'https:' || url.username || url.password) return;
      if (url.hostname.endsWith('.supabase.co') && url.pathname.startsWith('/storage/v1/object/public/')) {
        const clean = url.pathname.replace(/\/{2,}/g, '/');
        if (clean !== url.pathname) {
          const fixed = new URL(url);
          fixed.pathname = clean;
          urls.add(fixed.href);
          return;
        }
      }
      urls.add(url.href);
    } catch { /* skip invalid entries */ }
  }
  sources.forEach(add);
  return [...urls];
}

export function normalizeJobPhotos(job: any): string[] {
  const metadata = job?.metadata_public ?? job?.metadata;
  return listingPhotos(job?.image_url, job?.image_urls, job?.photos, job?.imageUrl, job?.image,
    metadata?.image_url, metadata?.image_urls, metadata?.photos);
}

// Prefer unique covers without modifying the full detail galleries.
export function jobCovers(jobs: { id: string }[]) {
  const used = new Set<string>();
  const result = new Map<string, string[]>();
  const rows = jobs.map(job => ({ job, photos: normalizeJobPhotos(job) }));
  for (const {job, photos} of rows.sort((a, b) => a.photos.length - b.photos.length)) {
    const cover = photos.find(photo => !used.has(photo));
    if (cover) used.add(cover);
    result.set(job.id, cover ? [cover] : []);
  }
  for (const {job, photos} of rows) {
    for (const photo of photos) if (!used.has(photo)) {
      result.get(job.id)?.push(photo);
      used.add(photo);
    }
  }
  return result;
}

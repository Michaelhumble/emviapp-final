import React, { useState } from 'react';
import { specialty } from '@/lib/marketplace/reviewedListings';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';

const examples: Record<string, string> = {
  skincare: '/lovable-uploads/a2f35b0f-1ec9-4fe2-84ae-182f79438143.webp',
  hair: '/lovable-uploads/a779fd52-67f9-4a9a-8870-8db61030a29e.webp',
};

export function JobCover({ job }: { job: {
  category?: string | null; image_url?: unknown; image_urls?: unknown; photos?: unknown;
} }) {
  const vi = useLanguagePreference() === 'vi';
  const [failed, setFailed] = useState<string[]>([]);
  const original = [job.image_url, job.image_urls, job.photos].flat().find(
    (url): url is string => typeof url === 'string' && /^(https:\/\/|\/(?!\/))/.test(url) && !failed.includes(url)
  );
  const src = original || examples[specialty(job.category)];
  if (!src || failed.includes(src)) return null;
  return <div className="relative aspect-[16/9] overflow-hidden rounded-t-[inherit] bg-muted">
    <img key={src} src={src} alt="" loading="lazy" decoding="async"
      className="absolute inset-0 h-full w-full object-cover" onError={() => setFailed(prev => [...prev, src])} />
    {!original && <span className="absolute bottom-3 left-3 rounded-full bg-black/75 px-3 py-1 text-xs font-medium text-white">
      {vi ? 'Ảnh minh họa' : 'Illustrative photo'}
    </span>}
  </div>;
}

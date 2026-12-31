import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Star } from 'lucide-react';
import type { Job } from '@/types/job';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { currentOpening } from '@/lib/jobs/visitor';
import { normalizeJobPhotos } from '@/lib/images';
import { artwork, paidBadge, specialtyFor } from '@/lib/jobs/specialties';
import './job-card.css';

type Listing = {
  id: string; title: string; category?: string | null; location?: string | null;
  created_at?: string | null; expires_at?: string | null; status?: string | null;
  seed_tag?: string | null; description?: string | null; compensation_details?: string | null;
  vietnamese_title?: string | null; vietnamese_description?: string | null;
  image_url?: string | null; photos?: unknown; image_urls?: unknown; metadata?: unknown;
  pricing_tier?: string | null; payment_status?: string | null;
};

function Cover({ photo, fallback, vi }: {photo?: string; fallback: string; vi: boolean}) {
  const [failed, setFailed] = useState<string[]>([]);
  const src = [photo, fallback, '/lovable-uploads/bb5c8292-c127-4fd2-9663-c65d596b135d.png']
    .find(value => value && !failed.includes(value));
  return <>
    {src && <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer"
      onError={() => setFailed(old => [...old, src])} />}
    {src && src !== photo && <span className="opening-art">{vi ? 'Hình minh họa' : 'Illustration'}</span>}
  </>;
}

export function JobCard({ job, preview = false, sample = false, localPhoto }: {
  job: Listing; preview?: boolean; sample?: boolean; localPhoto?: string; onRenew?: (job: Job) => void;
}) {
  const vi = useLanguagePreference() === 'vi';
  if (!preview && !currentOpening(job)) return null;
  const specialty = specialtyFor(job.category);
  const badge = !preview && paidBadge(job.pricing_tier, job.payment_status);
  const meta = job.metadata as { salon_name?: unknown; employment_type?: unknown } | null;
  const company = typeof meta?.salon_name === 'string' ? meta.salon_name.trim() : '';
  const schedule = typeof meta?.employment_type === 'string' ? meta.employment_type : '';
  const hours = ({'full-time': vi ? 'Toàn thời gian' : 'Full-time', 'part-time': vi ? 'Bán thời gian' : 'Part-time',
    flexible: vi ? 'Linh hoạt' : 'Flexible', contract: vi ? 'Hợp đồng' : 'Contract'} as Record<string,string>)[schedule];
  const photo = localPhoto || [...normalizeJobPhotos(job), ...normalizeJobPhotos(meta)]
    .find(url => /^https:\/\//i.test(url) || /^\/(?![\\/])/.test(url));
  const fallback = artwork(job.category, job.location?.trim() || job.category || '');
  const content = <>
    <div className="opening-cover">
      <Cover key={JSON.stringify([photo, fallback])} photo={photo} fallback={fallback} vi={vi} />
      <span className="opening-label">{badge && <Star size={14} aria-hidden />}{badge ||
        (specialty ? (vi ? specialty.vi : specialty.en) : job.category || (vi ? 'Việc làm' : 'Hiring'))}</span>
    </div>
    <div className="opening-body">
      {company && <div className="opening-company">{company}</div>}
      <h3>{(vi && job.vietnamese_title) || job.title}</h3>
      <div className="opening-location"><MapPin size={16} aria-hidden />{[job.location, typeof hours === 'string' && hours].filter(Boolean).join(' · ')}</div>
      <div className="opening-pay">{job.compensation_details?.trim() || (vi ? 'Liên hệ để biết mức lương' : 'Contact for pay details')}</div>
      <div className="opening-copy">{(vi && job.vietnamese_description) || job.description}</div>
      {job.created_at && <time dateTime={job.created_at}>{vi ? 'Ngày đăng ' : 'Posted '}{new Date(job.created_at).toLocaleDateString(vi ? 'vi-VN' : 'en-US')}</time>}
      <span className="opening-action">{sample ? (vi ? 'Tin minh họa' : 'Sample listing') : vi ? 'Xem tin và ứng tuyển miễn phí' : 'View job & apply free'} {!sample && <ArrowRight size={17} aria-hidden />}</span>
    </div>
  </>;
  return <article className="opening-card" data-tier={badge || 'standard'} data-job-id={preview ? undefined : job.id}
    data-listing-id={preview ? undefined : job.id} id={preview ? undefined : 'opening-' + job.id}>
    {preview ? <div className="opening-inner">{content}</div> :
      <Link className="opening-inner" to={'/jobs/' + job.id}>{content}</Link>}
  </article>;
}

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Wallet } from 'lucide-react';
import { Job } from '@/types/job';
import { cardCovers, isIllustration, visibleCover } from './jobCardCovers';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { industryFor } from './BeautyIndustries';

type Listing = Pick<Job, 'id' | 'title'> & Partial<Job> & {
  metadata?: unknown;
  photos?: unknown;
};

function payLabel(value: unknown) {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return '$' + value.toLocaleString('en-US');
  if (value && typeof value === 'object' && 'min' in value && 'max' in value &&
      typeof value.min === 'number' && typeof value.max === 'number') {
    return '$' + value.min.toLocaleString('en-US') + ' – $' + value.max.toLocaleString('en-US');
  }
  return '';
}

export function JobCard({ job, covers }: { job: Listing; covers?: string[]; onRenew?: (job: Job) => void }) {
  const vi = useLanguagePreference() === 'vi';
  const industry = industryFor(job.category);
  const label = industry ? (vi ? industry.vi : industry.en) : job.category || (vi ? 'Làm đẹp' : 'Beauty');
  const title = (vi && job.vietnamese_title) || job.title;
  const pay = payLabel(job.compensation_details) || payLabel(job.salary_range);
  const images = covers ?? cardCovers([job]).get(job.id) ?? [];
  const [failed, setFailed] = useState<string[]>([]);
  const photo = visibleCover(images, failed);
  const posted = Date.parse(job.created_at || '');
  const date = Number.isFinite(posted) ? new Date(posted).toLocaleDateString(vi ? 'vi-VN' : 'en-US', {month:'short',day:'numeric'}) : '';
  return <article data-job-id={job.id} data-listing-id={job.id} className="h-full min-w-0">
    <Link to={'/jobs/' + encodeURIComponent(job.id)}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-left shadow-sm transition-shadow hover:shadow-lg focus-visible:ring-2 focus-visible:ring-primary">
      {photo && <div className="relative aspect-[2/1] overflow-hidden bg-muted">
        <img key={photo} loading="lazy" decoding="async" referrerPolicy="no-referrer" alt="" src={photo}
          onError={() => setFailed(previous => previous.includes(photo) ? previous : [...previous, photo])}
          className="absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
        {isIllustration(photo) && <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-3 py-1 text-xs font-medium text-white">
          {vi ? 'Hình minh họa' : 'Illustrative photo'}
        </span>}
      </div>}
      <div className="flex flex-1 flex-col gap-3 p-5 [overflow-wrap:anywhere]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="rounded-full bg-primary/10 px-3 py-1 font-semibold text-primary">{label}</span>
          {date && <span className="text-muted-foreground">{date}</span>}
        </div>
        <h3 className="font-inter text-xl font-semibold leading-snug text-foreground">{title}</h3>
        {job.company && job.company !== job.title && <p className="text-sm text-foreground">{job.company}</p>}
        {job.location && <p className="flex items-start gap-2 text-sm text-muted-foreground"><MapPin className="mt-0.5 shrink-0" size={16}/>{job.location}</p>}
        {pay && <p className="flex items-start gap-2 text-sm font-medium text-foreground"><Wallet className="mt-0.5 shrink-0" size={16}/>{pay}</p>}
        <div className="mt-auto pt-2">
          <span className="flex min-h-11 items-center justify-between gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            {vi ? 'Xem tin và ứng tuyển' : 'View job & apply'}<ArrowRight size={17}/>
          </span>
        </div>
      </div>
    </Link>
  </article>;
}

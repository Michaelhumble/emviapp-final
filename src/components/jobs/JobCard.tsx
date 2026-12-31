import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, MapPin, Wallet } from 'lucide-react';
import { Job } from '@/types/job';
import { normalizeJobPhotos } from '@/lib/images';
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

export function JobCard({ job }: { job: Listing; onRenew?: (job: Job) => void }) {
  const vi = useLanguagePreference() === 'vi';
  const industry = industryFor(job.category);
  const Icon = industry?.icon ?? Briefcase;
  const label = industry ? (vi ? industry.vi : industry.en) : job.category || (vi ? 'Làm đẹp' : 'Beauty');
  const title = (vi && job.vietnamese_title) || job.title;
  const pay = payLabel(job.compensation_details) || payLabel(job.salary_range);
  const images = [...new Set([...normalizeJobPhotos(job), ...normalizeJobPhotos(job.metadata)])]
    .filter(url => /^(https:\/\/|\/(?![\/\\]))/i.test(url));
  const [failed, setFailed] = useState<string[]>([]);
  const photo = images.find(url => !failed.includes(url));
  const posted = Date.parse(job.created_at || '');
  const date = Number.isFinite(posted) ? new Date(posted).toLocaleDateString(vi ? 'vi-VN' : 'en-US', {month:'short',day:'numeric'}) : '';
  return <article data-job-id={job.id} data-listing-id={job.id} className="h-full min-w-0">
    <Link to={'/jobs/' + encodeURIComponent(job.id)}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-left shadow-sm transition-shadow hover:shadow-lg focus-visible:ring-2 focus-visible:ring-primary">
      <div className="relative grid aspect-[2/1] place-items-center overflow-hidden bg-gradient-to-br from-primary/15 via-muted to-primary/5 text-primary">
        {photo ? <img loading="lazy" decoding="async" referrerPolicy="no-referrer" alt="" src={photo}
          onError={() => setFailed(previous => [...previous, photo])}
          className="absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" /> :
          <div aria-hidden className="relative grid size-20 place-items-center rounded-full bg-card/80 shadow-sm">
            <span className="absolute size-28 rounded-full border border-primary/20" />
            <span className="absolute size-40 rounded-full border border-primary/10" />
            <Icon size={36} strokeWidth={1.5}/>
          </div>}
      </div>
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

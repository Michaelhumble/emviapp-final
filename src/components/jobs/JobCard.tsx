import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import type { Job } from '@/types/job';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { currentOpening } from '@/lib/jobs/visitor';

interface JobCardProps {
  job: Job & { vietnamese_title?: string | null; vietnamese_description?: string | null };
  onRenew?: (job: Job) => void;
}

export function JobCard({ job }: JobCardProps) {
  const vi = useLanguagePreference() === 'vi';
  if (!currentOpening(job)) return null;
  return (
    <article data-job-id={job.id} data-listing-id={job.id} id={'opening-' + job.id}>
      <Link to={'/jobs/' + job.id} state={{ fromGlobalJobs: true }}
        className="group flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-primary">
        <div className="flex flex-wrap justify-between gap-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2"><MapPin size={16} aria-hidden />{job.location}</span>
          {job.created_at && <time dateTime={job.created_at}>{new Date(job.created_at).toLocaleDateString(vi ? 'vi-VN' : 'en-US')}</time>}
        </div>
        <h2 className="break-words text-xl font-semibold">{(vi && job.vietnamese_title) || job.title}</h2>
        {job.compensation_details && <p className="break-words font-medium">{job.compensation_details}</p>}
        <p className="line-clamp-3 break-words text-muted-foreground">{(vi && job.vietnamese_description) || job.description}</p>
        <span className="mt-auto flex items-center gap-2 pt-3 font-semibold text-primary">
          {vi ? 'Xem tin và ứng tuyển miễn phí' : 'View job & apply free'} <ArrowRight size={18} aria-hidden />
        </span>
      </Link>
    </article>
  );
}

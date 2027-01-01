import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { useOptimizedJobsData } from '@/hooks/useOptimizedJobsData';
import { specialty } from '@/lib/marketplace/reviewedListings';
import { JobCard } from '@/components/jobs/JobCard';
import SalonInspiration from './SalonInspiration';
import { Button } from '@/components/ui/button';

const labels = {
  nails: ['Nail jobs', 'Việc làm nail'],
  hair: ['Hair stylist jobs', 'Việc làm tóc'],
  barber: ['Barber jobs', 'Việc làm tóc nam'],
  massage: ['Massage jobs', 'Việc làm massage'],
  skincare: ['Skincare jobs', 'Việc làm chăm sóc da'],
  makeup: ['Makeup artist jobs', 'Việc làm trang điểm'],
  'brows-lashes': ['Brow & lash jobs', 'Việc làm chân mày & mi'],
  tattoo: ['Tattoo jobs', 'Việc làm xăm nghệ thuật'],
} as const;

export type Specialty = keyof typeof labels;
export default function ReviewedSpecialtyPage({ industry, citySlug }: { industry: Specialty; citySlug?: string }) {
  const vi = useLanguagePreference() === 'vi';
  const cityParts = citySlug?.toLowerCase().split('-') || [];
  const state = cityParts.length > 1 ? cityParts[cityParts.length - 1] : '';
  const city = cityParts.slice(0,-1).join(' ');
  const cityLabel = city ? city.replace(/\b\w/g, c => c.toUpperCase()) + ', ' + state.toUpperCase() : '';
  const heading = labels[industry][vi ? 1 : 0] + (cityLabel ? (vi ? ' tại ' : ' in ') + cityLabel : '');
  const { jobs, loading, error, refresh } = useOptimizedJobsData({ limit: 100 });
  const matches = jobs.filter(job => specialty(job.category) === industry && (!cityLabel || (job.location || '').toLowerCase().includes(city + ', ' + state)));
  return <section className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
    <Helmet><title>{heading} | EmviApp</title><meta name="description" content={vi ? 'Tìm việc làm và tuyển thợ trên EmviApp.' : 'Explore current beauty job opportunities and share your salon with professionals on EmviApp.'} /></Helmet>
    <Link to="/jobs" className="mb-5 inline-flex min-h-11 items-center text-primary">{vi ? '← Tất cả việc làm' : '← Browse all jobs'}</Link>
    <h1 className="font-playfair text-4xl font-semibold sm:text-5xl">{heading}</h1>
    <p className="mt-3 text-muted-foreground">{vi ? 'Khám phá cơ hội mới và tìm đồng nghiệp phù hợp.' : 'Find your next opportunity and connect with a team that fits.'}</p>
    <div aria-live="polite" className="mt-6">
      {loading ? <p role="status">{vi ? 'Đang tải…' : 'Loading…'}</p> : error ?
        <div role="alert"><p>{vi ? 'Chưa tải được việc làm.' : 'Unable to load jobs.'}</p><Button variant="outline" onClick={refresh}>{vi ? 'Thử lại' : 'Try again'}</Button></div> :
        matches.length ? <div className="grid gap-5 sm:grid-cols-2">{matches.map(job => <JobCard key={job.id} job={job} />)}</div> :
        <p className="rounded-2xl border border-border p-5 text-muted-foreground">{vi ? 'Hiện chưa có tin tuyển dụng mới trong ngành này.' : 'No current openings match this specialty and location yet.'}</p>}
    </div>
    <SalonInspiration only={industry} />
  </section>;
}

import { ArrowLeft, MapPin } from 'lucide-react';
import { useAuth } from '@/context/auth';
import { artwork, paidBadge, specialtyFor } from '@/lib/jobs/specialties';
import ShareOpening from '@/components/jobs/ShareOpening';
import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { currentOpening } from '@/lib/jobs/visitor';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import JobLoadingState from '@/components/jobs/JobLoadingState';
import { Job } from '@/types/job';
import { supabaseBypass } from '@/types/supabase-bypass';

import { normalizeJobPhotos } from '@/lib/images';
import JobPhotoGallery from '@/components/jobs/JobPhotoGallery';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { Helmet } from 'react-helmet-async';
import { jobPostingJsonLd, type JobPostingData } from "@/lib/seo/jsonld";
import { SITE_BASE_URL } from '@/config/seo';
import { PUBLIC_JOB_COLUMNS } from '@/lib/jobs/publicJobColumns';
import ApplyFreeDialog from '@/components/jobs/ApplyFreeDialog';
import { takePendingApplication } from '@/lib/jobs/applicationDraft';

const JobDetailPage = () => {
  const params = useParams();
  const jobId = params.jobId || params.id || params.cityState;
  const navigate = useNavigate();
  const location = useLocation();
  const vi = useLanguagePreference() === 'vi';
  const { isSignedIn, loading: authLoading } = useAuth();
  const [applyingTo, setApplyingTo] = useState<string>();
  const { data: job, isLoading: loading, isError, refetch } = useQuery({
    queryKey: ['visitor-opening', jobId],
    enabled: Boolean(jobId),
    queryFn: async () => {
      const { data, error } = await supabaseBypass.from('jobs').select(PUBLIC_JOB_COLUMNS)
        .eq('id', jobId).is('seed_tag', null)
        .maybeSingle();
      if (error) throw error;
      if (!data || !['active', 'expired', 'closed', 'filled'].includes(data.status ?? '')) return null;
      return { ...data, salary_range: data.compensation_details } as unknown as Job & {
        payment_status?: string | null;
        metadata?: {salon_name?:string};
        vietnamese_description?: string | null;
        vietnamese_title?: string | null;
      };
    },
    refetchInterval: 60000,
    retry: 1,
  });

  useEffect(() => {
    if (jobId && job && currentOpening(job) && takePendingApplication() === jobId) {
      setApplyingTo(jobId);
    }
  }, [jobId, job]);

  const handleBack = () => {
    if (location.key === 'default') navigate('/jobs');
    else navigate(-1);
  };

  const handleApply = () => {
    if (job && currentOpening(job)) setApplyingTo(jobId);
  };


  const isNewJob = (createdAt: string) => {
    const jobDate = new Date(createdAt);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return jobDate > sevenDaysAgo;
  };

  // Hooks must run before any early return (fixes "rendered more hooks" crash
  // when a job resolves after the loading/not-found states).
  const photos = useMemo(() => (job ? Array.from(new Set([...normalizeJobPhotos(job), ...normalizeJobPhotos(job.metadata)])).filter(url => /^https:\/\//i.test(url) || /^\/(?![\\/])/.test(url)) : []), [job]);

  if (loading) {
    return <JobLoadingState />;
  }

  if (isError) return <div role="alert" className="mx-auto max-w-xl p-10">
    <p>{vi ? 'Chưa tải được tin này.' : 'We couldn’t load this job.'}</p>
    <Button onClick={() => refetch()}>{vi ? 'Thử lại' : 'Try again'}</Button>
  </div>;

  if (!job) {
    const canonicalUrl = `${SITE_BASE_URL}/jobs/${jobId || 'not-found'}`;
    return (
      <>
        <Helmet>
          <title>Job Not Found | EmviApp</title>
          <meta name="description" content="This job listing may have expired or been removed." />
          <meta name="robots" content="noindex, follow" />
          <link rel="canonical" href={canonicalUrl} />
        </Helmet>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
          <div className="container mx-auto px-4 py-16">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Job Not Found</h1>
              <p className="text-gray-600 mb-8">This job listing may have expired or been removed.</p>
              <div className="space-x-4">
                <Button onClick={handleBack} variant="outline">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Go Back
                </Button>
                <Button onClick={() => navigate('/jobs')}>
                  View All Jobs
                </Button>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  const isExpired = !currentOpening(job);
  const badge = !isExpired && paidBadge(job.pricing_tier, job.payment_status);
  const specialty = specialtyFor(job.category);
  const displayTitle = (vi && job.vietnamese_title) || job.title;
  const illustration = artwork(job.category, job.location?.trim() || job.category || '');
  const socialPhoto = new URL(photos[0] || illustration, window.location.origin).href;
  const company = typeof job.metadata?.salon_name === 'string' ? job.metadata.salon_name : '';


  // City / role context used for breadcrumbs, internal links and the
  // "this job expired — see current jobs" experience.
  const roleSlug = (job.category || '').trim().toLowerCase().replace(/\s+/g, '-');
  const cityStateSlug = (() => {
    const loc = (job.location || '').trim();
    const m = loc.match(/^([^,]+),\s*([A-Za-z]{2})\b/);
    if (!m) return '';
    return `${m[1].trim().toLowerCase().replace(/\s+/g, '-')}-${m[2].toLowerCase()}`;
  })();
  const cityLabel = (job.location || '').split(',')[0]?.trim() || '';
  // Canonical city hub is /jobs/{city-state} (see CityJobsLanding canonical).
  const cityJobsHref = cityStateSlug ? `/jobs/${cityStateSlug}` : '/jobs';
  const roleCityJobsHref = roleSlug && cityStateSlug ? `/jobs/${roleSlug}/${cityStateSlug}` : cityJobsHref;
  const roleLabel = job.category ? job.category.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Beauty';


  const breadcrumbItems = [
    { name: 'Home', href: '/' },
    { name: 'Jobs', href: '/jobs' },
    // Internal links from the job up to its city / role hub pages.
    ...(cityStateSlug ? [{ name: `${cityLabel} Jobs`, href: cityJobsHref }] : []),
    ...(cityStateSlug && roleSlug ? [{ name: `${roleLabel} Jobs in ${cityLabel}`, href: roleCityJobsHref }] : []),
    { name: job.title, href: `/jobs/${job.id}`, current: true }
  ];

  // Build comprehensive SEO data
  const baseUrl = SITE_BASE_URL || 'https://www.emvi.app';
  const canonicalUrl = `${baseUrl}/jobs/${job.id}`;
  const title = `${job.title} - ${job.location || 'Beauty Job'} | EmviApp`;
  const description = isExpired ? 'This opening is closed.' : job.description 
    ? `${job.description.slice(0, 140)}... Apply now on EmviApp.`
    : `Apply for ${job.title} position in ${job.location || 'multiple locations'}.`;

  // Build JobPosting JSON-LD props
  const jobData: JobPostingData = {
    id: job.id,
    title: job.title,
    description: job.description,
    location: job.location,
    salary_range: job.salary_range || job.compensation_details,
    company: job.company,
    salonName: (job as any).salonName,
    created_at: job.created_at,
    expires_at: job.expires_at,
    employment_type: job.employment_type,
    requirements: job.requirements,
    compensation_details: job.compensation_details,
    contact_info: job.contact_info,
    category: job.category,
    is_remote: (job as any).is_remote
  };
  
  const jobSchema = jobPostingJsonLd(jobData);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="robots" content={isExpired ? "noindex, follow" : "index, follow"} />
        <link rel="canonical" href={canonicalUrl} />
        
        {/* Open Graph */}
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="article" />
        
        {!isExpired && <meta property="og:image" content={socialPhoto} />}
        {!isExpired && <meta name="twitter:image" content={socialPhoto} />}
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        
        {/* Only emit JobPosting structured data for jobs that are genuinely open.
            Expired postings must not be presented to Google as currently hiring. */}
        {!isExpired && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jobSchema).replace(/</g, '\\u003c') }}
          />
        )}
      </Helmet>
      
      <div className="mx-auto max-w-6xl px-4 py-5 sm:py-8 [overflow-wrap:anywhere]">
        <div className="hidden sm:block"><Breadcrumbs items={breadcrumbItems} /></div>
        <Button onClick={handleBack} variant="ghost" className="mb-3 min-h-11">
          <ArrowLeft className="mr-2 h-4 w-4" />{vi ? 'Quay lại' : 'Back'}
        </Button>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <article className="min-w-0 overflow-hidden rounded-3xl border border-violet-200 bg-white text-slate-950 shadow-sm">
            <JobPhotoGallery key={job.id} urls={photos} jobTitle={displayTitle} fallback={illustration} />
            <div className="space-y-5 bg-gradient-to-b from-violet-50 to-white p-5 sm:p-8">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">{specialty ? (vi ? specialty.vi : specialty.en) : job.category}</Badge>
                {badge && <Badge>{badge}</Badge>}
                {!isExpired && isNewJob(job.created_at || '') && <Badge className="bg-emerald-100 text-emerald-900">{vi?'Mới':'New'}</Badge>}
                {isExpired && <Badge variant="destructive">{vi?'Đã đóng':'Closed'}</Badge>}
              </div>
              {company && <p className="font-semibold text-violet-800">{company}</p>}
              <h1 className="pearl-display text-3xl sm:text-4xl">{displayTitle}</h1>
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                {job.location && <><MapPin size={16} aria-hidden />{job.location}</>}
                {job.created_at && <time dateTime={job.created_at}>{vi?'Ngày đăng ':'Posted '}{new Date(job.created_at).toLocaleDateString(vi?'vi-VN':'en-US')}</time>}
              </div>
              <p className="rounded-xl bg-emerald-100 px-4 py-3 font-semibold text-emerald-900">{job.compensation_details || (vi?'Liên hệ để biết mức lương':'Contact for pay details')}</p>
              {!isExpired && <Button className="min-h-12 w-full lg:hidden" onClick={handleApply}>{vi?'Ứng tuyển miễn phí':'Apply free'}</Button>}
              <h2 className="text-xl font-semibold">{vi?'Mô tả công việc':'Job description'}</h2>
              {(vi ? ['vi','en'] : ['en','vi']).map(lang => {
                const copy = lang === 'vi' ? job.vietnamese_description : job.description;
                return copy ? <p key={lang} lang={lang} className="whitespace-pre-wrap leading-7 text-slate-700">{copy}</p> : null;
              })}
              {job.requirements && <><h2 className="text-xl font-semibold">{vi?'Yêu cầu':'Requirements'}</h2><p className="whitespace-pre-wrap">{job.requirements}</p></>}
            </div>
          </article>
          <aside className="min-w-0 space-y-4">
            {isExpired ? <div className="rounded-2xl border bg-card p-5">
              <h2 className="mb-4 text-xl font-semibold">{vi?'Tin này đã đóng.':'This opening is closed.'}</h2>
              <Button onClick={() => navigate(roleCityJobsHref)} className="h-auto min-h-11 w-full whitespace-normal">{vi?'Xem việc đang tuyển':'Browse open jobs'}</Button>
            </div> : <>
              <div className="rounded-2xl border bg-card p-5">
                <Button className="min-h-12 w-full" onClick={handleApply}>{vi?'Ứng tuyển miễn phí':'Apply free'}</Button>
                {!authLoading && !isSignedIn && <p className="mt-3 text-sm text-muted-foreground">{vi?'Đăng nhập để gửi đơn cho tiệm.':'Sign in to send your application to the salon.'}</p>}
              </div>
              <ShareOpening key={job.id} job={{...job,image_url:photos[0]}} />
            </>}
            <Button variant="outline" className="h-auto min-h-11 w-full whitespace-normal" onClick={() => navigate(specialty ? '/' + specialty.slug : '/jobs')}>
              {vi?'Xem thêm việc làm':'Explore more openings'}{specialty && ' · ' + (vi?specialty.vi:specialty.en)}
            </Button>
            <Button variant="ghost" className="w-full" onClick={()=>navigate('/post-job')}>{vi?'Đăng tin miễn phí':'Post a job free'}</Button>
          </aside>
        </div>
      </div>
        <ApplyFreeDialog
          key={job.id}
          open={!isExpired && applyingTo === job.id}
          onOpenChange={open => setApplyingTo(open ? job.id : undefined)}
          jobId={job.id}
          jobTitle={job.title || 'This job'}
        />
    </div>
  );

};

export default JobDetailPage;

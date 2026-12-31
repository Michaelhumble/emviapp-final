import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useOptimizedJobsData } from '@/hooks/useOptimizedJobsData';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import JobLoadingState from '@/components/jobs/JobLoadingState';
import { Job } from '@/types/job';
import { ArrowLeft, MapPin, Briefcase, Clock, User, ExternalLink, PlusCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { supabaseBypass } from '@/types/supabase-bypass';
import WhatYouMissedSection from '@/components/jobs/WhatYouMissedSection';
import { normalizeJobPhotos } from '@/lib/images';
import JobPhotoGallery from '@/components/jobs/JobPhotoGallery';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import JobDetailSEO from '@/components/seo/JobDetailSEO';
import RichResultsTestLink from '@/components/seo/RichResultsTestLink';
import JobPostingJsonLd, { JobPostingProps } from '@/components/seo/JobPostingJsonLd';
import { parseEmploymentType, parseSalaryInfo, parseJobLocation } from '@/utils/seo/jsonld';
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
  const { jobs, loading } = useOptimizedJobsData();
  const [job, setJob] = useState<Job | null>(null);
  const [applyOpen, setApplyOpen] = useState(false);

  // Restore an application the visitor started before signing up/in.
  useEffect(() => {
    const pending = takePendingApplication();
    if (pending && pending === jobId) setApplyOpen(true);
  }, [jobId]);


  // Get state from navigation (if coming from global jobs page)
  const { fromGlobalJobs, suggestIndustry } = location.state || {};

  useEffect(() => {
    if (jobs.length > 0 && jobId) {
      const foundJob = jobs.find(j => j.id === jobId);
      setJob(foundJob || null);
    }
  }, [jobs, jobId]);

  // Fallback: if not found in hook, fetch directly by id so expired jobs still render
  useEffect(() => {
    const fetchById = async () => {
      if (!job && jobId && !loading) {
        const { data } = await (supabaseBypass as any)
          .from('jobs')
          .select(PUBLIC_JOB_COLUMNS)
          .eq('id', jobId)
          .maybeSingle();
        if (data) {
          const j: Job = {
            ...data,
            id: data.id,
            title: data.title,
            description: data.description,
            company: data.title,
            location: data.location,
            compensation_details: data.compensation_details,
            salary_range: data.compensation_details,
            specialties: [],
            category: data.category,
            status: data.status,
            pricing_tier: data.pricing_tier || 'free',
            created_at: data.created_at,
            updated_at: data.updated_at,
            user_id: data.user_id,
            expires_at: data.expires_at,
            contact_info: typeof data.contact_info === 'object' ? (data.contact_info as any) : {},
          };
          setJob(j);
        }
      }
    };
    fetchById();
  }, [job, jobId, loading]);

  const handleBack = () => {
    if (fromGlobalJobs) {
      navigate('/jobs');
    } else {
      navigate(-1);
    }
  };

  const handleViewMoreFromIndustry = () => {
    const industry = job?.category || suggestIndustry || 'nails';
    navigate(`/${industry}`);
  };

  const handleApply = () => {
    setApplyOpen(true);
  };


  const getIndustryBadgeColor = (category: string) => {
    const colors = {
      nails: 'bg-pink-100 text-pink-800',
      hair: 'bg-purple-100 text-purple-800',
      barber: 'bg-blue-100 text-blue-800',
      massage: 'bg-green-100 text-green-800',
      skincare: 'bg-teal-100 text-teal-800',
      makeup: 'bg-rose-100 text-rose-800',
      'brows-lashes': 'bg-amber-100 text-amber-800',
      tattoo: 'bg-gray-100 text-gray-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const isNewJob = (createdAt: string) => {
    const jobDate = new Date(createdAt);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return jobDate > sevenDaysAgo;
  };

  // Hooks must run before any early return (fixes "rendered more hooks" crash
  // when a job resolves after the loading/not-found states).
  const photos = useMemo(() => (job ? normalizeJobPhotos(job) : []), [job]);

  if (loading) {
    return <JobLoadingState />;
  }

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

  // Derive active/expired state per spec
  const now = new Date();
  const createdAt = job.created_at ? new Date(job.created_at) : new Date(0);
  const expiresAt = job.expires_at ? new Date(job.expires_at as any) : null;
  const activeWindow = new Date(createdAt.getTime() + 30 * 24 * 60 * 60 * 1000);
  const isActive = job.status === 'active' && ((expiresAt && expiresAt > now) || (!expiresAt && activeWindow > now));
  const isExpired = !isActive;
  const isFilled = job.status === 'filled' || job.status === 'closed';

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
  const description = job.description 
    ? `${job.description.slice(0, 140)}... Apply now on EmviApp.`
    : `Apply for ${job.title} position in ${job.location || 'multiple locations'}. Join thousands of beauty professionals on EmviApp.`;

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
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        
        {/* Only emit JobPosting structured data for jobs that are genuinely open.
            Expired postings must not be presented to Google as currently hiring. */}
        {!isExpired && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jobSchema) }}
          />
        )}
      </Helmet>
      
      {/* Remove old JobPostingJsonLd component */}
      
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
          <div className="container mx-auto px-4 py-6">
            {/* Breadcrumbs */}
            <div className="mb-4">
              <Breadcrumbs items={breadcrumbItems} />
            </div>
            
            <Button 
              onClick={handleBack}
              variant="ghost"
              className="mb-4 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {fromGlobalJobs ? 'Back to All Jobs' : 'Back'}
            </Button>

            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              {/* Job Header Info */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-4">
                  <Badge 
                    variant="secondary" 
                    className={getIndustryBadgeColor(job.category || 'other')}
                  >
                    {job.category || 'Other'}
                  </Badge>
                  {isExpired && (
                    <Badge variant="destructive">Expired</Badge>
                  )}
                  {isNewJob(job.created_at || '') && (
                    <Badge className="bg-green-100 text-green-800">
                      New
                    </Badge>
                  )}
                  {job.pricing_tier === 'featured' && (
                    <Badge className="bg-orange-100 text-orange-800">
                      Featured
                    </Badge>
                  )}
                </div>

                <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
                  {job.title}
                </h1>

                <div className="flex flex-wrap gap-4 text-gray-600">
                  {job.location && (
                    <div className="flex items-center">
                      <MapPin className="w-5 h-5 mr-2" />
                      {job.location}
                    </div>
                  )}
                  {job.compensation_details && (
                    <div className="flex items-center">
                      <Briefcase className="w-5 h-5 mr-2" />
                      {job.compensation_details}
                    </div>
                  )}
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 mr-2" />
                    Posted {formatDistanceToNow(new Date(job.created_at || ''), { addSuffix: true })}
                  </div>
                </div>
              </div>

              {/* Apply Button */}
              <div className="lg:w-64">
                <Button 
                  onClick={handleApply}
                  size="lg"
                  className={`w-full ${isExpired ? 'bg-muted text-muted-foreground cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 text-white'}`}
                  disabled={isExpired}
                >
                  Apply Now
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Expired banner */}
        {isExpired && (
          <div className="container mx-auto px-4 mt-6">
            <div className="rounded-lg border bg-muted/30 p-4">
              <h2 className="text-lg font-semibold">This position has expired.</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {cityLabel
                  ? `See current ${roleLabel} jobs in ${cityLabel} — free to browse and apply.`
                  : 'Browse current beauty jobs — free to browse and apply.'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button onClick={() => navigate(roleCityJobsHref)}>
                  {cityLabel ? `${roleLabel} jobs in ${cityLabel}` : 'Browse current jobs'}
                </Button>
                {cityLabel && (
                  <Button variant="outline" onClick={() => navigate(cityJobsHref)}>
                    All beauty jobs in {cityLabel}
                  </Button>
                )}
                <Button variant="outline" onClick={() => navigate('/jobs')}>All open jobs</Button>
                <Button variant="ghost" onClick={() => navigate('/post-job')}>Post a job — free</Button>
              </div>
            </div>
          </div>
        )}

        {/* Job Content */}
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Photo Gallery */}
              <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
                <JobPhotoGallery 
                  urls={photos} 
                  jobTitle={job.title}
                  category={job.category}
                />
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Job Description</h2>
                <div className="prose prose-gray max-w-none">
                  {job.description ? (
                    <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                      {job.description}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">No description provided.</p>
                  )}
                </div>
              </div>

              {job.requirements && (
                <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Requirements</h2>
                  <div className="prose prose-gray max-w-none">
                    <div className="whitespace-pre-wrap text-gray-700 leading-relaxed">
                      {job.requirements}
                    </div>
                  </div>
                </div>
              )}

              {/* Recently filled mini-row */}
              {isExpired && (
                <div className="mb-6">
                  <h3 className="text-xl font-semibold mb-3">Recently filled</h3>
                  <WhatYouMissedSection title="" maxJobs={4} />
                </div>
              )}

              {/* More from this industry CTA */}
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Interested in More {job.category} Jobs?
                </h3>
                <p className="text-gray-600 mb-4">
                  Explore other opportunities in the {job.category} industry and find your perfect match.
                </p>
                <Button 
                  onClick={handleViewMoreFromIndustry}
                  variant="outline"
                  className="border-purple-200 text-purple-600 hover:bg-purple-50"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View More {job.category} Jobs
                </Button>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Quick Apply */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Apply</h3>
                <Button 
                  onClick={handleApply}
                  className={`w-full mb-4 ${isExpired ? 'bg-muted text-muted-foreground cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700 text-white'}`}
                  disabled={isExpired}
                >
                  Apply for This Position
                </Button>
                <p className="text-sm text-gray-500">
                  Your application will be sent directly to the employer.
                </p>
              </div>

              {/* Contact Info */}
              {(job.contact_info?.owner_name || job.contact_info?.phone || job.contact_info?.email) ? (
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                  <div className="space-y-3">
                    {job.contact_info.owner_name && (
                      <div className="flex items-center">
                        <User className="w-4 h-4 mr-3 text-gray-400" />
                        <span className="text-gray-700">{job.contact_info.owner_name}</span>
                      </div>
                    )}
                    {job.contact_info.phone && (
                      <div className="flex items-center">
                        <span className="text-gray-700">{job.contact_info.phone}</span>
                      </div>
                    )}
                    {job.contact_info.email && (
                      <div className="flex items-center">
                        <span className="text-gray-700">{job.contact_info.email}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Contact Salon</h3>
                  <p className="text-sm text-gray-500 mb-4">
                    To protect employers from spam, contact details are shared through EmviApp.
                  </p>
                  <Button
                    onClick={handleApply}
                    variant="outline"
                    className="w-full"
                    disabled={isExpired}
                  >
                    Contact Salon — Free
                  </Button>
                </div>
              )}

              {/* Post Your Own Job */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Looking to Hire?
                </h3>
                <p className="text-gray-600 mb-4 text-sm">
                  Post your job and get maximum visibility across all industry pages.
                </p>
                <Button 
                  onClick={() => navigate('/post-job')}
                  size="sm"
                  className="w-full"
                >
                  <PlusCircle className="w-4 h-4 mr-2" />
                  Post a Job
                </Button>
                
                {/* Rich Results Test Link for Development/Testing */}
                <RichResultsTestLink jobUrl={`https://www.emvi.app/jobs/${job.id}`} />
              </div>
            </div>
          </div>
        </div>

        <ApplyFreeDialog
          open={applyOpen}
          onOpenChange={setApplyOpen}
          jobId={job.id}
          jobTitle={job.title || 'This job'}
        />
    </div>
  );

};

export default JobDetailPage;
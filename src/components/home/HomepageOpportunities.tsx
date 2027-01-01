import { hasReviewedJobContact } from '@/lib/marketplace/reviewedListings';
import SalonInspiration from '@/components/marketplace/SalonInspiration';
import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { JobCard } from '@/components/jobs/JobCard';
import { PUBLIC_JOB_COLUMNS } from '@/lib/jobs/publicJobColumns';
import { preparePublicFeed } from '@/lib/jobs/publicJobFeed';
import type { Job } from '@/types/job';

export default function HomepageOpportunities() {
  const vi = useLanguagePreference() === 'vi';
  const [params, setParams] = useSearchParams();
  const selected = params.get('marketplace') === 'salons' ? 'salons' : 'jobs';
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['homepage-public-current-jobs'],
    queryFn: async () => {
      const now = Date.now();
      const { data, error } = await supabase.from('jobs')
        .select(PUBLIC_JOB_COLUMNS)
        .eq('status', 'active').is('seed_tag', null)
        .or(`expires_at.gt.${new Date(now).toISOString()},and(expires_at.is.null,created_at.gt.${new Date(now - 30 * 86400000).toISOString()})`)
        .order('created_at', { ascending: false }).limit(50);
      if (error) throw error;
      return (data || []).filter(hasReviewedJobContact);
    },
    staleTime: 60000, refetchInterval: 60000,
    retry: 1,
  });
  const jobs = preparePublicFeed(data || []).slice(0, 4);
  return <Tabs id="homepage-marketplace" className="premium-marketplace" value={selected} onValueChange={value => setParams(previous => { const next = new URLSearchParams(previous); if (value === 'jobs') next.delete('marketplace'); else next.set('marketplace', value); return next; }, { replace: true, preventScrollReset: true })}>
    <div className="premium-marketplace-heading"><h2>{vi ? 'Cơ hội tiếp theo của bạn' : 'Your next opportunity'}</h2><TabsList aria-label={vi ? 'Cơ hội' : 'Marketplace'} className="premium-marketplace-tabs"><TabsTrigger value="jobs">{vi ? 'Việc làm mới' : 'Latest Jobs'}</TabsTrigger><TabsTrigger value="salons">{vi ? 'Tiệm sang nhượng' : 'Salons for Sale'}</TabsTrigger></TabsList></div>
    <TabsContent value="jobs" forceMount hidden={selected !== 'jobs'}>
    <section className="pearl-refined" aria-labelledby="latest-jobs-heading">
      <div className="container mx-auto max-w-6xl px-4">
        <h2 id="latest-jobs-heading">{vi ? 'Việc làm mới nhất' : 'Latest job opportunities'}</h2>
        <p className="mt-3 text-ink-secondary">{vi ? 'Tìm cơ hội phù hợp với tay nghề và nơi bạn muốn làm việc.' : 'Find opportunities that suit your skills and where you want to work.'}</p>
        <div className="mt-6" aria-live="polite">
          {isLoading ? <p role="status" className="pearl-card p-6 text-ink-secondary">{vi ? 'Đang tải tin tuyển dụng…' : 'Loading job opportunities…'}</p>
            : isError ? <div className="pearl-card p-6"><p className="text-ink-secondary">{vi ? 'Chưa tải được tin tuyển dụng. Bạn có thể thử lại hoặc xem trang việc làm.' : 'Job listings could not be loaded. Try again or visit the jobs page.'}</p><Button variant="outline" className="mt-4" onClick={() => refetch()}>{vi ? 'Thử lại' : 'Try again'}</Button></div>
            : jobs.length ? <div className="grid gap-4 sm:grid-cols-2">{jobs.map(job => <JobCard key={job.id} job={job as Job} />)}</div>
            : <div className="pearl-card p-6"><h3 className="font-semibold text-foreground">{vi ? 'Cơ hội mới đang chờ bạn.' : 'Your next opportunity starts here.'}</h3><p className="mt-3 text-ink-secondary">{vi ? 'Hiện chưa có tin mới để giới thiệu ở đây. Xem trang việc làm hoặc đăng tin để tìm người cho tiệm.' : 'There are no current jobs to feature here. Visit the jobs page or post an opening for your salon.'}</p></div>}
        </div>
        <div className="mt-6"><Button asChild variant="outline"><Link to="/jobs">{vi ? 'Xem tất cả việc làm' : 'View All Jobs'}</Link></Button></div>
        {selected === 'jobs' && <SalonInspiration />}
      </div>
    </section>
    </TabsContent>
    <TabsContent value="salons">
      <div className="container mx-auto max-w-6xl px-4">
        <SalonInspiration sale start={1} />
        <Button asChild variant="outline"><Link to="/salons">{vi ? 'Xem trang sang tiệm' : 'Browse salons for sale'}</Link></Button>
      </div>
    </TabsContent>
  </Tabs>;
}

import { cardCovers } from '@/components/jobs/jobCardCovers';
import { JobCard } from '@/components/jobs/JobCard';
import { BeautyCategories } from '@/components/jobs/BeautyIndustries';
import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { HomepageJob, selectHomepageJobs } from './homepageInventory';

export default function HomepageOpportunities() {
  const vi = useLanguagePreference() === 'vi';
  const [params, setParams] = useSearchParams();
  const selected = params.get('marketplace') === 'salons' ? 'salons' : 'jobs';
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['homepage-public-current-jobs'],
    queryFn: async () => {
      const now = Date.now();
      const { data, error } = await supabase.from('jobs')
        .select('id,title,vietnamese_title,location,status,created_at,expires_at,seed_tag,category,compensation_details,image_url,image_urls,photos,metadata:metadata_public')
        .eq('status', 'active').is('seed_tag', null)
        .or(`expires_at.gt.${new Date(now).toISOString()},and(expires_at.is.null,created_at.gt.${new Date(now - 30 * 86400000).toISOString()})`)
        .order('created_at', { ascending: false }).limit(4);
      if (error) throw error;
      return selectHomepageJobs(data as HomepageJob[], now);
    },
    refetchInterval: 60000,
    staleTime: 60000,
    retry: 1,
  });
  const jobs = selectHomepageJobs(data || []);
  const covers = cardCovers(jobs);
  return <Tabs id="homepage-marketplace" className="premium-marketplace" value={selected} onValueChange={value => setParams(previous => { const next = new URLSearchParams(previous); if (value === 'jobs') next.delete('marketplace'); else next.set('marketplace', value); return next; }, { replace: true, preventScrollReset: true })}>
    <div className="premium-marketplace-heading"><h2>{vi ? 'Cơ hội tiếp theo của bạn' : 'Your next opportunity'}</h2><TabsList aria-label={vi ? 'Cơ hội' : 'Marketplace'} className="premium-marketplace-tabs"><TabsTrigger value="jobs">{vi ? 'Việc làm mới' : 'Latest Jobs'}</TabsTrigger><TabsTrigger value="salons">{vi ? 'Tiệm sang nhượng' : 'Salons for Sale'}</TabsTrigger></TabsList></div>
    <TabsContent value="jobs" forceMount hidden={selected !== 'jobs'}>
    <section className="pearl-refined" aria-labelledby="latest-jobs-heading">
      <div className="container mx-auto max-w-6xl px-4">
        <h2 id="latest-jobs-heading">{!jobs.length && !isLoading && !isError ? (vi ? 'Tìm việc theo nghề' : 'Explore beauty specialties') : (vi ? 'Việc làm mới nhất' : 'Latest job opportunities')}</h2>
        <p className="mt-3 text-ink-secondary">{!jobs.length && !isLoading && !isError ? (vi ? 'Hiện chưa có tin mới. Chọn ngành bạn muốn xem hoặc đăng tin tuyển thợ.' : 'No current openings to feature yet. Browse by specialty or post a job.') : (vi ? 'Chọn tin để xem chi tiết và ứng tuyển.' : 'Select an opening for details and application options.')}</p>
        <div className="mt-6" aria-live="polite">
          {isLoading ? <p role="status" className="pearl-card p-6 text-ink-secondary">{vi ? 'Đang tải tin tuyển dụng…' : 'Loading job opportunities…'}</p>
            : isError ? <div className="pearl-card p-6"><p className="text-ink-secondary">{vi ? 'Chưa tải được tin tuyển dụng. Bạn có thể thử lại hoặc xem trang việc làm.' : 'Job listings could not be loaded. Try again or visit the jobs page.'}</p><Button variant="outline" className="mt-4" onClick={() => refetch()}>{vi ? 'Thử lại' : 'Try again'}</Button></div>
            : jobs.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {jobs.map(job => <JobCard key={job.id} job={job} covers={covers.get(job.id)} />)}
            </div> : <BeautyCategories />}
        </div>
        <div className="mt-6 flex flex-wrap gap-3"><Button asChild><Link to="/jobs">{vi ? 'Xem tất cả việc làm' : 'View All Jobs'}</Link></Button><Button asChild variant="outline"><Link to="/post-job">{vi ? 'Đăng tin tuyển thợ' : 'Post a Job'}</Link></Button></div>
      </div>
    </section>
    </TabsContent><TabsContent value="salons" forceMount hidden={selected !== 'salons'}><section className="pearl-refined bg-card" aria-labelledby="salons-for-sale-heading">
      <div className="container mx-auto max-w-6xl px-4">
        <h2 id="salons-for-sale-heading">{vi ? 'Tiệm đang sang nhượng' : 'Salons for sale'}</h2>
        <div className="pearl-card mt-6 p-6 sm:p-8"><h3 className="font-inter text-xl font-semibold text-foreground">{vi ? 'Bạn đang tính sang tiệm?' : 'Ready for your salon’s next chapter?'}</h3><p className="mt-3 max-w-2xl text-ink-secondary">{vi ? 'Giới thiệu tiệm của bạn đến người đang tìm cơ hội kinh doanh. Hoặc khám phá các tin sang tiệm trên EmviApp.' : 'Introduce your salon to people exploring business opportunities, or browse salon listings on EmviApp.'}</p><div className="mt-6 flex flex-wrap gap-3"><Button asChild><Link to="/salons">{vi ? 'Xem tất cả tiệm' : 'View All Salons'}</Link></Button><Button asChild variant="outline"><Link to="/sell-salon">{vi ? 'Đăng tin sang tiệm' : 'Sell Your Salon'}</Link></Button></div></div>
      </div>
    </section>
  </TabsContent></Tabs>;
}

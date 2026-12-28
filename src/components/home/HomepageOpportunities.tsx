import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { HomepageJob, selectHomepageJobs } from './homepageInventory';

export default function HomepageOpportunities() {
  const vi = useLanguagePreference() === 'vi';
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['homepage-public-current-jobs'],
    queryFn: async () => {
      const now = Date.now();
      const { data, error } = await supabase.from('jobs')
        .select('id,title,vietnamese_title,location,status,created_at,expires_at,seed_tag')
        .eq('status', 'active').is('seed_tag', null)
        .or(`expires_at.gt.${new Date(now).toISOString()},and(expires_at.is.null,created_at.gt.${new Date(now - 30 * 86400000).toISOString()})`)
        .order('created_at', { ascending: false }).limit(4);
      if (error) throw error;
      return selectHomepageJobs(data as HomepageJob[], now);
    },
    staleTime: 60000,
    retry: 1,
  });
  const jobs = selectHomepageJobs(data || []);
  return <>
    <section className="pearl-refined" aria-labelledby="latest-jobs-heading">
      <div className="container mx-auto max-w-6xl px-4">
        <h2 id="latest-jobs-heading">{vi ? 'Việc làm mới nhất' : 'Latest job opportunities'}</h2>
        <p className="mt-3 text-ink-secondary">{vi ? 'Tìm cơ hội phù hợp với tay nghề và nơi bạn muốn làm việc.' : 'Find opportunities that suit your skills and where you want to work.'}</p>
        <div className="mt-6" aria-live="polite">
          {isLoading ? <p role="status" className="pearl-card p-6 text-ink-secondary">{vi ? 'Đang tải tin tuyển dụng…' : 'Loading job opportunities…'}</p>
            : isError ? <div className="pearl-card p-6"><p className="text-ink-secondary">{vi ? 'Chưa tải được tin tuyển dụng. Bạn có thể thử lại hoặc xem trang việc làm.' : 'Job listings could not be loaded. Try again or visit the jobs page.'}</p><Button variant="outline" className="mt-4" onClick={() => refetch()}>{vi ? 'Thử lại' : 'Try again'}</Button></div>
            : jobs.length ? <div className="grid gap-4 sm:grid-cols-2">{jobs.map(job => <article key={job.id} className="pearl-card p-6 sm:p-8"><h3 className="font-inter text-xl font-semibold text-foreground">{vi && job.vietnamese_title ? job.vietnamese_title : job.title}</h3>{job.location && <p className="mt-3 break-words text-ink-secondary">{job.location}</p>}<Button asChild variant="outline" className="mt-5"><Link to={`/jobs/${job.id}`}>{vi ? 'Xem việc làm' : 'View job'}</Link></Button></article>)}</div>
            : <div className="pearl-card p-6"><h3 className="font-semibold text-foreground">{vi ? 'Cơ hội mới đang chờ bạn.' : 'Your next opportunity starts here.'}</h3><p className="mt-3 text-ink-secondary">{vi ? 'Hiện chưa có tin mới để giới thiệu ở đây. Xem trang việc làm hoặc đăng tin để tìm người cho tiệm.' : 'There are no current jobs to feature here. Visit the jobs page or post an opening for your salon.'}</p></div>}
        </div>
        <div className="mt-6 flex flex-wrap gap-3"><Button asChild><Link to="/jobs">{vi ? 'Xem tất cả việc làm' : 'View All Jobs'}</Link></Button><Button asChild variant="outline"><Link to="/post-job">{vi ? 'Đăng tin tuyển thợ' : 'Post a Job'}</Link></Button></div>
      </div>
    </section>
    <section className="pearl-refined bg-card" aria-labelledby="salons-for-sale-heading">
      <div className="container mx-auto max-w-6xl px-4">
        <h2 id="salons-for-sale-heading">{vi ? 'Tiệm đang sang nhượng' : 'Salons for sale'}</h2>
        <div className="pearl-card mt-6 p-6 sm:p-8"><h3 className="font-inter text-xl font-semibold text-foreground">{vi ? 'Bạn đang tính sang tiệm?' : 'Ready for your salon’s next chapter?'}</h3><p className="mt-3 max-w-2xl text-ink-secondary">{vi ? 'Giới thiệu tiệm của bạn đến người đang tìm cơ hội kinh doanh. Hoặc khám phá các tin sang tiệm trên EmviApp.' : 'Introduce your salon to people exploring business opportunities, or browse salon listings on EmviApp.'}</p><div className="mt-6 flex flex-wrap gap-3"><Button asChild><Link to="/salons">{vi ? 'Xem tất cả tiệm' : 'View All Salons'}</Link></Button><Button asChild variant="outline"><Link to="/sell-salon">{vi ? 'Đăng tin sang tiệm' : 'Sell Your Salon'}</Link></Button></div></div>
      </div>
    </section>
  </>;
}

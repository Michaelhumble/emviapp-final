import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { JobCard } from '@/components/jobs/JobCard';
import { Button } from '@/components/ui/button';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { useOptimizedJobsData } from '@/hooks/useOptimizedJobsData';
import { specialties, specialtyFor } from '@/lib/jobs/specialties';

export default function SpecialtyJobs({ specialty }: { specialty: (typeof specialties)[number] }) {
  const vi = useLanguagePreference() === 'vi';
  const [params] = useSearchParams();
  const selected = params.get('listing');
  const { jobs, loading, error, hasMore, refresh, loadMore } = useOptimizedJobsData({ limit: 100 });
  const rows = jobs.filter(job => specialtyFor(job.category)?.slug === specialty.slug);
  const title = vi ? 'Việc làm · ' + specialty.vi : specialty.en + ' jobs';
  useEffect(() => {
    if (selected && !loading) document.getElementById('opening-' + selected)?.scrollIntoView({ block: 'center' });
  }, [selected, loading, jobs.length, specialty.slug]);
  const post = '/post-job?industry=' + specialty.slug;
  return <section className="pb-12">
    <Helmet>
      <title>{title} | EmviApp</title>
      <link rel="canonical" href={'https://www.emvi.app/' + specialty.slug} />
      <meta name="description" content={vi ? 'Xem tin tuyển dụng và ứng tuyển miễn phí trong ngành ' + specialty.vi : 'Browse current ' + specialty.en + ' openings and apply free on EmviApp.'} />
    </Helmet>
    <header className="bg-gradient-to-br from-violet-100 via-white to-emerald-100 px-5 py-10 text-center text-slate-950 sm:py-14">
      <Link to="/jobs" className="inline-flex min-h-11 items-center font-medium text-violet-800">← {vi ? 'Tất cả việc làm' : 'All beauty jobs'}</Link>
      <h1 className="pearl-display my-4 text-4xl sm:text-5xl">{title}</h1>
      <Button asChild><Link to={post}>{vi ? 'Đăng tin miễn phí' : 'Post a job free'}</Link></Button>
    </header>
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6" aria-live="polite">
      {loading ? <p role="status">{vi ? 'Đang tải…' : 'Loading openings…'}</p>
        : error ? <p role="alert">{vi ? 'Chưa tải được tin. ' : 'Couldn’t load openings. '}<Button onClick={refresh}>{vi ? 'Thử lại' : 'Retry'}</Button></p>
        : rows.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map(job => <JobCard key={job.id} job={job} />)}
        </div> : hasMore ? <p>{vi ? 'Chưa có tin phù hợp trong nhóm này.' : 'No matches in this batch.'}</p> :
        <div className="mx-auto grid max-w-4xl items-center gap-6 md:grid-cols-2">
          <div>
            <h2 className="pearl-display text-3xl">{vi ? 'Hiện chưa có tin tuyển dụng.' : 'No current openings here.'}</h2>
            <p className="my-4 text-muted-foreground">{vi ? 'Đây là mẫu minh họa cách hiển thị tin của bạn.' : 'Here’s an example of how your job post could look.'}</p>
            <Link className="inline-flex min-h-11 items-center font-semibold text-primary underline" to="/jobs">{vi ? 'Xem ngành khác' : 'Explore other openings'}</Link>
          </div>
          <div className="mx-auto w-full max-w-md">
            <p className="mb-3 font-semibold text-primary">{vi ? 'Tin mẫu · Không nhận hồ sơ' : 'Example only · Applications closed'}</p>
            <JobCard preview sample job={{id: specialty.slug, category:specialty.category, title: vi ? 'Tuyển thợ · ' + specialty.vi : specialty.category + ' · Weekend shifts',
              location:'San Jose, CA', description:vi ? 'Làm thứ Bảy và Chủ nhật. Có thể chọn ca sáng hoặc chiều.' : 'Join our weekend team. Choose a morning or afternoon shift on Saturdays and Sundays.'}} />
          </div>
        </div>}
      {!error && hasMore && <Button className="mt-6" variant="outline" onClick={loadMore}>{vi ? 'Xem thêm' : 'Load more openings'}</Button>}
    </div>
  </section>;
}

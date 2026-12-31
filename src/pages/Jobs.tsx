import React, { useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { useOptimizedJobsData } from '@/hooks/useOptimizedJobsData';
import { matchesOpening } from '@/lib/jobs/visitor';
import { JobCard } from '@/components/jobs/JobCard';
import { Button } from '@/components/ui/button';
import { PRIMARY_JOURNEYS } from '@/config/primaryJourneys';

const hire = PRIMARY_JOURNEYS.find(item => item.key === 'hireTalent')!;

export default function Jobs() {
  const vi = useLanguagePreference() === 'vi';
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const { jobs, error, loading, refresh, hasMore, loadMore } = useOptimizedJobsData();
  const query = params.get('q') || '';
  const industry = params.get('industry') || 'all';
  const selected = params.get('listing') || location.state?.highlightJobId;
  const results = jobs.filter(job => matchesOpening(job, query, industry));
  const categories = Array.from(new Set([industry, ...jobs.map(job => job.category)]))
    .filter((item): item is string => Boolean(item) && item !== 'all');
  const update = (q: string, category: string) => {
    const next = new URLSearchParams(params);
    if (q) next.set('q', q); else next.delete('q');
    if (category !== 'all') next.set('industry', category); else next.delete('industry');
    next.delete('listing');
    setParams(next, { replace: true, preventScrollReset: true });
  };
  useEffect(() => {
    if (selected && !loading) document.getElementById('opening-' + selected)?.scrollIntoView({ block: 'center' });
  }, [selected, loading]);
  useEffect(() => {
    if (params.get('payment') !== 'success' || !params.has('session_id')) return;
    const timer = setTimeout(() => {
      refresh();
      const next = new URLSearchParams(params);
      next.delete('payment');
      next.delete('session_id');
      setParams(next, { replace: true });
    }, 2000);
    return () => clearTimeout(timer);
  }, [params, refresh, setParams]);

  return <main className="min-h-screen bg-background text-foreground">
    <Helmet>
      <title>{vi ? 'Việc làm ngành làm đẹp' : 'Salon & Beauty Jobs'} | EmviApp</title>
      <meta name="description" content="Browse current salon openings and apply free. Find nail, hair and beauty work or post a salon job on EmviApp." />
      <link rel="canonical" href="https://www.emvi.app/jobs" />
    </Helmet>
    <div className="mx-auto max-w-7xl px-5 py-10 sm:py-16">
      <header className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h1 className="pearl-display text-4xl sm:text-5xl">{vi ? 'Việc làm tại tiệm' : 'Salon openings'}</h1>
          <p className="mt-3 text-muted-foreground">{vi ? 'Xem tin không cần tài khoản. Đăng nhập khi gửi đơn miễn phí.' : 'Browse without an account. Sign in when you’re ready to apply for free.'}</p>
        </div>
        <Button asChild><Link to={hire.path}>{vi ? 'Đăng tin tuyển thợ miễn phí' : 'Post a job free'}</Link></Button>
      </header>
      <div id="browse" className="my-8 grid gap-3 sm:grid-cols-3">
        <input type="search" aria-label={vi ? 'Tìm việc' : 'Search openings'} placeholder={vi ? 'Thành phố, tay nghề hoặc công việc' : 'City, skill or job title'}
          className="min-w-0 rounded-xl border border-border bg-card px-4 py-3 sm:col-span-2"
          value={query} onChange={event => update(event.target.value, industry)} />
        <select aria-label={vi ? 'Ngành nghề' : 'Specialty'} value={industry}
          className="rounded-xl border border-border bg-card px-4 py-3 capitalize" onChange={event => update(query, event.target.value)}>
          <option value="all">{vi ? 'Tất cả ngành nghề' : 'All specialties'}</option>
          {categories.map(value => <option key={value} value={value}>{value.replaceAll('-', ' ')}</option>)}
        </select>
      </div>
      <section id="jobs-section" aria-live="polite">
        {loading ? <p>{vi ? 'Đang tải…' : 'Loading openings…'}</p>
          : error ? <div role="alert">{vi ? 'Chưa tải được tin. ' : 'We couldn’t load openings. '}<Button variant="outline" onClick={refresh}>{vi ? 'Thử lại' : 'Try again'}</Button></div>
          : results.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{results.map(job => <JobCard key={job.id} job={job} />)}</div>
          : <div className="rounded-2xl border border-border bg-card p-8 text-center">
              {query || industry !== 'all' ? <>
                <p>{vi ? 'Chưa có tin phù hợp trong danh sách này.' : 'No matches in the openings shown.'}</p>
                <Button variant="outline" className="mt-4" onClick={() => update('', 'all')}>{vi ? 'Xóa bộ lọc' : 'Clear filters'}</Button>
              </> : <p>{vi ? 'Hiện chưa có tin tuyển dụng. Bạn ghé lại sau nhé.' : 'No current openings. Check back for new listings.'}</p>}
            </div>}
        {!error && hasMore && <Button className="mt-6" variant="outline" onClick={loadMore}>{vi ? 'Tải thêm tin để tìm' : 'Load more openings to search'}</Button>}
      </section>
    </div>
  </main>;
}

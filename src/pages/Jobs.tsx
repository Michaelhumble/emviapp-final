import React, { useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { useOptimizedJobsData } from '@/hooks/useOptimizedJobsData';
import { matchesOpening } from '@/lib/jobs/visitor';
import { JobCard } from '@/components/jobs/JobCard';
import { Button } from '@/components/ui/button';
import { PRIMARY_JOURNEYS } from '@/config/primaryJourneys';

import { filterDetails } from '@/lib/jobs/discovery';
import { specialties, specialtyFor } from '@/lib/jobs/specialties';

const hire = PRIMARY_JOURNEYS.find(item => item.key === 'hireTalent')!;

export default function Jobs() {
  const vi = useLanguagePreference() === 'vi';
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const { jobs, error, loading, refresh, hasMore, loadMore } = useOptimizedJobsData();
  const query = params.get('q') || '';
  const industry = params.get('industry') || 'all';
  const selected = params.get('listing') || location.state?.highlightJobId;
  const place = params.get('place') || '';
  const hours = params.get('hours') || '';
  const minimum = params.get('minimum') || '';
  const active = Boolean(query || industry !== 'all' || place || hours || minimum);
  const results = jobs.filter(job => matchesOpening(job, query, 'all') &&
    (industry === 'all' || job.category === industry || specialtyFor(job.category)?.slug === industry) &&
    filterDetails(job, place, hours, minimum));
  const categories = Array.from(new Set(jobs.map(job => job.category))).filter(c => c && !specialtyFor(c) && c !== 'all');
  const update = (changes:Record<string,string>) => {
    const next = new URLSearchParams(params);
    for (const [name,value] of Object.entries(changes)) {
      if (value && !(name === 'industry' && value === 'all')) next.set(name,value);
      else next.delete(name);
    }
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
      <div id="browse" className="my-7 rounded-2xl border bg-card p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 [&_label]:grid [&_label]:min-w-0 [&_label]:gap-2 [&_label]:text-sm [&_label]:font-medium [&_input]:min-w-0 [&_select]:min-w-0 [&_input]:text-base [&_select]:text-base">
          <label>{vi?'Từ khóa':'Keywords'}
            <input type="search" className="rounded-xl border bg-background p-3" placeholder={vi?'Tay nghề, công việc':'Skill or job title'} value={query} onChange={e=>update({q:e.target.value})}/>
          </label>
          <label>{vi?'Khu vực':'Location'}
            <input type="search" className="rounded-xl border bg-background p-3" placeholder={vi?'Thành phố, bang, ZIP':'City, state or ZIP'} value={place} onChange={e=>update({place:e.target.value})}/>
          </label>
          <label>{vi?'Ngành nghề':'Specialty'}
            <select className="rounded-xl border bg-background p-3" value={industry} onChange={e=>update({industry:e.target.value})}>
              <option value="all">{vi?'Tất cả':'All specialties'}</option>
              {specialties.map(s=><option key={s.slug} value={s.slug}>{vi?s.vi:s.en}</option>)}
              {categories.map(c=><option key={c} value={c}>{c}</option>)}
              {industry!=='all' && !categories.includes(industry) && !specialties.some(s=>s.slug===industry) && <option value={industry}>{industry}</option>}
            </select>
          </label>
          <label>{vi?'Giờ làm':'Schedule'}
            <select className="rounded-xl border bg-background p-3" value={hours} onChange={e=>update({hours:e.target.value})}>
              <option value="">{vi?'Tất cả':'Any schedule'}</option>
              <option value="full-time">{vi?'Toàn thời gian':'Full-time'}</option>
              <option value="part-time">{vi?'Bán thời gian':'Part-time'}</option>
              <option value="flexible">{vi?'Linh hoạt':'Flexible'}</option>
              <option value="contract">{vi?'Thuê chỗ / Hợp đồng':'Booth rent / Contract'}</option>
            </select>
          </label>
          <label>{vi?'Lương tối thiểu mỗi tuần':'Minimum weekly pay'}
            <select className="rounded-xl border bg-background p-3" value={minimum} onChange={e=>update({minimum:e.target.value})}>
              <option value="">{vi?'Tất cả':'Any pay'}</option>
              {[500,800,1000,1200,1500,2000].map(n=><option key={n} value={n}>${n.toLocaleString('en-US')}+</option>)}
            </select>
          </label>
        </div>
        {minimum && <p className="mt-3 text-sm text-muted-foreground">{vi?'Chỉ tính mức thấp nhất trong khoảng lương tuần ghi rõ trên tin.':'Uses the low end of explicitly listed weekly pay. Hourly pay and commissions are excluded.'}</p>}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span role="status" className="text-sm">{!loading && !error && (vi?'Số tin phù hợp đã tải · ':'Matching openings loaded · ')+results.length}</span>
          {active && <Button variant="outline" onClick={()=>update({q:'',industry:'',place:'',hours:'',minimum:''})}>{vi?'Xóa bộ lọc':'Clear filters'}</Button>}
        </div>
      </div>
      <section id="jobs-section" aria-live="polite">
        {loading ? <p>{vi ? 'Đang tải…' : 'Loading openings…'}</p>
          : error ? <div role="alert">{vi ? 'Chưa tải được tin. ' : 'We couldn’t load openings. '}<Button variant="outline" onClick={refresh}>{vi ? 'Thử lại' : 'Try again'}</Button></div>
          : results.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{results.map(job => <JobCard key={job.id} job={job} />)}</div>
          : <div className="rounded-2xl border border-border bg-card p-8 text-center">
              <h2 className="pearl-display text-2xl">{active ? (vi?'Chưa có tin phù hợp trong số tin đã tải.':'No matches in the openings loaded.') : (vi?'Chưa có tin tuyển dụng.':'No current openings.')}</h2>
              {active && jobs.length>0 && <div className="mt-4 flex flex-wrap justify-center gap-2">
                {Array.from(new Set(jobs.map(j=>j.location?.trim()).filter((l):l is string=>!!l))).slice(0,5).map(l=>
                  <Button key={l} className="h-auto min-h-11 max-w-full whitespace-normal break-all" variant="outline" onClick={()=>update({q:'',industry:'',place:l,hours:'',minimum:''})}>{vi?'Xem tất cả ở ':'See all in '}{l}</Button>)}
              </div>}
              <p className="mt-5 text-muted-foreground">{vi?'Tiệm bạn đang cần thợ? Sunshine giúp soạn tin miễn phí bằng tiếng Anh và tiếng Việt.':'Hiring for your salon? Sunshine can draft your listing in English and Vietnamese for free.'}</p>
              <Button asChild className="mt-4"><Link to={hire.path}>{vi?'Soạn tin miễn phí':'Start a free listing'}</Link></Button>
            </div>}
        {!error && hasMore && <Button className="mt-6" variant="outline" onClick={loadMore}>{vi ? 'Tải thêm tin để tìm' : 'Load more openings to search'}</Button>}
      </section>
    </div>
  </main>;
}

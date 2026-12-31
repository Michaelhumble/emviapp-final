import React from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Inbox } from '@/components/hiring/Inbox';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { PRIMARY_JOURNEYS } from '@/config/primaryJourneys';
import { currentOpening } from '@/lib/jobs/visitor';
import { statusLabel } from '@/lib/jobs/inbox';
import { Button } from '@/components/ui/button';

const hire = PRIMARY_JOURNEYS.find(item => item.key === 'hireTalent')!;
async function readJobs(userId: string) {
  const { data, error } = await supabase.from('jobs')
    .select('id,title,vietnamese_title,location,created_at,expires_at,status,seed_tag')
    .eq('user_id', userId).is('seed_tag', null).order('created_at', { ascending: false });
  if (error || !data) throw error;
  const counts = new Map<string, number>();
  if (!data.length) return { jobs: data, counts };
  const result = await supabase.from('job_applications').select('job_id', { count: 'exact' })
    .in('job_id', data.map(row => row.id));
  if (result.error || !result.data || result.count !== result.data.length) return { jobs: data, counts: null };
  for (const row of result.data) {
    if (row.job_id) counts.set(row.job_id, (counts.get(row.job_id) || 0) + 1);
  }
  return { jobs: data, counts };
}

export default function ManageJobs() {
  const vi = useLanguagePreference() === 'vi';
  return <Inbox title={vi ? 'Tin tuyển dụng và ứng viên' : 'My jobs & applicants'} read={readJobs}>
    {({ jobs, counts }, refresh) => <>
      <Button asChild><Link to={hire.path}>{vi ? 'Đăng tin miễn phí' : 'Post a job free'}</Link></Button>
      {!counts && <p role="alert">{vi ? 'Chưa tải được số ứng viên. ' : 'Applicant counts unavailable. '}
        <button className="underline" onClick={refresh}>{vi ? 'Thử lại' : 'Retry'}</button></p>}
      {!jobs.length && <p>{vi ? 'Bạn chưa đăng tin tuyển dụng nào.' : 'You haven’t posted a job yet.'}</p>}
      {jobs.map(job => {
        const status = job.status === 'active' && !currentOpening(job) ? 'expired' : job.status;
        return <article key={job.id} className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">{[job.location, statusLabel(status || '', vi)].filter(Boolean).join(' · ')}</p>
          <h2 className="text-xl font-semibold">{(vi && job.vietnamese_title) || job.title}</h2>
          <div className="flex flex-wrap items-center gap-4">
            <Button asChild><Link to={'/my-jobs/' + job.id + '/applicants'}>{vi ? 'Xem ứng viên' : 'Applicants'}{counts && ' (' + (counts.get(job.id) ?? 0) + ')'}</Link></Button>
            {currentOpening(job) && <Link className="text-primary underline" to={'/jobs/' + job.id}>{vi ? 'Xem tin' : 'View job'}</Link>}
            <Link className="text-primary underline" to={'/jobs/edit/' + job.id}>{vi ? 'Chỉnh sửa' : 'Edit'}</Link>
          </div>
        </article>;
      })}
    </>}
  </Inbox>;
}

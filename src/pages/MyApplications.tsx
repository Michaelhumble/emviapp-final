import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { supabase } from '@/integrations/supabase/client';
import { Inbox } from '@/components/hiring/Inbox';
import { PRIMARY_JOURNEYS } from '@/config/primaryJourneys';
import { statusLabel } from '@/lib/jobs/inbox';

const find = PRIMARY_JOURNEYS.find(item => item.key === 'findJob')!;
async function readApplications(userId: string) {
  const { data, error } = await supabase.from('job_applications')
    .select('id,job_id,status,created_at,cover_letter,jobs(title,vietnamese_title,location)')
    .eq('applicant_id', userId).order('created_at', { ascending: false });
  if (error || !data) throw error;
  // Scope the current application shape to this query until generated types catch up.
  return data as unknown as Array<{
    id: string; job_id: string; status: string; created_at: string; cover_letter: string | null;
    jobs: { title: string; vietnamese_title: string | null; location: string | null } | null;
  }>;
}

export default function MyApplications() {
  const vi = useLanguagePreference() === 'vi';
  return <Inbox title={vi ? 'Đơn đã gửi' : 'My applications'} read={readApplications}>
    {(rows, refresh) => <>
      <div className="flex flex-wrap justify-between gap-4">
        <Link className="text-primary underline" to={find.path}>{vi ? find.vi : find.en}</Link>
        <button className="underline" onClick={refresh}>{vi ? 'Cập nhật' : 'Refresh status'}</button>
      </div>
      {!rows.length && <p>{vi ? 'Bạn chưa gửi đơn nào.' : 'You haven’t sent an application yet.'}</p>}
      {rows.map(row => <article key={row.id} className="space-y-3 rounded-2xl border border-border bg-card p-5">
        <p className="text-sm font-medium text-primary">{statusLabel(row.status || '', vi)}</p>
        <h2 className="text-xl font-semibold">{(vi && row.jobs?.vietnamese_title) || row.jobs?.title || (vi ? 'Tin không còn hiển thị' : 'Listing unavailable')}</h2>
        <p className="text-sm text-muted-foreground">{[row.jobs?.location, row.created_at && new Date(row.created_at).toLocaleDateString(vi ? 'vi-VN' : 'en-US')].filter(Boolean).join(' · ')}</p>
        {row.cover_letter && <details><summary className="cursor-pointer">{vi ? 'Lời nhắn đã gửi' : 'Your message'}</summary>
          <p className="mt-2 whitespace-pre-wrap">{row.cover_letter}</p></details>}
        {row.jobs && <Link to={'/jobs/' + row.job_id} className="inline-block text-primary underline">{vi ? 'Xem tin' : 'View job'}</Link>}
      </article>)}
    </>}
  </Inbox>;
}

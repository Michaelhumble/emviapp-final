import React, { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { supabase } from '@/integrations/supabase/client';
import { Inbox } from '@/components/hiring/Inbox';
import { confirmedReview, loadOwnedInbox, statusLabel } from '@/lib/jobs/inbox';
import { track } from '@/lib/telemetry';

interface Applicant {
  id: string;
  applicant_id: string;
  status: string;
  created_at: string;
  cover_letter: string | null;
  phone: string | null;
}

async function readApplicants(jobId: string, userId: string) {
  return loadOwnedInbox(userId, jobId, async () => {
    const { data, error } = await supabase.from('jobs').select('id,title,user_id')
      .eq('id', jobId).eq('user_id', userId).maybeSingle();
    if (error) throw error;
    return data?.user_id ? { id: data.id, title: data.title || '', user_id: data.user_id } : null;
  }, async () => {
    const { data, error } = await supabase.from('job_applications')
      .select('id,applicant_id,status,created_at,cover_letter,phone')
      .eq('job_id', jobId).order('created_at', { ascending: false });
    if (error || !data) throw error;
    const rows = data as unknown as Applicant[];
    const profiles = new Map<string, { name: string; detail: string }>();
    if (rows.length) {
      const result = await supabase.from('public_profiles')
        .select('id,professional_name,full_name,specialty,location')
        .in('id', rows.map(row => row.applicant_id));
      for (const p of result.data || []) {
        if (p.id) profiles.set(p.id, {
          name: p.professional_name || p.full_name || '',
          detail: [p.specialty, p.location].filter(Boolean).join(' · '),
        });
      }
      if (!result.error) track('application_viewed_by_owner', { job_id: jobId, count: rows.length });
      return { rows, profiles, unavailable: !!result.error };
    }
    return { rows, profiles, unavailable: false };
  });
}

function Review({ jobId, row, vi }: { jobId: string; row: Applicant; vi: boolean }) {
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const save = async () => {
    setState('saving');
    try {
      const { data, error } = await supabase.from('job_applications')
        .update({ status: 'reviewed', reviewed_at: new Date().toISOString() })
        .eq('job_id', jobId).eq('id', row.id).eq('status', 'submitted')
        .select('id,job_id,status').single();
      if (error || !confirmedReview(data, jobId, row.id)) throw new Error('Unconfirmed');
      setState('saved');
    } catch { setState('failed'); }
  };
  return <div className="flex flex-wrap items-center justify-between gap-3">
    <span role="status" className="font-medium text-primary">{statusLabel(state === 'saved' ? 'reviewed' : row.status, vi)}</span>
    {row.status === 'submitted' && state !== 'saved' && <Button variant="outline" disabled={state === 'saving'} onClick={save}>
      {state === 'saving' ? (vi ? 'Đang lưu…' : 'Saving…') : (vi ? 'Đánh dấu đã xem' : 'Mark reviewed')}
    </Button>}
    {state === 'failed' && <p role="alert">{vi ? 'Chưa xác nhận được thay đổi. Vui lòng tải lại.' : 'Update unconfirmed. Refresh to check the latest status.'}</p>}
  </div>;
}

export default function JobApplicants() {
  const { jobId = '' } = useParams();
  const vi = useLanguagePreference() === 'vi';
  const read = useCallback((userId: string) => readApplicants(jobId, userId), [jobId]);
  return <Inbox title={vi ? 'Ứng viên' : 'Applicants'} back="/my-jobs" read={read}>
    {(result, refresh) => !result ? <p>{vi ? 'Bạn không có quyền xem danh sách này.' : 'This applicant list is unavailable to this account.'}</p> : <>
      <div className="flex flex-wrap justify-between gap-3">
        <h2 className="text-xl font-semibold">{result.title}</h2>
        <button onClick={refresh} className="underline">{vi ? 'Tải lại' : 'Refresh'}</button>
      </div>
      {result.applications.unavailable && <p role="alert">{vi ? 'Chưa tải được hồ sơ công khai.' : 'Public profiles couldn’t be loaded.'}</p>}
      {!result.applications.rows.length && <p>{vi ? 'Chưa có ai ứng tuyển.' : 'No applications yet.'}</p>}
      {result.applications.rows.map(row => {
        const profile = result.applications.profiles.get(row.applicant_id);
        return <article key={row.id} className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <h3 className="text-lg font-semibold">{profile?.name || (vi ? 'Thành viên EmviApp' : 'EmviApp member')}</h3>
          <p className="text-sm text-muted-foreground">{[profile?.detail, new Date(row.created_at).toLocaleDateString(vi ? 'vi-VN' : 'en-US')].filter(Boolean).join(' · ')}</p>
          {row.cover_letter && <p className="whitespace-pre-wrap">{row.cover_letter}</p>}
          {row.phone && <p>{vi ? 'Điện thoại' : 'Phone'} · {row.phone}</p>}
          <Review jobId={jobId} row={row} vi={vi} />
        </article>;
      })}
    </>}
  </Inbox>;
}
